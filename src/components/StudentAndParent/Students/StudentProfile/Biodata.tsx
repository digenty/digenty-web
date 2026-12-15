"use client";

import { Student } from "@/api/types";
import { ContactDetail } from "@/components/StudentAndParent/ContactDetail";
import { PersonAvatar } from "@/components/StudentAndParent/PersonAvatar";
import { formatPersonName, getYearDifference } from "@/lib/utils";
import { format } from "date-fns";
import { ChevronRight, Pencil } from "lucide-react";
import { ReactNode } from "react";
import { useRouter } from "next/navigation";

const card = "border-border-default bg-bg-default shadow-light rounded-2xl border p-5 md:p-6";

const Field = ({ label, children, className }: { label: string; children: ReactNode; className?: string }) => (
  <div className={className}>
    <p className="text-text-muted text-xs">{label}</p>
    <div className="text-text-default mt-1 text-sm font-medium wrap-break-word capitalize">{children || "--"}</div>
  </div>
);

const formatDate = (value?: string) => {
  if (!value) return "";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : format(date, "d MMM yyyy");
};

export const Biodata = ({ student }: { student: Student }) => {
  const router = useRouter();
  const parents = student.linkedParents ?? [];

  return (
    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
      <section className={card}>
        <div className="mb-6 flex items-center justify-between">
          <h3 className="text-text-default text-base font-semibold">Personal Information</h3>
          <button
            type="button"
            aria-label="Edit student information"
            onClick={() => router.push(`/staff/student-and-parent-record/students/${student.id}/edit`)}
            className="text-text-muted hover:text-text-default cursor-pointer"
          >
            <Pencil className="size-4" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-3">
          <Field label="First name">{student.firstName}</Field>
          <Field label="Last name">{student.lastName}</Field>
          <Field label="Other name">{student.middleName}</Field>

          <Field label="Date of birth">
            {student.dateOfBirth ? `${formatDate(student.dateOfBirth)} (${getYearDifference(student.dateOfBirth)} yrs)` : ""}
          </Field>
          <Field label="Gender">{student.gender?.toLowerCase()}</Field>
          <Field label="Boarding status">{student.boardingStatus?.toLowerCase()}</Field>

          <Field label="Nationality">{student.nationality}</Field>
          <Field label="State of origin">{student.stateOfOrigin}</Field>
          <Field label="Branch">{student.branch}</Field>

          <Field label="Home address" className="col-span-2">
            {student.address}
          </Field>
          <Field label="Joined school">{[student.joinedSchoolTerm?.toLowerCase(), student.joinedSchoolSession].filter(Boolean).join(" · ")}</Field>

          <Field label="Email address">{student.email ? <ContactDetail value={student.email} /> : ""}</Field>
          <Field label="Primary phone">{student.phoneNumber ? <ContactDetail value={student.phoneNumber} /> : ""}</Field>
          <Field label="Secondary phone">{student.secondaryPhoneNumber ? <ContactDetail value={student.secondaryPhoneNumber} /> : ""}</Field>

          <Field label="Medical information" className="col-span-2 md:col-span-3">
            {student.medicalInformation}
          </Field>
        </div>
      </section>

      <aside className="space-y-4">
        <section className={card}>
          <h3 className="text-text-default mb-4 text-base font-semibold">Parents / Guardians</h3>

          {parents.length === 0 ? (
            <p className="text-text-muted text-sm">No parent linked to this student yet.</p>
          ) : (
            <ul className="space-y-3">
              {parents.map(parent => {
                const [firstName, ...rest] = (parent.fullName ?? "").split(" ");
                return (
                  <li key={parent.id}>
                    <button
                      type="button"
                      onClick={() => router.push(`/staff/student-and-parent-record/parents/${parent.id}`)}
                      className="border-border-default hover:bg-bg-input-soft/60 flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3 text-left transition-colors"
                    >
                      <PersonAvatar id={parent.id} firstName={firstName} lastName={rest.join(" ")} image={parent.image} />
                      <div className="min-w-0 flex-1">
                        <p className="text-text-default truncate text-sm font-medium">{formatPersonName(parent.fullName)}</p>
                        {parent.relationship && <p className="text-text-muted text-xs capitalize">{parent.relationship.toLowerCase()}</p>}
                      </div>
                      <ChevronRight className="text-text-muted size-4 shrink-0" />
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          {(student.emergencyContactName || student.emergencyContact) && (
            <p className="bg-bg-basic-red-subtle text-text-default mt-4 rounded-xl px-4 py-3 text-sm">
              <span className="font-semibold">Emergency:</span> {[student.emergencyContactName, student.emergencyContact].filter(Boolean).join(" · ")}
            </p>
          )}
        </section>
      </aside>
    </div>
  );
};

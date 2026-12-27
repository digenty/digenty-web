"use client";

import { Parent } from "@/api/types";
import { ContactDetail } from "@/components/StudentAndParent/ContactDetail";
import { Pencil } from "lucide-react";
import { ReactNode } from "react";
import { useRouter } from "next/navigation";

const card = "border-border-default bg-bg-default shadow-light rounded-2xl border p-5 md:p-6";

const Field = ({ label, children, className }: { label: string; children: ReactNode; className?: string }) => (
  <div className={className}>
    <p className="text-text-muted text-xs">{label}</p>
    <div className="text-text-default mt-1 text-sm font-medium wrap-break-word">{children || "--"}</div>
  </div>
);

/** The right-hand cards of the parent profile: contact details and personal details. */
export const Biodata = ({ parent }: { parent: Parent }) => {
  const router = useRouter();

  return (
    <aside className="space-y-4">
      <section className={card}>
        <div className="mb-5 flex items-center justify-between">
          <h3 className="text-text-default text-base font-semibold">Contact Information</h3>
          <button
            type="button"
            aria-label="Edit parent information"
            onClick={() => router.push(`/staff/student-and-parent-record/parents/${parent.id}/edit`)}
            className="text-text-muted hover:text-text-default cursor-pointer"
          >
            <Pencil className="size-4" />
          </button>
        </div>

        <div className="space-y-5">
          <Field label="Phone">{parent.phoneNumber ? <ContactDetail value={parent.phoneNumber} /> : ""}</Field>
          <Field label="Alternate phone">{parent.secondaryPhoneNumber ? <ContactDetail value={parent.secondaryPhoneNumber} /> : ""}</Field>
          <Field label="Email">{parent.email ? <ContactDetail value={parent.email} /> : ""}</Field>
          <Field label="Home address">{parent.address}</Field>
        </div>
      </section>

      <section className={card}>
        <h3 className="text-text-default mb-5 text-base font-semibold">Personal</h3>
        <div className="grid grid-cols-2 gap-5">
          <Field label="Gender" className="capitalize">
            {parent.gender?.toLowerCase()}
          </Field>
          <Field label="Relationship" className="capitalize">
            {parent.relationship?.toLowerCase()}
          </Field>
          <Field label="Branch">{parent.branch}</Field>
          <Field label="Nationality">{parent.nationality}</Field>
          <Field label="State of origin">{parent.stateOfOrigin}</Field>
        </div>
      </section>
    </aside>
  );
};

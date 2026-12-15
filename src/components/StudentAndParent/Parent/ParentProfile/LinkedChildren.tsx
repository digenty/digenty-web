"use client";

import { Parent } from "@/api/types";
import { PersonAvatar } from "@/components/StudentAndParent/PersonAvatar";
import { Button } from "@/components/ui/button";
import { formatPersonName } from "@/lib/utils";
import { useRouter } from "next/navigation";

export const LinkedChildren = ({ students }: { students: Parent["linkedStudents"] }) => {
  const router = useRouter();

  return (
    <section className="border-border-default bg-bg-default shadow-light rounded-2xl border p-5 md:p-6">
      <h3 className="text-text-default mb-4 text-base font-semibold">Linked Children</h3>

      {students.length === 0 ? (
        <p className="text-text-muted py-6 text-center text-sm">No student is linked to this parent yet.</p>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {students.map(student => {
            const [firstName, ...rest] = (student.fullName ?? "").split(" ");
            return (
              <div key={student.id} className="border-border-default flex flex-col gap-4 rounded-2xl border p-4">
                <div className="flex items-center gap-3">
                  <PersonAvatar id={student.id} firstName={firstName} lastName={rest.join(" ")} image={student.image} />
                  <div className="min-w-0">
                    <p className="text-text-default truncate text-sm font-medium">{formatPersonName(student.fullName)}</p>
                    {student.relationship && <p className="text-text-muted text-xs capitalize">{student.relationship.toLowerCase()}</p>}
                  </div>
                </div>

                <Button
                  onClick={() => router.push(`/staff/student-and-parent-record/students/${student.id}`)}
                  className="bg-bg-state-secondary border-border-darker text-text-default h-10 w-full rounded-xl border text-sm font-medium"
                >
                  View student record
                </Button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
};

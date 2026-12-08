"use client";
import { Modal } from "@/components/Modal";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { DialogDescription } from "@/components/ui/dialog";
import { createdAgo, StudentMatch, studentFullName, studentPath, studentPlacement } from "@/lib/studentDuplicates";
import Link from "next/link";

// Shown for a 409 POSSIBLE_DUPLICATE_STUDENT: "same child" opens the existing record, "Create anyway" resends with allowDuplicate.
export const DuplicateStudentDialog = ({
  open,
  setOpen,
  message,
  matches,
  creating,
  onSameChild,
  onCreateAnyway,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  message?: string;
  matches: StudentMatch[];
  creating: boolean;
  onSameChild: (match: StudentMatch) => void;
  onCreateAnyway: () => void;
}) => (
  <Modal
    open={open}
    setOpen={value => !creating && setOpen(value)}
    title="This student may already exist"
    className="block"
    cancelButton={
      <Button
        type="button"
        disabled={creating}
        onClick={() => matches[0] && onSameChild(matches[0])}
        className="bg-bg-state-soft text-text-subtle hover:bg-bg-state-soft-hover! h-7 text-sm font-medium"
      >
        This is the same child
      </Button>
    }
    ActionButton={
      <Button
        type="button"
        disabled={creating}
        onClick={onCreateAnyway}
        className="bg-bg-state-primary hover:bg-bg-state-primary-hover! text-text-white-default h-7 text-sm font-medium"
      >
        {creating && <Spinner className="text-text-white-default" />}
        Create anyway
      </Button>
    }
  >
    <div className="space-y-4 px-6 py-5">
      <DialogDescription className="text-text-subtle text-sm font-normal">
        {message ?? "A student with the same name already exists. If this is a different child, confirm to create them anyway."}
      </DialogDescription>

      <ul className="space-y-2">
        {matches.map(match => (
          <li key={match.studentId} className="border-border-default flex items-center justify-between gap-3 rounded-md border px-3 py-2 text-sm">
            <div className="min-w-0">
              <p className="text-text-default truncate font-medium">{studentFullName(match)}</p>
              <p className="text-text-subtle text-xs">
                {[match.admissionNumber, studentPlacement(match), match.dateOfBirth, createdAgo(match.createdAt)].filter(Boolean).join(" · ")}
              </p>
            </div>
            <Link
              href={studentPath(match.studentId)}
              target="_blank"
              className="text-text-informative shrink-0 text-xs font-medium underline underline-offset-2"
            >
              Open
            </Link>
          </li>
        ))}
      </ul>
    </div>
  </Modal>
);

import { CheckboxCircleFill, Question, Save, ShareBox } from "@digenty/icons";

import { BackButton } from "@/components/BackButton";
import { Button } from "@/components/ui/button";
import { usePathname, useSearchParams } from "next/navigation";
import { useState } from "react";
import SubmitScoreModal from "./SubmitScoreModal";

import RequestEdit from "../../RequestEditAccess";
import { Spinner } from "@/components/ui/spinner";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";

export default function ScoresHeader({
  onSubmit,
  isSubmitting,
  isError,
  onExport,
  status,
  showScoreActions = true,
}: {
  onSubmit: (status: "SUBMITTED" | "IN_PROGRESS", closeModal: (bool: boolean) => void) => void;
  isSubmitting: boolean;
  isError: boolean;
  onExport?: () => void;
  status: string;
  /** False on tabs other than "Annual Report" — those have their own submit button below, so the score actions here don't apply and would just add confusing extra buttons. */
  showScoreActions?: boolean;
}) {
  const [openModal, setOpenModal] = useState<boolean>(false);
  const [openRequest, setOpenRequest] = useState<boolean>(false);

  const searchParams = useSearchParams();
  const pathname = usePathname();
  const classArm = searchParams.get("classArmName")?.replaceAll("-", " ") || "";
  const subjectName = searchParams.get("subjectName") || "";

  const classId = pathname.split("/")[6];
  const subjectId = pathname.split("/")[4];
  const armId = pathname.split("/")[8];

  return (
    <>
      {openModal && (
        <SubmitScoreModal
          open={openModal}
          onOpenChange={setOpenModal}
          onSubmit={onSubmit}
          isSubmitting={isSubmitting}
          classArm={classArm}
          subjectName={subjectName}
        />
      )}
      {openRequest && (
        <RequestEdit open={openRequest} onOpenChange={setOpenRequest} classId={Number(classId)} armId={Number(armId)} subjectId={Number(subjectId)} />
      )}
      <div className="px-4 pt-3 md:hidden">
        <BackButton />
      </div>
      <div className="border-border-default border-b md:p-0">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between md:px-8 md:py-2">
          <h2 className="text-text-default truncate px-4 py-2 text-lg font-semibold md:p-0">
            {classArm}, {subjectName}
          </h2>

          {showScoreActions && (
            <div className="border-border-default overflow-x-auto border-t px-4 py-2 md:border-none md:p-0">
              <div className="flex items-center gap-2 md:gap-1">
                <PermissionCheck permissionUtility={canManageClassesAndSubjects}>
                  <Button
                    disabled={isError}
                    onClick={onExport}
                    size="sm"
                    className="border-border-default bg-bg-state-secondary text-text-default flex h-8 w-fit items-center gap-1 border text-sm"
                  >
                    <ShareBox fill="var(--color-icon-default-muted)" /> Export Scores
                  </Button>
                </PermissionCheck>

                {(status === "NOT_SUBMITTED" || status === "IN_PROGRESS" || status === "APPROVED_EDIT_ACCESS") && (
                  <div className="flex items-center gap-2 md:gap-1">
                    <Button
                      disabled={isError}
                      size="sm"
                      onClick={() => onSubmit("IN_PROGRESS", setOpenModal)}
                      className="border-border-default bg-bg-state-secondary text-text-default flex h-8 w-fit items-center justify-between gap-1 border text-sm"
                    >
                      {isSubmitting ? <Spinner /> : <Save fill="var(--color-icon-default-muted)" className="size-3" />}
                      Save Scores as Draft
                    </Button>

                    <Button
                      disabled={isError}
                      onClick={() => setOpenModal(true)}
                      size="sm"
                      className="text-text-white-default bg-bg-state-primary hover:bg-bg-state-primary/90! flex h-8 w-fit items-center gap-1 text-sm font-normal"
                    >
                      <CheckboxCircleFill fill="var(--color-icon-white-default)" className="size-3" />
                      Submit Scores
                    </Button>
                  </div>
                )}

                {status === "SUBMITTED" && (
                  <PermissionCheck permissionUtility={canManageClassesAndSubjects}>
                    <Button
                      disabled={isError}
                      size="sm"
                      onClick={() => setOpenRequest(true)}
                      className="border-border-default bg-bg-state-secondary text-text-default flex h-8 w-auto items-center justify-between gap-1 border text-sm"
                    >
                      <Question fill="var(--color-icon-default-muted)" /> Request Edit Access
                    </Button>
                  </PermissionCheck>
                )}

                {status === "REQUESTED_EDIT_ACCESS" && (
                  <Button
                    disabled={isError}
                    size="sm"
                    className="border-border-default bg-bg-state-disabled! text-text-hint flex h-8 w-auto cursor-not-allowed items-center justify-between gap-1 border text-sm"
                  >
                    <Question fill="var(--color-icon-default-muted)" /> Requested Edit Access
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

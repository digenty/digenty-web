import { AlertFill } from "@digenty/icons";

import { MobileDrawer } from "@/components/MobileDrawer";
import { Modal } from "@/components/Modal";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import { Spinner } from "@/components/ui/spinner";
import { useDeleteClass } from "@/hooks/queryHooks/useClass";
import { useIsMobile } from "@/hooks/useIsMobile";
import { canManageSettings } from "@/lib/permissions/settings";
import React, { useState } from "react";
import { getApiErrorMessage } from "@/lib/apiError";
import { isNotFoundError, viewStudentsAction } from "@/lib/academicStructureCache";
import { useRouter } from "next/navigation";

interface DeleteClassProps {
  setOpenDeleteModal: (open: boolean) => void;
  open: boolean;
  classId: number | null;
}
export const DeleteClass = ({ setOpenDeleteModal, open, classId }: DeleteClassProps) => {
  const isMobile = useIsMobile();
  const [confirmed, setConfirmed] = useState(false);
  const { mutate, isPending } = useDeleteClass();
  const router = useRouter();

  const handleDelete = () => {
    if (!classId) return;
    mutate(classId, {
      onSuccess: () => {
        setOpenDeleteModal(false);
        toast({
          title: "Class deleted",
          description: "The class has been deleted successfully",
          type: "success",
        });
      },
      onError: error => {
        // Already deleted elsewhere: the hook refreshes the lists, so just close.
        if (isNotFoundError(error)) setOpenDeleteModal(false);
        toast({
          title: "Failed to delete class",
          description: getApiErrorMessage(error, "Could not delete class"),
          type: "error",
          button: viewStudentsAction(error, router.push, { classId }),
        });
      },
    });
  };

  const deleteButton = (
    <PermissionCheck permissionUtility={canManageSettings}>
      <Button
        disabled={!confirmed}
        onClick={handleDelete}
        className="bg-bg-state-destructive! hover:bg-bg-state-destructive-hover! text-text-white-default! disabled:bg-bg-state-destructive-hover! h-10! cursor-pointer rounded-xl! px-4 disabled:cursor-not-allowed"
      >
        {isPending && <Spinner className="text-text-white-default size-4" />}
        Delete Class
      </Button>
    </PermissionCheck>
  );

  return (
    <div>
      {!isMobile ? (
        <Modal open={open} setOpen={setOpenDeleteModal} title="Delete Class?" ActionButton={deleteButton}>
          <div className="flex flex-col gap-6 p-6">
            <div className="text-text-subtle text-sm">Are you sure you want to permanently delete this class? This action cannot be undone.</div>

            <div className="border-border-default bg-bg-basic-orange-subtle flex items-center gap-3 rounded-xl p-3">
              <AlertFill fill="var(--color-bg-basic-orange-accent)" className="size-13" />

              <div className="text-text-subtle text-sm">
                Deleting this class will remove it from your academic setup and unlink all students, teachers, and subjects. Past records stay intact,
                but the class won’t be available going forward.
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox id="confirm-delete" checked={confirmed} onCheckedChange={checked => setConfirmed(!!checked)} />
              <label htmlFor="confirm-delete" className="text-text-subtle text-sm">
                {" "}
                I understand that deleting this class is permanent and cannot be undone.
              </label>
            </div>
          </div>
        </Modal>
      ) : (
        <MobileDrawer open={open} setIsOpen={setOpenDeleteModal} title="Delete Class?">
          <div className="flex flex-col gap-6 p-6">
            <div className="text-text-subtle">Are you sure you want to permanently delete this class? This action cannot be undone.</div>

            <div className="border-border-default bg-bg-basic-orange-subtle flex items-center gap-3 rounded-xl p-3">
              <AlertFill fill="var(--color-bg-basic-orange-accent)" className="size-13" />

              <div className="text-text-subtle text-sm">
                Deleting this class will remove it from your academic setup and unlink all students, teachers, and subjects. Past records stay intact,
                but the class won’t be available going forward.
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox id="confirm-delete-mobile" checked={confirmed} onCheckedChange={checked => setConfirmed(!!checked)} />
              <label htmlFor="confirm-delete-mobile" className="text-text-subtle text-sm">
                {" "}
                I understand that deleting this class is permanent and cannot be undone.
              </label>
            </div>
          </div>

          <DrawerFooter className="border-border-default border-t">
            <div className="flex justify-between">
              <DrawerClose asChild>
                <Button className="bg-bg-default! border-border-default text-text-default h-10 rounded-xl! border px-4 text-sm font-medium">
                  Cancel
                </Button>
              </DrawerClose>

              {deleteButton}
            </div>
          </DrawerFooter>
        </MobileDrawer>
      )}
    </div>
  );
};

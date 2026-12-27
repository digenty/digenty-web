import { DeleteBin, Edit, WarningIcon } from "@digenty/icons";
import { Role } from "@/api/types";
import { ErrorComponent } from "@/components/Error/ErrorComponent";

import { MobileDrawer } from "@/components/MobileDrawer";
import { Modal } from "@/components/Modal";
import { SearchInput } from "@/components/SearchInput";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { DialogDescription } from "@/components/ui/dialog";
import { DrawerClose, DrawerFooter } from "@/components/ui/drawer";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useDeleteRole, useGetRoles } from "@/hooks/queryHooks/useRole";
import useDebounce from "@/hooks/useDebounce";
import { useIsMobile } from "@/hooks/useIsMobile";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageSettings } from "@/lib/permissions/settings";
import { PlusIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { getApiErrorReason } from "@/lib/apiError";

export const RolesAndPermissions = () => {
  const router = useRouter();
  const isMobile = useIsMobile();
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [deleteModal, setDeleteModal] = useState<boolean>(false);
  const [isChecked, setIsChecked] = useState<boolean>(false);
  const [roleId, setRoleId] = useState<number | undefined>(undefined);

  const debouncedSearchQuery = useDebounce(searchQuery, 500);

  const { data, isPending, isError } = useGetRoles(debouncedSearchQuery);
  const { mutate, isPending: deleting } = useDeleteRole(roleId);

  const deleteRole = () => {
    mutate(undefined, {
      onSuccess: data => {
        toast({
          title: "Deleted successfully",
          description: data.message,
          type: "success",
        });
        setRoleId(undefined);
        setDeleteModal(false);
      },
      onError: error => {
        toast({
          title: "Could not delete role",
          description: getApiErrorReason(error),
          type: "error",
        });
      },
    });
  };

  return (
    <div className="border-border-default bg-bg-default shadow-light flex flex-col gap-5 rounded-2xl border p-4 md:p-6">
      {deleteModal && (
        <>
          {isMobile ? (
            <MobileDrawer open={deleteModal} setIsOpen={setDeleteModal} title="Delete Role?">
              <div className="space-y-5 px-4 py-5">
                <DialogDescription className="text-text-subtle text-sm font-normal">
                  Are you sure you want to permanently delete this role? This action cannot be undone.
                </DialogDescription>

                <div className="bg-bg-basic-orange-subtle border-border-default text-text-subtle shadow-light flex items-center gap-3 rounded-lg border px-2.5 py-2.5 text-sm font-normal">
                  <WarningIcon className="size-10" />
                  <p>
                    Deleting will remove the role from your system. Staff currently assigned to it will lose this role immediately, but their profiles
                    will remain active.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Checkbox id="terms" checked={isChecked} onCheckedChange={(checked: boolean) => setIsChecked(checked)} />
                  <label htmlFor="terms" className="text-text-subtle text-sm font-normal">
                    I understand that deleting this role is permanent and cannot be undone.
                  </label>
                </div>
              </div>

              <DrawerFooter className="border-border-default border-t">
                <div className="flex justify-between">
                  <DrawerClose asChild>
                    <Button className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 rounded-xl border px-4 text-sm font-medium">
                      Cancel
                    </Button>
                  </DrawerClose>

                  <Button
                    disabled={!isChecked}
                    onClick={deleteRole}
                    className={`h-10 rounded-xl px-4 text-sm font-medium ${
                      isChecked
                        ? "bg-bg-state-destructive text-text-white-default hover:bg-bg-state-destructive-hover!"
                        : "bg-bg-state-soft text-text-subtle"
                    }`}
                  >
                    {deleting && <Spinner className="text-text-white-default" />}
                    Delete Role
                  </Button>
                </div>
              </DrawerFooter>
            </MobileDrawer>
          ) : (
            <Modal
              open={deleteModal}
              setOpen={setDeleteModal}
              title="Delete Role?"
              ActionButton={
                <Button
                  disabled={!isChecked}
                  onClick={deleteRole}
                  className={`h-10 rounded-xl px-4 text-sm font-medium ${
                    isChecked
                      ? "bg-bg-state-destructive text-text-white-default hover:bg-bg-state-destructive-hover!"
                      : "bg-bg-state-soft text-text-subtle"
                  }`}
                >
                  {deleting && <Spinner className="text-text-white-default" />}
                  Delete Role
                </Button>
              }
            >
              <div className="space-y-5 px-6 py-5">
                <DialogDescription className="text-text-subtle text-sm font-normal">
                  Are you sure you want to permanently delete this role? This action cannot be undone.
                </DialogDescription>

                <div className="bg-bg-basic-orange-subtle border-border-default text-text-subtle shadow-light flex items-center gap-3 rounded-lg border px-2.5 py-2.5 text-sm font-normal">
                  <WarningIcon className="size-10" />
                  <p>
                    Deleting will remove the role from your system. Staff currently assigned to it will lose this role immediately, but their profiles
                    will remain active.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Checkbox id="terms" checked={isChecked} onCheckedChange={(checked: boolean) => setIsChecked(checked)} />
                  <label htmlFor="terms" className="text-text-subtle text-sm font-normal">
                    I understand that deleting this role is permanent and cannot be undone.
                  </label>
                </div>
              </div>
            </Modal>
          )}
        </>
      )}

      <div>
        <h2 className="text-lg font-semibold md:text-xl">What each role can do</h2>
        <p className="text-text-muted text-sm">Each role is a set of permissions. Everyone with that role gets the same access.</p>
      </div>

      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <SearchInput
          className="bg-bg-default! border-border-default h-10 rounded-xl border md:w-72"
          value={searchQuery}
          onChange={evt => {
            setSearchQuery(evt.target.value);
          }}
        />

        <PermissionCheck permissionUtility={canManageSettings}>
          <Button
            onClick={() => router.push("/staff/settings/permissions/add-role")}
            className="h-10 self-start rounded-xl bg-[#FFB8E8]! px-4 text-sm font-medium text-[#1c1b29]! hover:bg-[#ffa6e2]!"
          >
            <PlusIcon className="size-4" />
            New role
          </Button>
        </PermissionCheck>
      </div>

      {isError && (
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent
            title="Couldn't load roles"
            description="This is our problem, we are looking into it so as to serve you better"
            buttonText="Retry"
            retryFailed
          />
        </div>
      )}
      {isPending && !data && <Skeleton className="h-100 w-full rounded-2xl" />}

      {!isPending && !isError && data?.data.length === 0 && (
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent
            title="No Roles created yet"
            description="No role has been created yet"
            buttonText="Add a role"
            url="/staff/settings/permissions/add-role"
          />
        </div>
      )}

      {!isPending && !isError && data?.data.length > 0 && (
        <div className="flex flex-col gap-3">
          {data?.data.map((role: Role) => (
            <div
              key={role.roleName}
              className="border-border-default flex items-center justify-between gap-3 rounded-2xl border bg-[#F6F8FC] px-4 py-4 md:px-6 dark:bg-white/5"
            >
              <div className="flex flex-col gap-1">
                <div className="text-text-default text-base font-semibold">{role.roleName}</div>
                <span className="w-fit rounded-full bg-[#EDE4FF] px-2.5 py-0.5 text-xs font-medium text-[#4A2FA0]">
                  {role.totalUsers} {role.totalUsers !== 1 ? "people" : "person"}
                </span>
              </div>
              <PermissionCheck permissionUtility={canManageSettings}>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => {
                      setRoleId(role.roleId);
                      setDeleteModal(true);
                    }}
                    className="bg-bg-default! border-border-default hover:bg-bg-state-ghost-hover! size-10 rounded-xl border p-0"
                  >
                    <DeleteBin fill="var(--color-icon-default-muted)" />
                  </Button>
                  <Button
                    onClick={() => router.push(`/staff/settings/permissions/edit-role/${role.roleId}`)}
                    className="bg-bg-default! border-border-default hover:bg-bg-state-ghost-hover! size-10 rounded-xl border p-0"
                  >
                    <Edit fill="var(--color-icon-default-muted)" />
                  </Button>
                </div>
              </PermissionCheck>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

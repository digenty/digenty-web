"use client";

import {
  BankCard,
  BookOpen,
  Building,
  CalendarCheck,
  ColorFilter,
  DoorOpen,
  Edit,
  FileList2,
  FileList3,
  Gift2,
  Global,
  GraduationCap,
  Group,
  LineChart,
  Macbook,
  Mail,
  Megaphone,
  Phone,
  Settings4,
  Shield,
  Store3,
  UserForbid,
  Wallet,
} from "@digenty/icons";
import { Avatar } from "@/components/Avatar";
import { PageEmptyState } from "@/components/Error/PageEmptyState";
import { ErrorComponent } from "@/components/Error/ErrorComponent";

import { toast } from "@/components/Toast";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDeactivateStaff, useGetStaffDetails } from "@/hooks/queryHooks/useStaff";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { useStaffStore } from "@/store/staff";
import { usePathname, useRouter } from "next/navigation";

import { Arm, ClassTeacherArm, StaffBranch } from "@/api/types";

import { DeactivateStaffModal } from "./DeactivateStaffModal";
import { StaffShell } from "../StaffShell";

import { getStatusBadge } from "@/components/Status";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { canManageSettings } from "@/lib/permissions/settings";
import { getApiErrorReason } from "@/lib/apiError";

const permissionIcons = {
  "Student & Parent Records": Group,
  "Classes & Subjects": GraduationCap,
  Attendance: CalendarCheck,
  "Admission Management": DoorOpen,
  Invoices: FileList3,
  Fees: FileList2,
  Expenses: BankCard,
  Stock: Store3,
  "Fee Collection": Wallet,
  "Finance Report": LineChart,
  Communication: Megaphone,
  "Portal Overview": Macbook,
  "Portal Customization": ColorFilter,
  Domain: Global,
  Settings: Settings4,
  Referrals: Gift2,
};

export const StaffDetails = () => {
  const router = useRouter();
  const loggedInUser = useLoggedInUser();
  const canEditStaff = canManageSettings(loggedInUser?.permissions);
  const pathname = usePathname();
  const staffId = pathname.split("/")[5];

  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Permissions", url: "/staff/settings/permissions" },
    { label: "Staff", url: "/staff/settings/permissions?tab=staff" },
    { label: "Staff Details", url: "" },
  ]);

  const { openDeactivation, setOpenDeactivation, setStaffIdToDeactivate } = useStaffStore();

  const { data, isPending, isError } = useGetStaffDetails(Number(staffId));
  const { mutate, isPending: deactivating } = useDeactivateStaff(Number(staffId));

  const getAllRoleNames = (branches: StaffBranch[]): string[] => {
    return branches.flatMap(branch => branch.roleNames || []);
  };

  const deactivateStaff = () => {
    mutate(undefined, {
      onSuccess: () => {
        setOpenDeactivation(false);
        toast({
          title: "Operation successful",
          description: "Staff has been deactivated successfully",
          type: "success",
        });
      },
      onError: error => {
        toast({
          title: "Failed to deactivate staff",
          description: getApiErrorReason(error),
          type: "error",
        });
      },
    });
  };

  const hasExistingAssignments = data?.data?.branches.some(
    (branch: StaffBranch) => branch.subjectTeachings.length > 0 || branch.classTeacherArms.length > 0,
  );

  return (
    <StaffShell title="Staff details" subtitle="Who this person is, where they work and what they can do.">
      {openDeactivation && (
        <DeactivateStaffModal open={openDeactivation} setOpen={setOpenDeactivation} deactivateStaff={deactivateStaff} deactivating={deactivating} />
      )}

      {isError && (
        <PageEmptyState
          title="Cannot get staff details"
          description="Try reloading the page"
          buttonText="Reload"
          url={`/staff/settings/permissions/staff/${staffId}`}
        />
      )}

      {isPending && !isError && (
        <div className="flex w-full flex-col gap-4">
          <Skeleton className="h-60 w-full rounded-2xl" />
          <Skeleton className="h-80 w-full rounded-2xl" />
        </div>
      )}

      {data && !isPending && !isError && (
        <div className="flex flex-col gap-4">
          <section className="border-border-default bg-bg-default shadow-light rounded-2xl border p-4 md:p-6">
            <div className="flex w-full flex-col gap-6">
              <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between md:gap-4">
                <div className="flex items-center gap-2">
                  <Avatar className="size-14 md:size-26" />

                  <div className="flex flex-col gap-1 md:gap-2">
                    <div className="flex flex-col items-start gap-1 md:flex-row md:items-center">
                      <span className="text-text-default w-40 truncate text-lg font-semibold sm:w-auto">{data.data.fullname}</span>

                      <div className="flex flex-wrap gap-2">
                        {getAllRoleNames(data?.data?.branches).map((role: string) => (
                          <Badge key={role} className="rounded-full border-0 bg-[#EDE4FF] px-2.5 text-xs font-medium text-[#4A2FA0]">
                            {role}
                          </Badge>
                        ))}
                      </div>
                    </div>

                    <div className="text-text-subtle text-xs">{data.data.email}</div>
                    {data.data.status ? getStatusBadge(data.data.status.toLowerCase()) : "--"}
                  </div>
                </div>

                <div className="hide-scrollbar flex items-center gap-1 overflow-x-auto md:w-auto md:overflow-x-hidden">
                  <PermissionCheck permissionUtility={canManageSettings}>
                    {data.data.status !== "INACTIVE" && (
                      <Button
                        onClick={() => {
                          setOpenDeactivation(true);
                          setStaffIdToDeactivate(data.data.staffId);
                        }}
                        className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 rounded-xl border px-4 text-sm font-medium"
                      >
                        <UserForbid fill="var(--color-icon-default-muted)" className="size-4" /> Deactivate
                      </Button>
                    )}
                    <Button
                      onClick={() => router.push(`/staff/settings/permissions/edit-staff/${staffId}`)}
                      className="bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 rounded-xl border px-4 text-sm font-medium"
                    >
                      <Edit fill="var(--color-icon-default-muted)" className="size-4" /> Edit Staff
                    </Button>
                  </PermissionCheck>
                </div>
              </div>

              <div className="rounded-2xl bg-[#F6F8FC] px-4 text-sm md:px-6 dark:bg-white/5">
                <div className="border-border-default flex items-center justify-between gap-2 border-b py-4">
                  <div className="flex w-1/2 flex-1 items-center gap-2">
                    <Building fill="var(--color-icon-default-muted)" />
                    <div className="text-text-muted">Branch</div>
                  </div>
                  <div className="text-text-default w-1/2 truncate text-right font-medium">
                    {data.data.branches.map((branch: StaffBranch) => branch.branchName).join(", ")}
                  </div>
                </div>
                <div className="border-border-default flex items-center justify-between gap-2 border-b py-4">
                  <div className="flex w-1/2 flex-1 items-center gap-2">
                    <Mail fill="var(--color-icon-default-muted)" />
                    <div className="text-text-muted">Email Address</div>
                  </div>
                  <div className="text-text-informative w-1/2 truncate text-right font-medium">{data.data.email}</div>
                </div>
                <div className="flex items-center justify-between gap-2 py-4">
                  <div className="flex w-1/2 flex-1 items-center gap-2">
                    <Phone fill="var(--color-icon-default-muted)" />
                    <div className="text-text-muted">Primary Phone Number</div>
                  </div>
                  <div className="text-text-informative w-1/2 truncate text-right font-medium">{data.data.phoneNumber}</div>
                </div>
              </div>
            </div>
          </section>

          {hasExistingAssignments && (
            <div className="flex flex-col gap-4">
              {data.data.branches.map((branch: StaffBranch) => (
                <div key={branch.branchId} className="border-border-default bg-bg-default shadow-light gap-4 rounded-2xl border py-4 md:py-6">
                  <div className="border-border-default flex items-center justify-between gap-3 border-b px-4 pb-4 md:px-6">
                    <div className="flex items-center gap-3">
                      <div className="bg-bg-badge-gray flex size-8 items-center justify-center rounded-sm p-1">
                        <BookOpen fill="var(--color-icon-default-muted)" className="" />
                      </div>
                      <div className="flex flex-col gap-1">
                        <div className="text-text-default text-md font-medium">{branch.branchName}</div>
                        <div className="text-text-muted text-sm">
                          {branch.classTeacherArms.length} class{branch.classTeacherArms.length !== 1 ? "es" : ""} • {branch.roleNames.length} role
                          {branch.roleNames.length !== 1 ? "s" : ""} • {branch.permissions.length} permission group
                          {branch.permissions.length !== 1 ? "s" : ""}
                        </div>
                      </div>
                    </div>
                  </div>

                  {branch.subjectTeachings.length > 0 && (
                    <div className="px-4 md:px-6">
                      <div className="flex items-center gap-3 py-4">
                        <div className="bg-bg-badge-sky flex size-8 items-center justify-center rounded-sm p-1">
                          <BookOpen fill="var(--color-bg-basic-sky-accent)" className="" />
                        </div>
                        <div className="text-text-default text-sm font-semibold">Subject Teaching</div>
                      </div>

                      <div className="flex flex-col gap-4">
                        {branch.subjectTeachings.map(subject => (
                          <div key={subject.subjectId} className="flex flex-col gap-2 rounded-xl bg-[#F6F8FC] px-4 py-3 dark:bg-white/5">
                            <div className="text-text-default text-sm font-medium capitalize">{subject.subjectName.toLowerCase()}</div>
                            <div className="flex flex-wrap gap-3">
                              {subject.arms.map((arm: Arm) => (
                                <Badge key={arm.armId} className="rounded-full border-0 bg-[#E4ECFF] px-2.5 text-xs font-medium text-[#2A3FB5]">
                                  {arm.armName}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {branch.classTeacherArms.length > 0 && (
                    <div className="px-4 md:px-6">
                      <div className="flex items-center gap-4 py-4">
                        <div className="bg-bg-badge-gray flex size-8 items-center justify-center rounded-sm p-1">
                          <Group fill="var(--color-bg-basic-violet-accent)" className="" />
                        </div>
                        <div className="text-text-default text-sm font-semibold">Class Teacher For</div>
                      </div>

                      <div className="flex flex-col gap-3">
                        {branch.classTeacherArms.map((classArm: ClassTeacherArm) => (
                          <div
                            key={classArm.armId}
                            className="flex items-center justify-between gap-2 rounded-xl bg-[#F6F8FC] px-4 py-3 dark:bg-white/5"
                          >
                            <div className="flex flex-col gap-2">
                              <div className="text-text-default text-sm font-medium capitalize">{classArm.armName.toLowerCase()}</div>
                              <div className="text-text-muted text-xs">
                                {classArm.studentCount} Student{classArm.studentCount !== 1 ? "s" : ""}
                              </div>
                            </div>
                            <Badge
                              className={`rounded-full border text-xs font-medium ${
                                classArm.active
                                  ? "text-bg-basic-green-strong bg-bg-badge-green border-border-default"
                                  : "text-text-subtle bg-bg-badge-default border-border-default"
                              }`}
                            >
                              {classArm.active ? "Active" : "Inactive"}
                            </Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {branch.permissions.length > 0 && (
                    <div className="px-4 md:px-6">
                      <div className="flex items-center gap-3 py-4">
                        <div className="bg-bg-badge-emerald flex size-8 items-center justify-center rounded-sm p-1">
                          <Shield fill="var(--color-bg-basic-emerald-accent)" className="" />
                        </div>
                        <div className="text-text-default text-sm font-semibold">Permissions</div>
                      </div>

                      <div className="flex flex-col gap-4">
                        {branch.permissions.map((permission, idx) => {
                          const Icon = permissionIcons[permission.moduleName as keyof typeof permissionIcons];
                          return (
                            <div key={idx} className="flex flex-col gap-2 rounded-xl bg-[#F6F8FC] px-4 py-3 dark:bg-white/5">
                              <div className="flex items-center gap-2">
                                <div className="bg-bg-badge-gray flex size-5 items-center justify-center rounded-sm p-1">
                                  {Icon && <Icon fill="var(--color-icon-default-subtle)" className="size-3" />}
                                </div>

                                <div className="text-text-default text-sm font-medium">{permission.moduleName}</div>
                              </div>
                              <div className="flex flex-wrap gap-3">
                                {permission.permissions.map((perm, permIdx) => (
                                  <Badge
                                    key={permIdx}
                                    className="rounded-full border-0 bg-[#E4ECFF] px-2.5 text-xs font-medium text-[#2A3FB5] capitalize"
                                  >
                                    {perm}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {!hasExistingAssignments && (
            <div className="flex w-full items-center justify-center py-12">
              <ErrorComponent
                title="No Subject/Class Assignments"
                description={
                  canEditStaff ? "Edit staff to update the teacher's assignments" : "This staff member has no subject or class assignments yet"
                }
                buttonText={canEditStaff ? "Edit Staff" : undefined}
                url={`/staff/settings/permissions/edit-staff/${staffId}`}
              />
            </div>
          )}
        </div>
      )}
    </StaffShell>
  );
};

import { ErrorComponent } from "@/components/Error/ErrorComponent";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetPermissions } from "@/hooks/queryHooks/usePermission";
import { cn } from "@/lib/utils";
import { transformPermissions } from "../utils";

// Soft fills per action so the choice reads at a glance (same idea as the access levels in the design).
const ACTION_TONE: Record<string, string> = {
  View: "border-[#C9D8FF] bg-[#E4ECFF] text-[#2A3FB5]",
  Manage: "border-[#BFE6CF] bg-[#E3F6EA] text-[#1B7A4B]",
  Delete: "border-[#F5C6C2] bg-[#FFE3E1] text-[#B42318]",
  Send: "border-[#FFC9EE] bg-[#FFE6F7] text-[#A3207A]",
};

export const ModulePermission = ({ permissionIds, setPermissionIds }: { permissionIds: number[]; setPermissionIds: (ids: number[]) => void }) => {
  const { data, isPending, isError } = useGetPermissions();
  return (
    <div className="border-border-default bg-bg-default shadow-light flex w-full flex-col gap-4 rounded-2xl border p-4 md:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-text-default text-lg font-semibold md:text-xl">What this role can do</h2>
        <div className="text-text-muted text-sm">Switch on what everyone with this role is allowed to do in each area.</div>
      </div>

      {isError && (
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent
            title="Couldn't load permissions"
            description="This is our problem, we are looking into it so as to serve you better"
            buttonText="Retry"
            retryFailed
          />
        </div>
      )}
      {isPending && <Skeleton className="h-100 w-full rounded-2xl" />}

      {!isPending && !isError && data?.data?.content?.length === 0 && (
        <div className="flex h-80 items-center justify-center">
          <ErrorComponent title="No Permissions" description="No permission yet" buttonText="" />
        </div>
      )}

      {!isPending && !isError && data?.data?.content?.length > 0 && (
        <div className="flex flex-col">
          {transformPermissions(data?.data?.content).map((permission, index) => (
            <div
              key={permission.title}
              className={cn(
                "flex flex-col gap-3 py-4 md:flex-row md:items-center md:justify-between md:gap-4",
                index > 0 && "border-border-default border-t",
              )}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#F3F4F8] dark:bg-white/10">
                  <permission.icon fill="var(--color-icon-default-subtle)" className="size-5" />
                </div>
                <div className="flex min-w-0 flex-col">
                  <div className="text-text-default text-sm font-medium md:text-base">{permission.title}</div>
                  <div className="text-text-muted text-sm">{permission.description}</div>
                </div>
              </div>

              <div role="group" aria-label={`${permission.title} permissions`} className="flex flex-wrap items-center gap-2">
                {permission.actions.map(action => {
                  const checked = permissionIds.includes(action.id);
                  return (
                    <button
                      key={action.id}
                      type="button"
                      role="switch"
                      aria-checked={checked}
                      onClick={() => setPermissionIds(checked ? permissionIds.filter(id => id !== action.id) : [...permissionIds, action.id])}
                      className={cn(
                        "flex h-10 cursor-pointer items-center gap-1.5 rounded-xl border px-4 text-sm font-medium transition-colors",
                        checked
                          ? (ACTION_TONE[action.label] ?? ACTION_TONE.View)
                          : "border-border-default bg-bg-default text-text-muted hover:bg-bg-state-ghost-hover",
                      )}
                    >
                      <action.icon fill="currentColor" className="size-4" />
                      {action.label}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

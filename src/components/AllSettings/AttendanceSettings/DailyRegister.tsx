"use client";

import { ClassLevel } from "@/api/types";
import { toast } from "@/components/Toast";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetAttendanceSettingsByLevel, useUpdateAttendanceSettings } from "@/hooks/queryHooks/useAttendanceSettings";
import { useGetClassLevel } from "@/hooks/queryHooks/useClass";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { getApiErrorMessage } from "@/lib/apiError";
import { canManageSettings } from "@/lib/permissions/settings";
import { cn, extractUniqueLevelsByType } from "@/lib/utils";

const OPTIONS: { value: 1 | 2; label: string }[] = [
  { value: 1, label: "Once a day" },
  { value: 2, label: "Morning & afternoon" },
];

const LevelRow = ({ level, canEdit, last }: { level: ClassLevel; canEdit: boolean; last: boolean }) => {
  const { data, isFetching } = useGetAttendanceSettingsByLevel(level.id);
  const { mutate, isPending, variables } = useUpdateAttendanceSettings();
  const settings = data?.data;
  const levelName = level.levelName.replaceAll("_", " ").toLowerCase();
  const saving = isPending && variables?.levelId === level.id;
  // Show the choice being saved straight away, otherwise what the server has (one register a day until configured).
  const current: 1 | 2 = saving ? (variables?.payload.sessionsPerDay as 1 | 2) : settings?.configured ? settings.sessionsPerDay : 1;

  const choose = (value: 1 | 2) => {
    if (!canEdit || value === current || saving) return;
    mutate(
      { levelId: level.id, payload: { sessionsPerDay: value } },
      {
        onSuccess: () => toast({ title: "Saved", description: `Attendance registers for ${levelName} updated.`, type: "success" }),
        onError: (error: Error) =>
          toast({
            title: "Failed to save",
            description: getApiErrorMessage(error, `Could not save attendance settings for ${levelName}`),
            type: "error",
          }),
      },
    );
  };

  return (
    <div className={cn("flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between", !last && "border-border-default border-b")}>
      <span className="text-base font-medium capitalize">{levelName}</span>
      {isFetching && !settings ? (
        <Skeleton className="h-11 w-full rounded-xl sm:w-72" />
      ) : (
        <div
          role="radiogroup"
          aria-label={`Registers per day for ${levelName}`}
          className="flex w-full gap-1 rounded-xl bg-[#F1F4FA] p-1 sm:w-auto dark:bg-white/5"
        >
          {OPTIONS.map(o => (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={current === o.value}
              disabled={!canEdit || saving}
              onClick={() => choose(o.value)}
              className={cn(
                "h-9 flex-1 rounded-lg px-3 text-sm font-medium whitespace-nowrap transition-all disabled:cursor-not-allowed sm:flex-none sm:px-4",
                current === o.value ? "bg-bg-default text-text-default shadow-light" : "text-text-muted hover:text-text-default",
              )}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/** "Daily register": how many attendance registers each level takes a day. Saves as soon as a choice is made. */
export const DailyRegister = () => {
  const user = useLoggedInUser();
  const canEdit = canManageSettings(user?.permissions);
  const { data: classLevel, isLoading } = useGetClassLevel();
  const levels = extractUniqueLevelsByType(classLevel?.data || []);

  return (
    <section className="border-border-default bg-bg-default shadow-light rounded-2xl border p-4 md:p-6">
      <h2 className="text-lg font-semibold">Daily register</h2>
      <p className="text-text-muted mb-2 text-sm">How many times a day do teachers mark attendance? Changes save as soon as you pick.</p>
      {isLoading ? (
        <Skeleton className="mt-3 h-40 w-full rounded-xl" />
      ) : levels.length === 0 ? (
        <p className="text-text-muted py-6 text-sm">No levels found. Set up class levels before configuring attendance registers.</p>
      ) : (
        levels.map((level, i) => <LevelRow key={level.id} level={level} canEdit={canEdit} last={i === levels.length - 1} />)
      )}
    </section>
  );
};

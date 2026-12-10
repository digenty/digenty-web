"use client";
import { Arm, ClassType } from "@/api/types";
import { SearchInput } from "@/components/SearchInput";
import { useGetArmsByClass } from "@/hooks/queryHooks/useArm";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";
import { useMemo, useState } from "react";

const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={cn(
      "flex h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors",
      active ? "bg-bg-state-primary border-bg-state-primary text-text-white-default" : "border-border-darker bg-bg-card text-text-default",
    )}
  >
    {active && <Check className="size-3" />}
    {children}
  </button>
);

// One class: tap "Whole class" for every parent in it, or tap specific arms (for example only "A" and "B").
// The backend reads a class id as "every arm", so choosing either one clears the other for that class.
const ClassCard = ({
  cls,
  wholeClass,
  armIds,
  onWholeClass,
  onArm,
}: {
  cls: ClassType;
  wholeClass: boolean;
  armIds: number[];
  onWholeClass: (armIdsOfClass: number[]) => void;
  onArm: (armId: number) => void;
}) => {
  const { data } = useGetArmsByClass(cls.id);
  const arms: Arm[] = data?.data ?? [];
  const armIdsOfClass = arms.map(a => a.id);
  const pickedArms = arms.filter(a => armIds.includes(a.id));
  const touched = wholeClass || pickedArms.length > 0;

  return (
    <div className={cn("rounded-lg border p-3", touched ? "border-bg-state-primary bg-bg-card" : "border-border-default bg-bg-card")}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-text-default text-sm font-semibold">{cls.name}</p>
        {touched && <span className="text-text-muted text-xs">{wholeClass ? "Whole class" : `${pickedArms.length} of ${arms.length} arms`}</span>}
      </div>
      <div className="mt-2 flex flex-wrap gap-2">
        <Chip active={wholeClass} onClick={() => onWholeClass(armIdsOfClass)}>
          Whole class
        </Chip>
        {arms.map(arm => (
          <Chip key={arm.id} active={!wholeClass && armIds.includes(arm.id)} onClick={() => onArm(arm.id)}>
            {arm.name}
          </Chip>
        ))}
      </div>
    </div>
  );
};

export const ClassPicker = ({
  classes,
  classIds,
  armIds,
  onChange,
  error,
}: {
  classes: ClassType[];
  classIds: number[];
  armIds: number[];
  onChange: (classIds: number[], armIds: number[]) => void;
  error?: string;
}) => {
  const [search, setSearch] = useState("");
  const visible = useMemo(() => classes.filter(c => c.name.toLowerCase().includes(search.trim().toLowerCase())), [classes, search]);
  const count = classIds.length + armIds.length;

  const toggleWhole = (cls: ClassType, armIdsOfClass: number[]) => {
    const on = classIds.includes(cls.id);
    onChange(
      on ? classIds.filter(id => id !== cls.id) : [...classIds, cls.id],
      armIds.filter(id => !armIdsOfClass.includes(id)),
    );
  };

  const toggleArm = (cls: ClassType, armId: number) => {
    // Picking a single arm replaces "whole class" for that class.
    onChange(
      classIds.filter(id => id !== cls.id),
      armIds.includes(armId) ? armIds.filter(id => id !== armId) : [...armIds, armId],
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-text-default text-sm font-medium">
            Which classes?<small className="text-text-destructive text-xs">*</small>
          </p>
          <p className="text-text-muted text-xs">Tap “Whole class” for every parent in it, or tap just the arms you want.</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-text-muted">{count === 0 ? "Nothing chosen yet" : `${count} chosen`}</span>
          {count > 0 && (
            <button type="button" onClick={() => onChange([], [])} className="text-text-informative font-medium underline">
              Clear
            </button>
          )}
        </div>
      </div>

      {classes.length > 6 && (
        <SearchInput
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search for a class"
          className="bg-bg-input-soft w-full rounded-md border-none"
        />
      )}

      {classes.length === 0 ? (
        <p className="text-text-muted text-sm">No classes found for this branch.</p>
      ) : visible.length === 0 ? (
        <p className="text-text-muted text-sm">No class matches “{search}”.</p>
      ) : (
        <div className="grid max-h-96 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
          {visible.map(cls => (
            <ClassCard
              key={cls.id}
              cls={cls}
              wholeClass={classIds.includes(cls.id)}
              armIds={armIds}
              onWholeClass={ids => toggleWhole(cls, ids)}
              onArm={armId => toggleArm(cls, armId)}
            />
          ))}
        </div>
      )}

      {error && <p className="text-text-destructive text-xs font-light">{error}</p>}
    </div>
  );
};

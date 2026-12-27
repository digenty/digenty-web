"use client";

import { AddFill, Map, School } from "@digenty/icons";
import { AcademicSession, Level, NewBranchForm, Term } from "@/api/types";
import { DateRangePicker } from "@/components/DatePicker";
import { ErrorComponent } from "@/components/Error/ErrorComponent";

import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { toast } from "@/components/Toast";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { useUpdateAcademic } from "@/hooks/queryHooks/useAcademic";
import { useAddBranch } from "@/hooks/queryHooks/useBranch";
import { useGetClassLevel } from "@/hooks/queryHooks/useClass";
import { useAddLevel, useDeleteLevel } from "@/hooks/queryHooks/useLevel";
import { useGetTerms } from "@/hooks/queryHooks/useTerm";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { canManageSettings } from "@/lib/permissions/settings";
import { cn, getAcademicYears } from "@/lib/utils";
import { LEVELS } from "@/store/classes";
import { addMonths, addYears, differenceInCalendarDays, differenceInCalendarMonths, endOfMonth, format, parseISO, startOfMonth } from "date-fns";
import { useEffect, useState } from "react";
import { getApiErrorMessage } from "@/lib/apiError";
import { getTermDateProblems, getTermPhase } from "@/lib/term";
import { viewStudentsAction } from "@/lib/academicStructureCache";
import { canManageClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";
import { useRouter } from "next/navigation";

type ClassLevel = Level["classLevels"][number];
type LevelType = ClassLevel["levelType"];

const emptyNewBranch = (): NewBranchForm => ({
  id: crypto.randomUUID(),
  branchName: "",
  address: "",
  levels: [],
  isSubmitting: false,
});

const CARD = "border-border-default bg-bg-default shadow-light rounded-2xl border p-4 md:p-6";
const OUTLINE_BTN =
  "bg-bg-default! border-border-default text-text-default hover:bg-bg-state-ghost-hover! h-10 rounded-xl border px-4 text-sm font-medium";
const PINK_BTN = "h-10 rounded-xl bg-[#FFB8E8]! px-4 text-sm font-medium text-[#1c1b29]! hover:bg-[#ffa6e2]!";
const FIELD_TRIGGER = "bg-bg-default! border-border-default h-10! w-full rounded-xl border";
const DATE_FIELD = "bg-bg-default! border-border-default text-text-default h-10! rounded-xl border";

type TermView = { key: "FIRST" | "SECOND" | "THIRD"; label: string; start?: Date; end?: Date; tone: string; problem?: string };

const fmt = (d?: Date) => (d ? format(d, "d MMM yyyy") : "");

const findProblems = (terms: TermView[]): TermView[] => {
  const problems = getTermDateProblems(terms);
  return terms.map((t, i) => ({ ...t, problem: !t.start || !t.end ? "Dates not set" : problems[i] }));
};

/** Where the term is today by its dates, whichever term is set as the current one. */
const phaseOf = (t?: TermView) =>
  getTermPhase({ startDate: t?.start && format(t.start, "yyyy-MM-dd"), endDate: t?.end && format(t.end, "yyyy-MM-dd") });

const describeTerm = (t?: TermView) => {
  if (!t) return "No current term";
  const phase = phaseOf(t);
  if (phase === "ended") return `${t.label} ended on ${fmt(t.end)}`;
  if (phase === "upcoming") return `${t.label} starts on ${fmt(t.start)}`;
  return phase === "current" ? `${t.label} is on now · ends ${fmt(t.end)}` : `Current term: ${t.label.toLowerCase()}`;
};

const listProblems = (problems: TermView[]) => problems.map(p => `${p.label}: ${p.problem?.toLowerCase()}`).join(" · ");

const Timeline = ({ terms }: { terms: TermView[] }) => {
  const dated = terms.filter(t => t.start && t.end && !t.problem);
  if (!dated.length) return null;
  const from = startOfMonth(new Date(Math.min(...dated.map(t => t.start!.getTime()))));
  const latest = new Date(Math.max(...dated.map(t => t.end!.getTime())));
  const to = endOfMonth(latest > addMonths(from, 11) ? latest : addMonths(from, 11));
  const span = to.getTime() - from.getTime();
  const pct = (d: Date) => ((d.getTime() - from.getTime()) / span) * 100;
  const months = Math.max(1, differenceInCalendarMonths(to, from) + 1);
  const step = Math.max(2, Math.ceil(months / 6));
  const ticks: Date[] = [];
  for (let i = 0; i <= months; i += step) ticks.push(addMonths(from, i));

  return (
    <div className="mt-5">
      <div className="relative h-16 overflow-hidden rounded-xl bg-[#F6F8FC] dark:bg-white/5">
        {dated.map(t => (
          <div
            key={t.key}
            title={`${t.label}: ${fmt(t.start)} – ${fmt(t.end)}`}
            className={cn("absolute top-2 bottom-2 flex flex-col justify-center overflow-hidden rounded-lg px-3 text-[#1c1b29]", t.tone)}
            style={{ left: `${pct(t.start!)}%`, width: `${Math.max(pct(t.end!) - pct(t.start!), 5)}%` }}
          >
            <span className="truncate text-xs leading-tight font-semibold">{t.label}</span>
            <span className="truncate text-[11px] leading-tight">
              {format(t.start!, "MMM")} – {format(t.end!, "MMM")}
            </span>
          </div>
        ))}
      </div>
      <div className="text-text-muted mt-2 flex justify-between text-xs">
        {ticks.map(d => (
          <span key={d.toISOString()}>{format(d, "MMM yyyy")}</span>
        ))}
      </div>
    </div>
  );
};

interface BranchLevelSelectorProps {
  level: Level;
  branchLevels: Record<number, string[]>;
  isBusy: boolean;
  onToggle: (branchId: number, levelValue: string) => void;
  onSaveLevels: (level: Level, toAdd: string[], toRemove: string[]) => Promise<void>;
}
interface BranchLevelViewProps {
  level: Level;
}

const BranchLevelSelector = ({ level, branchLevels, isBusy, onToggle, onSaveLevels }: BranchLevelSelectorProps) => {
  const originalTypes = level.classLevels.map(l => l.levelType as string);
  const selectedTypes = branchLevels[level.branchId] ?? [];
  const toAdd = selectedTypes.filter(t => !originalTypes.includes(t));
  const toRemove = originalTypes.filter(t => !selectedTypes.includes(t));
  const hasChanges = toAdd.length > 0 || toRemove.length > 0;

  return (
    <div className="border-border-default rounded-xl border p-3">
      <div className="text-text-default mb-3 text-sm font-medium">Select Levels</div>
      <div className="flex flex-wrap gap-3">
        {LEVELS.map(lvlOption => {
          const checked = selectedTypes.includes(lvlOption.value);
          return (
            <div
              key={lvlOption.value}
              onClick={() => onToggle(level.branchId, lvlOption.value)}
              className="bg-bg-default text-text-default border-border-default flex h-9 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm"
            >
              <Checkbox checked={checked} onCheckedChange={() => onToggle(level.branchId, lvlOption.value)} />
              <span className="capitalize">{lvlOption.label.toLowerCase()}</span>
            </div>
          );
        })}
      </div>

      {hasChanges && (
        <div className="mt-3 flex justify-end">
          <PermissionCheck permissionUtility={canManageSettings}>
            <Button
              type="button"
              disabled={isBusy}
              onClick={() => onSaveLevels(level, toAdd, toRemove)}
              className="h-9! w-fit rounded-xl bg-[#FFB8E8]! text-[#1c1b29]! hover:bg-[#ffa6e2]!"
            >
              {isBusy && <Spinner className="text-text-white-default size-3" />}
              Save Levels
            </Button>
          </PermissionCheck>
        </div>
      )}
    </div>
  );
};

const BranchLevelView = ({ level }: BranchLevelViewProps) => (
  <div className="flex flex-wrap gap-1.5">
    {level.classLevels.map(lvl => (
      <span key={lvl.id} className="rounded-full bg-[#E8EEFF] px-2.5 py-1 text-xs font-medium text-[#3730A3] capitalize">
        {lvl.levelName.replaceAll("_", " ").toLowerCase()}
      </span>
    ))}
    {level.classLevels.length === 0 && <span className="text-text-muted text-sm">No levels yet</span>}
  </div>
);

export const SchoolSectionAndTerm = ({
  session,
  isLoadingSession,
  mode = "terms",
}: {
  session: AcademicSession | undefined;
  isLoadingSession: boolean;
  /** "terms" shows the school year and term cards; "branches" shows only the branches and their levels. */
  mode?: "terms" | "branches";
}) => {
  const user = useLoggedInUser();
  const schoolId = user?.schoolId;
  const canRemoveLevels = canManageClassesAndSubjects(user?.permissions);
  const router = useRouter();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [newBranches, setNewBranches] = useState<NewBranchForm[]>([]);
  const [sessionName, setSessionName] = useState("");
  const [currentTerm, setCurrentTerm] = useState("");
  const [firstTermStart, setFirstTermStart] = useState<Date | undefined>();
  const [firstTermEnd, setFirstTermEnd] = useState<Date | undefined>();
  const [secondTermStart, setSecondTermStart] = useState<Date | undefined>();
  const [secondTermEnd, setSecondTermEnd] = useState<Date | undefined>();
  const [thirdTermStart, setThirdTermStart] = useState<Date | undefined>();
  const [thirdTermEnd, setThirdTermEnd] = useState<Date | undefined>();
  const [branchLevels, setBranchLevels] = useState<Record<number, string[]>>({});

  const { data: termList } = useGetTerms(schoolId);
  const { data: levelsData, isLoading: isLoadingLevels, isError: isLevelError, refetch: refetchBranches } = useGetClassLevel();
  const { mutateAsync: updateAcademic } = useUpdateAcademic();
  const { mutateAsync: createBranch } = useAddBranch();
  const { mutateAsync: addLevel, isPending: isAddingLevel } = useAddLevel();
  const { mutateAsync: removeLevel, isPending: isRemovingLevel } = useDeleteLevel();

  const terms: Term[] = termList?.data?.terms ?? [];

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const levels: Level[] = levelsData?.data ?? [];
  const isBusy = isSaving || isAddingLevel || isRemovingLevel;

  const findTerm = (name: string) => terms.find(t => t.term === name);

  useEffect(() => {
    if (!termList) return;
    const activeTerm = termList.data.terms.find((t: Term) => t.isActiveTerm);
    setCurrentTerm(activeTerm?.term ?? "");
    setSessionName(termList.data.academicSessionName ?? "");
  }, [termList]);

  useEffect(() => {
    if (!terms.length) return;
    const first = findTerm("FIRST");
    const second = findTerm("SECOND");
    const third = findTerm("THIRD");
    if (first) {
      setFirstTermStart(first.startDate ? parseISO(first.startDate) : undefined);
      setFirstTermEnd(first.endDate ? parseISO(first.endDate) : undefined);
    }
    if (second) {
      setSecondTermStart(second.startDate ? parseISO(second.startDate) : undefined);
      setSecondTermEnd(second.endDate ? parseISO(second.endDate) : undefined);
    }
    if (third) {
      setThirdTermStart(third.startDate ? parseISO(third.startDate) : undefined);
      setThirdTermEnd(third.endDate ? parseISO(third.endDate) : undefined);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [terms]);

  useEffect(() => {
    if (!levels.length) return;
    const map: Record<number, string[]> = {};
    levels.forEach((level: Level) => {
      map[level.branchId] = level.classLevels.map(l => l.levelType);
    });
    setBranchLevels(map);
  }, [levels]);

  const resetBranchLevels = () => {
    const map: Record<number, string[]> = {};
    levels.forEach((level: Level) => {
      map[level.branchId] = level.classLevels.map(l => l.levelType);
    });
    setBranchLevels(map);
  };

  const handleTermChange = (selected: string) => {
    setCurrentTerm(selected);
    const matched = findTerm(selected);
    if (!matched) return;
    const start = matched.startDate ? parseISO(matched.startDate) : undefined;
    const end = matched.endDate ? parseISO(matched.endDate) : undefined;
    if (selected === "FIRST") {
      setFirstTermStart(start);
      setFirstTermEnd(end);
    } else if (selected === "SECOND") {
      setSecondTermStart(start);
      setSecondTermEnd(end);
    } else if (selected === "THIRD") {
      setThirdTermStart(start);
      setThirdTermEnd(end);
    }
  };

  const handleEdit = () => setIsEditing(true);

  const handleCancel = () => {
    if (session) {
      setSessionName(session.name ?? "");
      setCurrentTerm(session.currentTerm ?? "");
    }
    const first = findTerm("FIRST");
    const second = findTerm("SECOND");
    const third = findTerm("THIRD");
    if (first) {
      setFirstTermStart(first.startDate ? parseISO(first.startDate) : undefined);
      setFirstTermEnd(first.endDate ? parseISO(first.endDate) : undefined);
    }
    if (second) {
      setSecondTermStart(second.startDate ? parseISO(second.startDate) : undefined);
      setSecondTermEnd(second.endDate ? parseISO(second.endDate) : undefined);
    }
    if (third) {
      setThirdTermStart(third.startDate ? parseISO(third.startDate) : undefined);
      setThirdTermEnd(third.endDate ? parseISO(third.endDate) : undefined);
    }
    resetBranchLevels();
    setNewBranches([]);
    setIsEditing(false);
  };

  type TermDates = { fs?: Date; fe?: Date; ss?: Date; se?: Date; ts?: Date; te?: Date };

  const persist = async (d: TermDates, successDescription = "Academic session updated successfully.") => {
    if (!session?.id) return false;
    setIsSaving(true);
    const iso = (x?: Date) => (x ? format(x, "yyyy-MM-dd") : "");
    try {
      await updateAcademic({
        payload: {
          name: sessionName,
          currentTerm,
          firstTermStartDate: iso(d.fs),
          firstTermEndDate: iso(d.fe),
          secondTermStartDate: iso(d.ss),
          secondTermEndDate: iso(d.se),
          thirdTermStartDate: iso(d.ts),
          thirdTermEndDate: iso(d.te),
        },
        sessionId: session.id,
      });
      toast({ title: "Session updated", description: successDescription, type: "success" });
      return true;
    } catch (error: unknown) {
      const message = getApiErrorMessage(error, "Something went wrong. Please try again.");
      toast({ title: "Failed to update", description: message, type: "error" });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = async () => {
    if (mode === "terms" && orderProblems.length > 0) {
      toast({ title: "Check the term dates", description: `${listProblems(orderProblems)}.`, type: "error" });
      return;
    }
    const ok = await persist({ fs: firstTermStart, fe: firstTermEnd, ss: secondTermStart, se: secondTermEnd, ts: thirdTermStart, te: thirdTermEnd });
    if (ok) setIsEditing(false);
  };

  const handleMoveToNextYear = async () => {
    const shifted = termViews.map(t => (t.problem ? { ...t, start: t.start && addYears(t.start, 1), end: t.end && addYears(t.end, 1) } : t));
    const [f, sec, th] = shifted;
    const ok = await persist(
      { fs: f.start, fe: f.end, ss: sec.start, se: sec.end, ts: th.start, te: th.end },
      "The flagged terms were moved forward by one year.",
    );
    if (!ok) return;
    setSecondTermStart(sec.start);
    setSecondTermEnd(sec.end);
    setThirdTermStart(th.start);
    setThirdTermEnd(th.end);
  };

  const toggleExistingBranchLevel = (branchId: number, levelValue: string) => {
    const isSavedLevel = levels.find(l => l.branchId === branchId)?.classLevels.some(l => l.levelType === levelValue);
    // Unticking a saved level deletes it, which the server only allows with manage_classes_subjects.
    if ((branchLevels[branchId] ?? []).includes(levelValue) && isSavedLevel && !canRemoveLevels) {
      toast({
        title: "You can't remove this level",
        description: "Removing a level needs permission to manage classes and subjects.",
        type: "warning",
      });
      return;
    }
    setBranchLevels(prev => {
      const current = prev[branchId] ?? [];
      const updated = current.includes(levelValue) ? current.filter(l => l !== levelValue) : [...current, levelValue];
      return { ...prev, [branchId]: updated };
    });
  };

  const handleSaveLevels = async (level: Level, toAdd: string[], toRemove: string[]) => {
    try {
      await Promise.all([
        ...toAdd.map(levelType =>
          addLevel({
            name: levelType,
            levelType: levelType as LevelType,
            branchId: level.branchId,
          }),
        ),
        ...toRemove.map(levelType => {
          const existing = level.classLevels.find(l => l.levelType === levelType);
          if (!existing) return Promise.resolve();
          return removeLevel(existing.id);
        }),
      ]);
      await refetchBranches();
      toast({ title: "Levels updated", description: `Levels updated for ${level.branchName}.`, type: "success" });
    } catch (error: unknown) {
      // Some of the changes may have gone through; re-sync the ticks with what the server now has.
      refetchBranches();
      const message = getApiErrorMessage(error, "Something went wrong.");
      toast({
        title: "Failed to update levels",
        description: message,
        type: "error",
        button: viewStudentsAction(error, router.push, { branchId: level.branchId }),
      });
    }
  };

  const updateNewBranch = (id: string, field: keyof NewBranchForm, value: string | string[] | boolean) => {
    setNewBranches(prev => prev.map(b => (b.id === id ? { ...b, [field]: value } : b)));
  };

  const toggleNewBranchLevel = (id: string, levelValue: string) => {
    setNewBranches(prev =>
      prev.map(b => {
        if (b.id !== id) return b;
        const updated = b.levels.includes(levelValue) ? b.levels.filter(l => l !== levelValue) : [...b.levels, levelValue];
        return { ...b, levels: updated };
      }),
    );
  };

  const handleAddBranch = async (id: string) => {
    const branch = newBranches.find(b => b.id === id);
    if (!branch) return;
    if (!branch.branchName.trim()) {
      toast({ title: "Branch name is required", description: "Please enter a name for the branch.", type: "warning" });
      return;
    }
    if (branch.levels.length === 0) {
      toast({ title: "Select at least one level", description: "Please select at least one level for this branch.", type: "warning" });
      return;
    }
    updateNewBranch(id, "isSubmitting", true);
    try {
      await createBranch({
        branchDtos: [{ branchName: branch.branchName, address: branch.address, levels: branch.levels }],
      });
      setNewBranches(prev => prev.filter(b => b.id !== id));
      await refetchBranches();
      toast({ title: "Branch created", description: `${branch.branchName} has been added successfully.`, type: "success" });
    } catch (error: unknown) {
      updateNewBranch(id, "isSubmitting", false);
      const message = getApiErrorMessage(error, "Something went wrong. Please try again.");
      toast({ title: "Failed to create branch", description: message, type: "error" });
    }
  };

  const handleCancelNewBranch = (id: string) => setNewBranches(prev => prev.filter(b => b.id !== id));

  const termViews = findProblems([
    { key: "FIRST", label: "First term", start: firstTermStart, end: firstTermEnd, tone: "bg-[#C7DCFF]" },
    { key: "SECOND", label: "Second term", start: secondTermStart, end: secondTermEnd, tone: "bg-[#FFD166]" },
    { key: "THIRD", label: "Third term", start: thirdTermStart, end: thirdTermEnd, tone: "bg-[#D6C2FF]" },
  ] as TermView[]);
  const problems = termViews.filter(t => t.problem);
  const activeView = termViews.find(t => t.key === currentTerm);
  // Missing dates are allowed while a school is still planning; impossible ones are not.
  const orderProblems = problems.filter(t => t.start && t.end);

  const dateFields: { label: string; date?: Date; set: (d?: Date) => void }[] = [
    { label: "First term start date", date: firstTermStart, set: setFirstTermStart },
    { label: "First term end date", date: firstTermEnd, set: setFirstTermEnd },
    { label: "Second term start date", date: secondTermStart, set: setSecondTermStart },
    { label: "Second term end date", date: secondTermEnd, set: setSecondTermEnd },
    { label: "Third term start date", date: thirdTermStart, set: setThirdTermStart },
    { label: "Third term end date", date: thirdTermEnd, set: setThirdTermEnd },
  ];

  // The flagged terms can be fixed in one click when moving them forward a year clears every problem.
  const shiftedProblems = findProblems(
    termViews.map(t => (t.problem ? { ...t, start: t.start && addYears(t.start, 1), end: t.end && addYears(t.end, 1) } : t)),
  );
  const canAutoFix = problems.length > 0 && problems.every(p => p.start && p.end) && shiftedProblems.every(t => !t.problem);
  const fixYear = canAutoFix ? termViews.find(t => t.problem)?.start && addYears(termViews.find(t => t.problem)!.start!, 1).getFullYear() : null;
  const problemNames = problems.map(p => p.label.replace(" term", "")).map((name, i) => (i === 0 ? name : name.toLowerCase()));
  const firstReason = problems[0]?.problem?.toLowerCase().replace(/^starts /, "") ?? "";
  const problemTitle = canAutoFix
    ? `${problemNames.join(" and ")} term${problems.length > 1 ? "s are" : " is"} dated ${problems[0].start?.getFullYear()} — ${firstReason}.`
    : "Check the term dates.";

  return (
    <div className="flex flex-col gap-4 pb-16">
      {mode === "terms" && (
        <>
          <section className={CARD}>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold">School year {sessionName || "—"}</h2>
                <p className="text-text-muted text-sm">{describeTerm(activeView)}</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="border-border-default bg-bg-default flex h-11 items-center rounded-xl border px-4 text-sm font-medium">
                  {sessionName || "—"}
                </div>
                <PermissionCheck permissionUtility={canManageSettings}>
                  <Button
                    type="button"
                    onClick={() => router.push("/staff/settings/academic/academic-setup?step=school-structure")}
                    className={cn(OUTLINE_BTN, "h-11 whitespace-nowrap")}
                  >
                    Start next school year
                  </Button>
                </PermissionCheck>
              </div>
            </div>

            {isLoadingSession ? (
              <Skeleton className="bg-bg-input-soft mt-4 h-24 w-full rounded-xl" />
            ) : isEditing ? (
              <div className="mt-5 grid grid-cols-1 items-start gap-4 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <Label className="text-text-default text-sm font-medium">Academic session</Label>
                  <Select value={sessionName} onValueChange={setSessionName}>
                    <SelectTrigger className={FIELD_TRIGGER}>
                      <SelectValue>
                        <span className="text-text-default text-sm font-medium">{sessionName || "Select session"}</span>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-bg-default border-border-default rounded-xl">
                      {getAcademicYears(new Date().getFullYear() - 2).map(year => (
                        <SelectItem key={year} value={year} className="text-text-default text-sm font-medium">
                          {year}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex flex-col gap-2">
                  <Label className="text-text-default text-sm font-medium">
                    Current term <span className="text-text-destructive">*</span>
                  </Label>
                  <Select value={currentTerm} onValueChange={handleTermChange}>
                    <SelectTrigger className={FIELD_TRIGGER}>
                      <SelectValue>
                        <span className="text-text-default text-sm font-medium capitalize">{currentTerm.toLowerCase() || "Select term"}</span>
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent className="bg-bg-default border-border-default rounded-xl">
                      {terms.map((t: Term) => (
                        <SelectItem key={t.termId} value={t.term} className="text-text-default text-sm font-semibold capitalize">
                          {t.term.toLowerCase()}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {dateFields.map(f => (
                  <DateRangePicker key={f.label} label={f.label} date={f.date} setDate={f.set} className={DATE_FIELD} />
                ))}

                {orderProblems.length > 0 && (
                  <p role="alert" className="text-text-destructive text-sm md:col-span-2">
                    {listProblems(orderProblems)}. Correct the dates before saving.
                  </p>
                )}
              </div>
            ) : (
              <>
                {problems.length > 0 && (
                  <div className="mt-4 flex flex-col gap-3 rounded-xl bg-[#FFF1F1] p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 gap-3">
                      <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-[#E5392B]" />
                      <div className="min-w-0 text-[#8A1C14]">
                        <p className="font-semibold">{problemTitle}</p>
                        <p className="text-sm">
                          {canAutoFix
                            ? `They probably should be in ${fixYear}. We can move them for you; nothing else changes.`
                            : listProblems(problems) + ". Parents and teachers will see the wrong calendar."}
                        </p>
                      </div>
                    </div>
                    <PermissionCheck permissionUtility={canManageSettings}>
                      <Button
                        type="button"
                        onClick={canAutoFix ? handleMoveToNextYear : handleEdit}
                        disabled={isBusy}
                        className="h-11 w-fit shrink-0 rounded-xl bg-[#14142B]! px-5 text-sm font-semibold text-white! hover:bg-[#23233f]!"
                      >
                        {isSaving && <Spinner className="size-3" />}
                        {canAutoFix ? `Move them to ${fixYear}` : "Fix term dates"}
                      </Button>
                    </PermissionCheck>
                  </div>
                )}
                <Timeline terms={termViews} />
              </>
            )}
          </section>

          {!isEditing && !isLoadingSession && (
            <div className="grid gap-4 md:grid-cols-3">
              {termViews.map(t => {
                const phase = phaseOf(t);
                const badge = t.problem
                  ? { text: "Check dates", cls: "bg-[#FFF1F1] text-[#C0261D]" }
                  : phase === "current"
                    ? { text: "On now", cls: "bg-[#E3F6EA] text-[#1B7A4B]" }
                    : phase === "ended"
                      ? { text: "Ended", cls: "bg-bg-state-soft text-text-muted" }
                      : { text: "Upcoming", cls: "bg-[#E8EEFF] text-[#3730A3]" };
                const weeks = t.start && t.end && t.end >= t.start ? Math.ceil((differenceInCalendarDays(t.end, t.start) + 1) / 7) : null;
                return (
                  <section key={t.key} className={cn(CARD, "flex flex-col gap-3", t.problem && "border-2 border-[#F5A9A3]")}>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-semibold">{t.label}</h3>
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", badge.cls)}>{badge.text}</span>
                    </div>
                    <div>
                      <p className="text-text-muted text-sm">Term runs</p>
                      <p className="font-semibold">{t.start && t.end ? `${fmt(t.start)} – ${fmt(t.end)}` : "Dates not set"}</p>
                      {weeks !== null && <p className="text-text-muted text-sm">{weeks} weeks</p>}
                    </div>
                    <PermissionCheck permissionUtility={canManageSettings}>
                      <Button type="button" onClick={handleEdit} className={cn(OUTLINE_BTN, "mt-auto w-full")}>
                        Change dates
                      </Button>
                    </PermissionCheck>
                  </section>
                );
              })}
            </div>
          )}
        </>
      )}

      {mode === "branches" && (
        <section className={CARD}>
          <div className="mb-4 flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold">Branches &amp; levels</h2>
              <p className="text-text-muted text-sm">The levels each branch teaches.</p>
            </div>
            {!isEditing && (
              <PermissionCheck permissionUtility={canManageSettings}>
                <Button type="button" onClick={handleEdit} className={cn(OUTLINE_BTN, "w-fit")}>
                  Edit levels
                </Button>
              </PermissionCheck>
            )}
          </div>

          {isLoadingLevels && <Skeleton className="bg-bg-input-soft h-40 w-full rounded-xl" />}

          {isLevelError && (
            <div className="flex h-80 items-center justify-center">
              <ErrorComponent
                title="Couldn't load branch"
                description="This is our problem, we are looking into it so as to serve you better"
                buttonText="Retry"
                retryFailed
                url="/staff/"
              />
            </div>
          )}

          {!isLoadingLevels && !isLevelError && levels.length === 0 && (
            <div className="flex h-80 items-center justify-center">
              <ErrorComponent title="No Branch" description="No Branch has been added yet" buttonText="Add a branch" url="/staff/settings/general" />
            </div>
          )}

          {!isLoadingLevels && !isLevelError && levels.length > 0 && (
            <div className="flex flex-col gap-3">
              {levels.map((level: Level) => (
                <div key={level.branchId} className="border-border-default flex flex-col gap-3 rounded-xl border p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[#EEF1F8] [&_svg]:size-5">
                      <School fill="#1c1b29" />
                    </span>
                    <div className="font-semibold">{level.branchName}</div>
                  </div>
                  {isEditing ? (
                    <BranchLevelSelector
                      level={level}
                      branchLevels={branchLevels}
                      isBusy={isBusy}
                      onToggle={toggleExistingBranchLevel}
                      onSaveLevels={handleSaveLevels}
                    />
                  ) : (
                    <BranchLevelView level={level} />
                  )}
                </div>
              ))}
            </div>
          )}

          {isEditing && newBranches.length > 0 && (
            <div className="mt-3 flex flex-col gap-3">
              {newBranches.map(branch => (
                <div key={branch.id} className="border-border-default flex flex-col gap-4 rounded-xl border p-4">
                  <div className="flex flex-col gap-2">
                    <Label className="text-text-default text-sm font-medium">Branch name</Label>
                    <Input
                      className="bg-bg-default! border-border-default h-10 rounded-xl border"
                      placeholder="e.g Lawanson Branch"
                      value={branch.branchName}
                      onChange={e => updateNewBranch(branch.id, "branchName", e.target.value)}
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label className="text-text-default text-sm font-medium">
                      <Map fill="var(--color-icon-default-muted)" /> Branch address
                    </Label>
                    <Input
                      className="bg-bg-default! border-border-default h-10 rounded-xl border"
                      placeholder="e.g 11 example street"
                      value={branch.address}
                      onChange={e => updateNewBranch(branch.id, "address", e.target.value)}
                    />
                  </div>
                  <div className="border-border-default rounded-xl border p-3">
                    <div className="text-text-default mb-3 text-sm font-medium">Select levels</div>
                    <div className="flex flex-wrap gap-2">
                      {LEVELS.map(lvlOption => {
                        const selected = branch.levels.includes(lvlOption.value);
                        return (
                          <div
                            key={lvlOption.value}
                            onClick={() => toggleNewBranchLevel(branch.id, lvlOption.value)}
                            className="bg-bg-default text-text-default border-border-default flex h-9 cursor-pointer items-center gap-3 rounded-xl border px-3 text-sm"
                          >
                            <Checkbox checked={selected} onCheckedChange={() => toggleNewBranchLevel(branch.id, lvlOption.value)} />
                            <span>{lvlOption.label}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <Button type="button" onClick={() => handleCancelNewBranch(branch.id)} disabled={branch.isSubmitting} className={OUTLINE_BTN}>
                      Cancel
                    </Button>
                    <PermissionCheck permissionUtility={canManageSettings}>
                      <Button type="button" onClick={() => handleAddBranch(branch.id)} disabled={branch.isSubmitting} className={PINK_BTN}>
                        {branch.isSubmitting && <Spinner className="size-3" />}
                        Add
                      </Button>
                    </PermissionCheck>
                  </div>
                </div>
              ))}
            </div>
          )}

          {isEditing && (
            <PermissionCheck permissionUtility={canManageSettings}>
              <Button type="button" onClick={() => setNewBranches(prev => [...prev, emptyNewBranch()])} className={cn(OUTLINE_BTN, "mt-3 w-fit")}>
                <AddFill fill="var(--color-icon-default-muted)" className="size-3" /> Add branch
              </Button>
            </PermissionCheck>
          )}
        </section>
      )}

      {isEditing && (
        <div className="border-border-default bg-bg-default fixed right-0 bottom-0 left-0 z-10 flex justify-between border-t px-4 py-3 md:left-(--sidebar-w) md:px-8">
          <Button onClick={handleCancel} disabled={isBusy} className={OUTLINE_BTN}>
            Cancel
          </Button>
          <PermissionCheck permissionUtility={canManageSettings}>
            <Button onClick={handleSave} disabled={isBusy} className={PINK_BTN}>
              {isSaving && <Spinner className="size-4" />}
              Save changes
            </Button>
          </PermissionCheck>
        </div>
      )}
    </div>
  );
};

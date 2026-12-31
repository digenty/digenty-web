"use client";

import { ArrowLeft, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useLessonWords } from "@/hooks/useLessonWords";
import { useLessonFormatStore } from "@/store/lessonFormat";
import { useLessonNoteStore } from "@/store/lessonNote";

import { visibleParts } from "../Format/formatData";
import { resolveFormat } from "../Format/resolveFormat";
import { blankNote, isEmpty, missingFrom } from "../noteContent";
import { CheckBeforeSending } from "../shared/CheckBeforeSending";
import { LessonButton } from "../shared/LessonButton";
import { CardHeading, LessonCard } from "../shared/LessonCard";
import { LessonPage } from "../shared/LessonPage";
import { Tag } from "../shared/Tag";
import { FormatPart, PartContent } from "../types";
import { findLeftovers } from "./leftovers";
import { MissingWeek } from "./MissingWeek";
import { MISSING_WEEKS, NOT_IN_FILE, originOf, PLAN_CLASS, plannedContent, PlanSource, TERM_WEEKS, topicOf } from "./planData";
import { PlanPart, SOURCE_CONFIG } from "./PlanPart";
import { UploadSteps } from "./UploadSteps";
import { WeekItem, WeekList } from "./WeekList";

const SOURCE_HELP: Record<PlanSource, string> = {
  FILE: "Your own words, tidied up.",
  MIXED: "Your work, with gaps filled in.",
  AI: "Not in your file. Please check it.",
  NONE: "Your school's format has it. Fill it in yourself.",
};

const count = (total: number, word: string) => `${total} ${word}${total === 1 ? "" : "s"}`;

export const UploadPlan = () => {
  const router = useRouter();
  const { checkerLower } = useLessonWords(PLAN_CLASS.className);
  const formatRules = useLessonFormatStore();
  const branchId = useLessonNoteStore(state => state.branchId);
  // The format the page opened with, so a change in settings can't move a note while it is being checked.
  const [format] = useState(() => resolveFormat(formatRules, { ...PLAN_CLASS, branchId, period: { week: TERM_WEEKS[0], days: [] } }));
  const parts = visibleParts(format);

  const [current, setCurrent] = useState(TERM_WEEKS[0]);
  const [contents, setContents] = useState(() => plannedContent(format));
  const [noLesson, setNoLesson] = useState<number[]>([]);
  const [done, setDone] = useState<Record<number, "SENT" | "DRAFT" | undefined>>({});
  // These three are keyed by week and part.
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [requests, setRequests] = useState<Record<string, string>>({});
  const [settled, setSettled] = useState<Record<string, boolean>>({});

  const keyOf = (week: number, partId: string) => `week-${week}-${partId}`;

  /** Everything about one part of one week: where it came from and what is left to do. */
  const reviewPart = (week: number, part: FormatPart) => {
    const key = keyOf(week, part.id);
    // An empty part has nothing from the file to check, whatever the file had for it.
    const origin = isEmpty(part, contents[week]?.[part.id]) ? NOT_IN_FILE : originOf(week, format, part.id);
    const source: PlanSource = origin.source === "FILE" && requests[key] ? "MIXED" : origin.source;
    return { ...origin, key, source, checked: !!checked[key], doubts: origin.doubts.filter(doubt => !settled[`${key}-${doubt}`]) };
  };

  const todoFor = (week: number) =>
    parts.flatMap(part => {
      const content = contents[week]?.[part.id];
      const { key, source, checked: isChecked, doubts } = reviewPart(week, part);
      const missing = missingFrom(part, content, format.lessonMinutes);
      const needsCheck = (source === "AI" || source === "MIXED") && !isChecked;
      return [
        ...(missing ? [missing] : []),
        ...(findLeftovers(content).length ? [`Finish ${part.name}`] : []),
        ...(doubts.length ? [`Sort out ${part.name}`] : []),
        ...(needsCheck ? [`Check ${part.name}`] : []),
      ].map(text => ({ key, text }));
    });

  const weeks: (WeekItem & { left: number })[] = TERM_WEEKS.map(week => {
    const base = { week, topic: topicOf(week), left: 0 };
    if (!contents[week]) {
      return noLesson.includes(week)
        ? { ...base, state: "NO_LESSON" as const, label: "No lesson" }
        : { ...base, state: "MISSING" as const, label: "Not in your file" };
    }
    const state = done[week];
    if (state) return { ...base, state, label: state === "SENT" ? "Sent" : "Draft" };
    const left = todoFor(week).length;
    return left ? { ...base, left, state: "CHECK" as const, label: `${left} to check` } : { ...base, state: "READY" as const, label: "Ready" };
  });

  const ready = weeks.filter(item => item.state === "READY");
  const found = weeks.filter(item => contents[item.week]);
  const gaps = weeks.filter(item => item.state === "MISSING");
  const next = [...weeks.filter(item => item.week > current), ...weeks].find(
    item => item.week !== current && ["CHECK", "MISSING"].includes(item.state),
  );

  const content = contents[current];
  const todo = content ? todoFor(current) : [];
  const state = done[current];

  const finish = (list: number[], value?: "SENT" | "DRAFT") =>
    setDone(value_ => ({ ...value_, ...Object.fromEntries(list.map(week => [week, value])) }));

  const change = (partId: string, changes: PartContent) =>
    setContents(value => ({ ...value, [current]: { ...value[current], [partId]: { ...value[current][partId], ...changes } } }));

  const goToWeek = (week: number) => {
    setCurrent(week);
    document.getElementById("week-title")?.scrollIntoView({ block: "nearest" });
  };

  const nextButton = next && (
    <LessonButton tone={state ? "dark" : "secondary"} onClick={() => goToWeek(next.week)}>
      Next to check: Week {next.week}
    </LessonButton>
  );

  return (
    <LessonPage
      section="Upload"
      title="Check your lesson notes"
      description={`We found ${count(found.length - MISSING_WEEKS.filter(week => contents[week]).length, "week")} in your file. Change anything you like. They are your notes.`}
      actions={
        <LessonButton onClick={() => router.push("/staff/lesson-notes/my-notes")}>
          <ArrowLeft />
          My notes
        </LessonButton>
      }
    >
      <UploadSteps current={3} />
      {gaps.length > 0 && (
        <div role="status" className="bg-bg-badge-amber flex flex-wrap items-center justify-between gap-3 rounded-2xl p-4">
          <div>
            <p className="text-bg-basic-amber-strong font-semibold">
              {gaps.length === 1 ? "Week" : "Weeks"} {gaps.map(item => item.week).join(" and ")} {gaps.length === 1 ? "is" : "are"} not in your file
            </p>
            <p className="text-text-subtle text-sm">Tell us if there was no lesson, or write the note here.</p>
          </div>
          <LessonButton tone="dark" onClick={() => goToWeek(gaps[0].week)}>
            Go to Week {gaps[0].week}
          </LessonButton>
        </div>
      )}

      <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
        <WeekList weeks={weeks} current={current} onChange={goToWeek} />

        <div className="flex min-w-0 flex-1 flex-col gap-5 xl:flex-row xl:items-start">
          <div className="flex min-w-0 flex-1 flex-col gap-4">
            <section id="week-title" className="flex scroll-mt-4 flex-col gap-2 rounded-2xl bg-[#0F2A55] p-5 text-white">
              <p className="text-sm text-[#C7DCFF]">
                {PLAN_CLASS.className} {PLAN_CLASS.subject}, Week {current}
              </p>
              <p className="text-2xl font-bold">{topicOf(current)}</p>
              <p className="text-sm text-[#D6E4FB]">In your school&apos;s format: {format.name}</p>
            </section>
            {content ? (
              parts.map(part => {
                const { key, source, from, doubts, checked: isChecked } = reviewPart(current, part);
                return (
                  <PlanPart
                    key={key}
                    id={key}
                    part={part}
                    content={content[part.id] ?? {}}
                    lessonMinutes={format.lessonMinutes}
                    source={source}
                    from={from}
                    checked={isChecked}
                    doubts={doubts}
                    request={requests[key]}
                    locked={state === "SENT"}
                    onChange={changes => change(part.id, changes)}
                    onToggleChecked={() => setChecked(value => ({ ...value, [key]: !value[key] }))}
                    onSettle={doubt => setSettled(value => ({ ...value, [`${key}-${doubt}`]: true }))}
                    onAsk={request => {
                      setRequests(value => ({ ...value, [key]: request }));
                      setChecked(value => ({ ...value, [key]: false }));
                    }}
                  />
                );
              })
            ) : (
              <MissingWeek
                week={current}
                topic={topicOf(current)}
                hasNoLesson={noLesson.includes(current)}
                onNoLesson={() => setNoLesson(value => [...value, current])}
                onUndo={() => setNoLesson(value => value.filter(week => week !== current))}
                onWrite={() => setContents(value => ({ ...value, [current]: blankNote(format) }))}
              />
            )}
          </div>

          <aside className="flex flex-col gap-4 xl:sticky xl:top-4 xl:w-72 xl:shrink-0">
            {state ? (
              <section role="status" className="flex flex-col gap-3 rounded-2xl bg-[#ABEFC6] p-5 text-[#053321]">
                <h2 className="text-base font-semibold">
                  Week {current} {state === "SENT" ? `sent to the ${checkerLower}` : "saved as a draft"}
                </h2>
                <p className="text-sm">
                  {state === "SENT"
                    ? `It is locked now. To change it, request edit access from My lesson notes.`
                    : "Find it in My lesson notes when you are ready."}
                </p>
                <div className="flex flex-wrap gap-2">
                  {nextButton}
                  {state === "DRAFT" && <LessonButton onClick={() => finish([current])}>Undo</LessonButton>}
                </div>
              </section>
            ) : content ? (
              <LessonCard>
                <CardHeading
                  title={todo.length ? `Week ${current}: ${count(todo.length, "thing")} left` : `Week ${current} is ready`}
                  description={todo.length ? "Tap one to go to it." : "Everything your school asks for is here."}
                />
                {todo.length > 0 ? (
                  <div className="flex flex-col gap-1">
                    {todo.map(({ key, text }) => (
                      <button
                        key={`${key}-${text}`}
                        type="button"
                        onClick={() => document.getElementById(key)?.scrollIntoView({ block: "start" })}
                        className="text-bg-basic-amber-strong flex min-h-10 cursor-pointer items-center gap-2.5 text-left text-sm font-medium"
                      >
                        <TriangleAlert className="size-4 shrink-0" />
                        {text}
                      </button>
                    ))}
                  </div>
                ) : (
                  <>
                    <CheckBeforeSending checkerLower={checkerLower} />
                    <LessonButton tone="primary" onClick={() => finish([current], "SENT")}>
                      Send Week {current} for review
                    </LessonButton>
                  </>
                )}
                <LessonButton onClick={() => finish([current], "DRAFT")}>Save as draft</LessonButton>
                {nextButton}
              </LessonCard>
            ) : (
              nextButton && <LessonCard>{nextButton}</LessonCard>
            )}
            <LessonCard>
              <CardHeading
                title="The whole term"
                description={`${count(weeks.filter(item => item.state === "SENT").length, "week")} sent, ${ready.length} ready, ${weeks.filter(item => item.state === "CHECK").length} to check.`}
              />
              {ready.length > 1 && (
                <>
                  <CheckBeforeSending checkerLower={checkerLower} />
                  <LessonButton
                    tone="dark"
                    onClick={() =>
                      finish(
                        ready.map(item => item.week),
                        "SENT",
                      )
                    }
                  >
                    Send the {ready.length} ready weeks
                  </LessonButton>
                </>
              )}
            </LessonCard>
            <LessonCard>
              <CardHeading title="Where each part came from" />
              {(Object.keys(SOURCE_CONFIG) as PlanSource[]).map(source => (
                <div key={source} className="flex flex-col gap-1.5">
                  <Tag className={SOURCE_CONFIG[source].badge}>{SOURCE_CONFIG[source].label}</Tag>
                  <p className="text-text-muted text-xs">{SOURCE_HELP[source]}</p>
                </div>
              ))}
            </LessonCard>
          </aside>
        </div>
      </div>
    </LessonPage>
  );
};

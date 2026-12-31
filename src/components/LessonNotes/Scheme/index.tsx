"use client";

import { format } from "date-fns";
import { Copy, Pencil, Upload } from "lucide-react";
import { useState } from "react";

import { PillTabs } from "@/components/PillTabs";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { useLessonTerms } from "@/hooks/useLessonTerms";
import { cn } from "@/lib/utils";

import { CURRENT_WEEK } from "../mockData";
import { termWeeks } from "../period";
import { Field } from "../shared/Field";
import { CardHeading, IconTile, LessonCard } from "../shared/LessonCard";
import { LessonButton } from "../shared/LessonButton";
import { LessonFilters } from "../shared/LessonFilters";
import { LessonPage, SectionTabs } from "../shared/LessonPage";
import { LessonSheet } from "../shared/LessonSheet";
import { OptionCard } from "../shared/OptionCard";
import { areaClass, fieldClass, insetClass } from "../shared/styles";
import { Tag } from "../shared/Tag";
import { LAST_SESSION_TOPICS, NOT_TAUGHT, SCHEME_CLASSES, SCHEME_SUBJECTS, SCHEMES, WEEK_STARTS } from "./schemeData";

/** The week being taught while notes for CURRENT_WEEK are being collected. */
const TEACHING_WEEK = CURRENT_WEEK.number - 1;

const weekTag = (week: number) => {
  if (week < TEACHING_WEEK) return <Tag className="bg-bg-badge-green text-bg-basic-green-strong">Taught</Tag>;
  if (week === TEACHING_WEEK) return <Tag className="bg-bg-badge-blue text-bg-basic-blue-strong">This week</Tag>;
  if (week === CURRENT_WEEK.number) return <Tag className="bg-bg-badge-amber text-bg-basic-amber-strong">Note to review</Tag>;
  return <Tag>{week > WEEK_STARTS.length - 2 ? "No note needed" : "Planned"}</Tag>;
};

export const SchemeOfWork = () => {
  const { terms, termId, isOtherTerm, labelFor } = useLessonTerms();
  // Sample topics belong to the current term. Other terms start empty.
  const [schemesByTerm, setSchemesByTerm] = useState<Record<string, typeof SCHEMES>>({ current: SCHEMES });
  const [className, setClassName] = useState(SCHEME_CLASSES[0]);
  const [subject, setSubject] = useState(SCHEME_SUBJECTS[0]);
  const [editingWeek, setEditingWeek] = useState<number | null>(null);
  const [topic, setTopic] = useState("");
  const [goals, setGoals] = useState("");

  const termKey = isOtherTerm ? String(termId) : "current";
  const schemes = schemesByTerm[termKey] ?? {};
  const weekStarts = isOtherTerm
    ? termWeeks(terms.find(term => term.termId === termId)).map(week => (week.monday ? format(week.monday, "d MMM") : `Week ${week.number}`))
    : WEEK_STARTS;
  const topics = schemes[className]?.[subject];
  const title = `${className} ${subject}`;
  const taught = TEACHING_WEEK - 1;

  const setTopics = (next: string[]) =>
    setSchemesByTerm(current => ({
      ...current,
      [termKey]: { ...current[termKey], [className]: { ...current[termKey]?.[className], [subject]: next } },
    }));
  const blankTopics = () => weekStarts.map(() => "");

  const chooseClass = (next: string) => {
    setClassName(next);
    if (NOT_TAUGHT[next]?.includes(subject)) setSubject(SCHEME_SUBJECTS[0]);
  };

  const editWeek = (week: number) => {
    setEditingWeek(week);
    setTopic(topics?.[week - 1] ?? "");
    setGoals("");
  };

  const save = () => {
    if (editingWeek === null) return;
    setTopics((topics ?? blankTopics()).map((current, index) => (index === editingWeek - 1 ? topic : current)));
    setEditingWeek(null);
  };

  const copyLastSession = () => setTopics(SCHEMES[className]?.[subject] ?? LAST_SESSION_TOPICS);

  return (
    <LessonPage
      section="Scheme of work"
      title="Scheme of work"
      description="The topics for each week. Teachers start every note from here, so classes stay together."
      actions={
        <>
          <SectionTabs portal="admin" active="/staff/lesson-notes/scheme-of-work" />
          <LessonFilters />
        </>
      }
    >
      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <LessonCard className="xl:w-70 xl:shrink-0">
          <Field label="Class" group>
            <PillTabs
              tabs={SCHEME_CLASSES.map(name => ({ id: name, label: name }))}
              activeId={className}
              onChange={chooseClass}
              className="max-w-full"
            />
          </Field>
          <Field label="Subject" group>
            <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-1">
              {SCHEME_SUBJECTS.map(name => {
                const isTaught = !NOT_TAUGHT[className]?.includes(name);
                return (
                  <OptionCard
                    key={name}
                    title={name}
                    description={
                      !isTaught ? `Not taught in ${className}` : schemes[className]?.[name] ? `${weekStarts.length} weeks planned` : "No scheme yet"
                    }
                    selected={subject === name ? true : undefined}
                    onClick={() => isTaught && setSubject(name)}
                  />
                );
              })}
            </div>
          </Field>
        </LessonCard>

        <LessonCard className="flex-1">
          <CardHeading title={title} description={labelFor(termId)} />
          {topics ? (
            <>
              {!isOtherTerm && (
                <div className="bg-bg-badge-green flex flex-col gap-2.5 rounded-xl p-4">
                  <p className="text-bg-basic-green-strong text-sm font-semibold">On track</p>
                  <div
                    role="img"
                    aria-label={`${taught} of ${WEEK_STARTS.length} weeks taught`}
                    className="bg-bg-default h-2.5 overflow-hidden rounded-full"
                  >
                    <div className="bg-bg-basic-green-accent h-full" style={{ width: `${(taught / WEEK_STARTS.length) * 100}%` }} />
                  </div>
                  <p className="text-text-subtle text-xs">
                    {taught} of {WEEK_STARTS.length} weeks taught. Week {TEACHING_WEEK} is being taught now.
                  </p>
                </div>
              )}
              <div className="border-border-default overflow-x-auto rounded-xl border">
                <Table className="min-w-140">
                  <TableHeader className="bg-bg-muted">
                    <TableRow className="border-border-default">
                      {["Week", "Starts", "Topic", "Progress"].map(heading => (
                        <TableHead key={heading} className="text-text-muted px-4 text-xs">
                          {heading}
                        </TableHead>
                      ))}
                      <TableHead className="text-text-muted px-4 text-right text-xs">Change</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {weekStarts.map((start, index) => {
                      const week = index + 1;
                      return (
                        <TableRow key={start} className={cn("border-border-default", !isOtherTerm && week === TEACHING_WEEK && "bg-bg-badge-blue")}>
                          <TableCell className="text-text-default px-4 py-3 font-semibold">Week {week}</TableCell>
                          <TableCell className="text-text-muted px-4 py-3">{start}</TableCell>
                          <TableCell className="text-text-default px-4 py-3 whitespace-normal">{topics[index] || "No topic yet"}</TableCell>
                          <TableCell className="px-4 py-3">{isOtherTerm ? <Tag>Planned</Tag> : weekTag(week)}</TableCell>
                          <TableCell className="px-4 py-3 text-right">
                            <LessonButton aria-label={`Edit week ${week}`} onClick={() => editWeek(week)}>
                              Edit
                            </LessonButton>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </>
          ) : (
            <div className={cn(insetClass, "flex flex-col gap-4 p-6")}>
              <div>
                <p className="text-text-default font-semibold">No scheme for {title} yet</p>
                <p className="text-text-muted text-sm">Teachers can still write notes, but they choose their own topics until you add one.</p>
              </div>
              <div className="flex flex-col gap-2.5">
                <OptionCard
                  title="Copy last session's scheme"
                  description="Bring in the 2025/2026 topics, then edit"
                  leading={
                    <IconTile className="bg-[#C7DCFF]">
                      <Copy />
                    </IconTile>
                  }
                  onClick={copyLastSession}
                />
                <OptionCard
                  title="Upload a file"
                  description="Excel or Word, one row per week"
                  leading={
                    <IconTile className="bg-[#FFD166]">
                      <Upload />
                    </IconTile>
                  }
                  onClick={copyLastSession}
                />
                <OptionCard
                  title="Type it in"
                  description="Add topics week by week"
                  leading={
                    <IconTile className="bg-[#D6C2FF]">
                      <Pencil />
                    </IconTile>
                  }
                  onClick={() => editWeek(1)}
                />
              </div>
            </div>
          )}
        </LessonCard>
      </div>

      <LessonSheet
        open={editingWeek !== null}
        onOpenChange={open => !open && setEditingWeek(null)}
        eyebrow={title}
        title={`Week ${editingWeek ?? ""}`}
        icon={<Pencil />}
        iconClassName="bg-[#FFD166]"
        footer={
          <>
            <span className="text-text-muted mr-auto text-xs">Applies to every arm</span>
            <LessonButton onClick={() => setEditingWeek(null)}>Cancel</LessonButton>
            <LessonButton tone="dark" onClick={save}>
              Save week
            </LessonButton>
          </>
        }
      >
        <Field label="Topic">
          <Input value={topic} onChange={event => setTopic(event.target.value)} placeholder="e.g. Estimation" className={fieldClass} />
        </Field>
        <Field label="What students should be able to do" hint="These become the starting objectives in the teacher's note.">
          <Textarea rows={4} value={goals} onChange={event => setGoals(event.target.value)} placeholder="One goal per line" className={areaClass} />
        </Field>
      </LessonSheet>
    </LessonPage>
  );
};

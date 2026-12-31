"use client";

import { Bell } from "lucide-react";
import { useState } from "react";

import { PastelCard, PastelCards } from "@/components/PastelCard";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";

import { CardHeading, LessonCard } from "../shared/LessonCard";
import { InitialsAvatar } from "../shared/InitialsAvatar";
import { LessonButton } from "../shared/LessonButton";
import { LessonPage, SectionTabs } from "../shared/LessonPage";
import { Tag } from "../shared/Tag";
import { QuestionsCard } from "./QuestionsCard";

const CLASS_SIZE = 28;

const RESULTS = [
  { question: "Which is bigger, 1/2 or 1/3?", correct: 26, note: "Nearly everyone has this." },
  { question: "Put 1/4, 1/2 and 1/3 in order", correct: 21, note: "Most of the class has this." },
  { question: "Which is bigger, 3/5 or 2/3?", correct: 11, note: "Many picked 3/5 because 3 is bigger than 2." },
];

const STUDENTS = [
  { name: "Olivia Rhye", read: "Read", score: "3 of 3", action: "Doing well", badge: "bg-bg-badge-green text-bg-basic-green-strong" },
  { name: "Ola Daniels", read: "Read", score: "2 of 3", action: "Doing well", badge: "bg-bg-badge-green text-bg-basic-green-strong" },
  { name: "Tolu Bakare", read: "Read", score: "1 of 3", action: "Needs help", badge: "bg-bg-badge-amber text-bg-basic-amber-strong" },
  { name: "Amina Yusuf", read: "Read, no quick check", score: "No score", action: "Remind", badge: "" },
  { name: "Chidi Okeke", read: "Not read", score: "No score", action: "Not opened", badge: "bg-bg-badge-red text-bg-basic-red-strong" },
];

export const LessonInsights = () => {
  const [isAdded, setIsAdded] = useState(false);
  const [isReminded, setIsReminded] = useState(false);

  return (
    <LessonPage
      section="How students did"
      title="How students did"
      description="See who read your note, what they got wrong, and what they want to ask."
      actions={<SectionTabs portal="teacher" active="/staff/lesson-notes/insights" />}
    >
      <LessonCard className="sm:flex-row sm:items-center sm:justify-between">
        <CardHeading title="Comparing and ordering fractions" description="JSS 1A and 1B Mathematics · Week 6 · Taught Monday 19 October" />
        <LessonButton disabled>See student view</LessonButton>
      </LessonCard>

      <PastelCards className="lg:grid-cols-3">
        <PastelCard title="Read the note" value="31 of 38" tone="blue" />
        <PastelCard title="Did the quick check" value="28 of 38" tone="lilac" />
        <PastelCard title="Questions for you" value={2} tone="yellow" />
      </PastelCards>

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-5">
          <LessonCard>
            <CardHeading title="What they understood" description={`Correct answers from the ${CLASS_SIZE} students who did the quick check.`} />
            <div className="divide-border-default flex flex-col divide-y">
              {RESULTS.map(result => {
                const share = result.correct / CLASS_SIZE;
                return (
                  <div key={result.question} className="flex flex-col gap-2 py-3.5">
                    <div className="flex justify-between gap-3">
                      <p className="text-text-default text-sm font-medium">{result.question}</p>
                      <b className="text-text-default text-sm whitespace-nowrap">
                        {result.correct} of {CLASS_SIZE}
                      </b>
                    </div>
                    <div role="img" aria-label={`${result.correct} of ${CLASS_SIZE} got it right`} className="bg-bg-state-soft h-2.5 rounded-full">
                      <div
                        className={cn("h-full rounded-full", share < 0.5 ? "bg-bg-basic-amber-accent" : "bg-bg-basic-green-accent")}
                        style={{ width: `${share * 100}%` }}
                      />
                    </div>
                    <p className="text-text-muted text-xs">{result.note}</p>
                  </div>
                );
              })}
            </div>
            <div className="bg-bg-badge-amber flex flex-wrap items-center justify-between gap-3 rounded-xl p-4">
              <p className="text-bg-basic-amber-strong min-w-0 flex-1 basis-64 text-sm leading-6">
                Go over the last question again before Week 7. It uses the same common denominator idea.
              </p>
              <LessonButton onClick={() => setIsAdded(value => !value)}>{isAdded ? "Added. Undo?" : "Add to my Week 7 note"}</LessonButton>
            </div>
          </LessonCard>

          <LessonCard>
            <CardHeading title="Students" description={`${STUDENTS.length} of 38 shown.`} />
            <div className="border-border-default overflow-x-auto rounded-xl border">
              <Table>
                <TableHeader className="bg-bg-muted">
                  <TableRow className="border-border-default">
                    {["Student", "Note", "Quick check", "What to do"].map(heading => (
                      <TableHead key={heading} className="text-text-muted px-4 text-xs">
                        {heading}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {STUDENTS.map(student => (
                    <TableRow key={student.name} className="border-border-default">
                      <TableCell className="px-4 py-3">
                        <span className="text-text-default flex items-center gap-2.5 font-semibold">
                          <InitialsAvatar name={student.name} />
                          {student.name}
                        </span>
                      </TableCell>
                      <TableCell className="text-text-subtle px-4 py-3">{student.read}</TableCell>
                      <TableCell className="text-text-subtle px-4 py-3">{student.score}</TableCell>
                      <TableCell className="px-4 py-3">
                        <Tag className={student.badge}>{student.action}</Tag>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
            <div>
              <LessonButton disabled={isReminded} onClick={() => setIsReminded(true)}>
                <Bell />
                {isReminded ? "Reminder sent to 7 students" : "Remind the 7 who have not read it"}
              </LessonButton>
            </div>
          </LessonCard>
        </div>

        <QuestionsCard />
      </div>
    </LessonPage>
  );
};

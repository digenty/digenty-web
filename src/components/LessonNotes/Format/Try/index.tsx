"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { PillTabs } from "@/components/PillTabs";
import { useLessonWords } from "@/hooks/useLessonWords";
import { useLessonFormatStore } from "@/store/lessonFormat";

import { TRY_NOTE } from "../../mockData";
import { isEmpty, missingFrom, moveToFormat } from "../../noteContent";
import { PartFields } from "../../parts";
import { PartView } from "../../parts/PartView";
import { AudienceTag } from "../../shared/AudienceTag";
import { CardHeading, LessonCard } from "../../shared/LessonCard";
import { LessonButton } from "../../shared/LessonButton";
import { LessonPage } from "../../shared/LessonPage";
import { STANDARD_FORMAT, visibleParts } from "../formatData";

type Viewer = "teacher" | "checker" | "student";

export const TryFormat = () => {
  const router = useRouter();
  const { checker, checkerLower } = useLessonWords(TRY_NOTE.className);
  const { draft, formats, mainId } = useLessonFormatStore();
  const format = draft ?? formats.find(item => item.id === mainId) ?? formats[0];
  const parts = visibleParts(format);

  const [viewer, setViewer] = useState<Viewer>("teacher");
  const [content, setContent] = useState(() => moveToFormat(TRY_NOTE.content, STANDARD_FORMAT, format));
  const [hasTried, setHasTried] = useState(false);

  const missing = parts.flatMap(part => missingFrom(part, content[part.id], format.lessonMinutes) ?? []);
  const works = hasTried && missing.length === 0;
  const shown = viewer === "student" ? parts.filter(part => part.forStudents && !isEmpty(part, content[part.id])) : parts;
  const back = () => router.push(`/staff/settings/lesson-notes/format${draft ? "/build" : ""}`);

  return (
    <LessonPage
      isSettings
      section="Note format"
      title="Try the format"
      description="Fill in a sample note the way a teacher would, before you turn it on."
      actions={
        <LessonButton onClick={back}>
          <ArrowLeft />
          {draft ? "Change the parts" : "Note format"}
        </LessonButton>
      }
    >
      <section className="flex flex-col gap-3 rounded-2xl bg-[#FFD166] p-5 text-[#1c1b29] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold">This is only a test</p>
          <p className="text-sm">Nothing here is saved or sent to anyone.</p>
        </div>
        <PillTabs
          tabs={[
            { id: "teacher", label: "Teacher" },
            { id: "checker", label: checker },
            { id: "student", label: "Student" },
          ]}
          activeId={viewer}
          onChange={id => setViewer(id as Viewer)}
          className="max-w-96"
          tabClassName="px-2 whitespace-nowrap"
        />
      </section>

      <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
        <LessonCard className="flex-1 gap-6">
          <CardHeading title={TRY_NOTE.topic} description={TRY_NOTE.className} />
          {shown.map(part => {
            const partContent = content[part.id] ?? {};
            const problem = viewer === "teacher" && hasTried ? missingFrom(part, partContent, format.lessonMinutes) : null;
            const change = (changes: typeof partContent) => setContent(current => ({ ...current, [part.id]: { ...current[part.id], ...changes } }));
            return (
              <div key={part.id} className="flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-text-default text-sm font-semibold">
                      {part.name}
                      {viewer === "teacher" && !part.required && <span className="text-text-muted font-normal"> (optional)</span>}
                    </h3>
                    {viewer === "teacher" && part.help && <p className="text-text-muted text-xs">{part.help}</p>}
                  </div>
                  {viewer !== "student" && !part.forStudents && <AudienceTag forStudents={false} />}
                </div>
                {viewer === "teacher" ? (
                  <PartFields part={part} content={partContent} onChange={change} lessonMinutes={format.lessonMinutes} />
                ) : (
                  <PartView part={part} content={partContent} hideAnswers={viewer === "student"} />
                )}
                {viewer === "teacher" && part.type === "QUIZ" && isEmpty(part, partContent) && (
                  <div>
                    <LessonButton onClick={() => change({ questions: TRY_NOTE.exampleQuestions })}>Fill with an example</LessonButton>
                  </div>
                )}
                {problem && (
                  <p role="alert" className="text-text-destructive text-sm">
                    {problem} before you send.
                  </p>
                )}
              </div>
            );
          })}
          {shown.length === 0 && <p className="text-text-muted text-sm">Students see nothing yet.</p>}
        </LessonCard>

        <aside className="flex flex-col gap-4 xl:sticky xl:top-4 xl:w-84 xl:shrink-0">
          <LessonCard>
            {viewer === "teacher" && (
              <>
                <CardHeading
                  title={works ? "It works" : hasTried ? `${missing.length} ${missing.length === 1 ? "thing" : "things"} left` : "Try sending it"}
                  description={
                    works
                      ? `In real use, this note would now go to the ${checkerLower}.`
                      : hasTried
                        ? `${missing.join(". ")}.`
                        : "See what a teacher sees when a part is missing."
                  }
                />
                {!works && (
                  <LessonButton tone="dark" onClick={() => setHasTried(true)}>
                    Send for review
                  </LessonButton>
                )}
              </>
            )}
            {viewer === "checker" && (
              <CardHeading title={`${checker}'s view`} description={`The ${checkerLower} reads every part and can comment on each one.`} />
            )}
            {viewer === "student" && (
              <CardHeading
                title="What students get"
                description={`Students see ${shown.length} of the ${parts.length} parts. Answers to questions stay hidden until they try.`}
              />
            )}
          </LessonCard>
          <LessonCard>
            <CardHeading title="Happy with it?" description="Go back to change a part or turn the format on." />
            <LessonButton tone="dark" onClick={back}>
              {draft ? "Back to the parts" : "Back to note format"}
            </LessonButton>
          </LessonCard>
        </aside>
      </div>
    </LessonPage>
  );
};

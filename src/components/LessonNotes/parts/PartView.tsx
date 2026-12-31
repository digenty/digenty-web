import { Paperclip } from "lucide-react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

import { filledOpenQuestions, isEmpty } from "../noteContent";
import { RichText } from "../shared/RichText";
import { insetClass } from "../shared/styles";
import { FormatPart, PartContent } from "../types";

const textClass = "text-text-subtle text-sm leading-6 whitespace-pre-line";

const Grid = ({ headings, rows }: { headings: string[]; rows: string[][] }) => (
  <div className="border-border-default overflow-x-auto rounded-xl border">
    <Table className="min-w-120">
      <TableHeader className="bg-bg-muted">
        <TableRow className="border-border-default">
          {headings.map(heading => (
            <TableHead key={heading} className="text-text-muted px-3 text-xs">
              {heading}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {rows.map((row, index) => (
          <TableRow key={index} className="border-border-default align-top">
            {headings.map((heading, cell) => (
              <TableCell key={heading} className="text-text-subtle px-3 py-3 whitespace-normal first:font-semibold">
                {row[cell]}
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  </div>
);

const Files = ({ files }: { files: string[] }) => (
  <div className="flex flex-wrap gap-2.5">
    {files.map(file => (
      <span key={file} className="border-border-default flex h-10 items-center gap-2 rounded-xl border px-3 text-sm">
        <Paperclip className="size-4" />
        {file}
      </span>
    ))}
  </div>
);

const Labelled = ({ label, text }: { label: string; text?: string }) => (
  <div>
    <p className="text-text-muted text-xs">{label}</p>
    <p className={textClass}>{text}</p>
  </div>
);

type Props = { part: FormatPart; content?: PartContent; /** Students don't see answers or answer guides. */ hideAnswers?: boolean };

/** One part of a note, read only. */
export const PartView = ({ part, content = {}, hideAnswers }: Props) => {
  if (isEmpty(part, content)) return <p className="text-text-muted text-sm">Not filled in{part.required ? " yet" : ". It is optional"}.</p>;

  switch (part.type) {
    case "WRITE":
      return <RichText html={content.text ?? ""} />;
    case "LIST":
      return (
        <ul className="text-text-subtle list-disc space-y-2 pl-5 text-sm">
          {content.list
            ?.filter(line => line.trim())
            .map((line, index) => (
              <li key={index}>{line}</li>
            ))}
        </ul>
      );
    case "STEPS":
      return (
        <Grid
          headings={["Step", "Time", "Teacher does", "Students do"]}
          rows={(content.steps ?? []).map(step => [step.name, `${step.minutes} min`, step.teacherDoes, step.studentsDo])}
        />
      );
    case "TABLE":
      return <Grid headings={part.columns ?? []} rows={content.rows ?? []} />;
    case "QUIZ":
      return (
        <ol className="text-text-subtle list-decimal space-y-2 pl-5 text-sm">
          {content.questions
            ?.filter(item => item.question.trim())
            .map(item => (
              <li key={item.id}>
                {item.question}{" "}
                {hideAnswers ? (
                  <span className="text-text-muted">{item.options.filter(Boolean).join(" · ")}</span>
                ) : (
                  <b className="text-bg-basic-green-strong">Answer: {item.options[item.answer] ?? "not chosen"}</b>
                )}
              </li>
            ))}
        </ol>
      );
    case "OPEN_QUESTIONS":
      return (
        <ol className="text-text-subtle list-decimal space-y-2.5 pl-5 text-sm leading-6">
          {filledOpenQuestions(content).map(item => (
            <li key={item.id} className="whitespace-pre-line">
              {item.question}
              {!hideAnswers && item.guide.trim() && <span className="text-text-muted block text-xs leading-5">Answer guide: {item.guide}</span>}
            </li>
          ))}
        </ol>
      );
    case "FILE":
      return <Files files={content.files ?? []} />;
    case "PREPARATION":
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <Labelled label="What students already know" text={content.priorKnowledge} />
          <Labelled label="Teaching materials" text={content.materials} />
        </div>
      );
    case "STUDENT_NOTE": {
      const keyWords = content.keyWords?.filter(item => item.word.trim()) ?? [];
      return (
        <>
          <p className={textClass}>{content.mainIdea}</p>
          {keyWords.length > 0 && (
            <dl className="grid gap-3 sm:grid-cols-2">
              {keyWords.map(item => (
                <div key={item.id}>
                  <dt className="text-text-default text-sm font-semibold">{item.word}</dt>
                  <dd className="text-text-muted text-sm">{item.meaning}</dd>
                </div>
              ))}
            </dl>
          )}
          {content.workedExample?.trim() && (
            <div className={insetClass}>
              <p className="text-bg-basic-blue-strong text-xs font-semibold">Worked example</p>
              <p className="text-text-default whitespace-pre-line">{content.workedExample}</p>
            </div>
          )}
          {!!content.files?.length && <Files files={content.files} />}
        </>
      );
    }
  }
};

import { useState } from "react";

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useLessonWords } from "@/hooks/useLessonWords";

import { CardHeading, LessonCard } from "../../shared/LessonCard";
import { LessonButton } from "../../shared/LessonButton";
import { Tag } from "../../shared/Tag";
import { NoteFormat } from "../../types";
import { PART_TYPES, READ_PARTS, REMARKS_PART } from "../formatData";

type RemarksBy = "CHECKER" | "TEACHER";

type Props = { fileName: string; onUse: (format: NoteFormat) => void; onBack: () => void };

/** What AI found on the school's own form. The result is a sample until form reading is connected. */
export const FormFound = ({ fileName, onUse, onBack }: Props) => {
  const [remarksBy, setRemarksBy] = useState<RemarksBy>();

  const { checkerLower } = useLessonWords();
  const remarksResult: Record<RemarksBy, string> = {
    CHECKER: `Goes in the ${checkerLower}'s comments`,
    TEACHER: "Writing box, after the lesson",
  };

  const use = () =>
    onUse({
      id: "draft",
      name: "Our lesson note form",
      description: "Copied from your school's own form",
      per: "LESSON",
      lessonMinutes: 40,
      parts: remarksBy === "TEACHER" ? [...READ_PARTS, REMARKS_PART] : READ_PARTS,
    });

  const rows = [
    ...READ_PARTS.map(part => ({ name: part.name, how: PART_TYPES[part.type].title, isMatched: true })),
    { name: REMARKS_PART.name, how: remarksBy ? remarksResult[remarksBy] : "We need your help", isMatched: !!remarksBy },
  ];

  return (
    <div className="flex flex-col gap-5 xl:flex-row xl:items-start">
      <LessonCard className="flex-1">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <CardHeading
            title={`We found ${rows.length} parts on your form`}
            description="We kept your school's own names. You can change them on the next page."
          />
          <Tag className="max-w-60">
            <span className="truncate">{fileName}</span>
          </Tag>
        </div>
        <div className="border-border-default overflow-x-auto rounded-xl border">
          <Table className="min-w-120">
            <TableHeader className="bg-bg-muted">
              <TableRow className="border-border-default">
                {["On your form", "How teachers will fill it", "Status"].map(heading => (
                  <TableHead key={heading} className="text-text-muted px-4 text-xs">
                    {heading}
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(row => (
                <TableRow key={row.name} className="border-border-default">
                  <TableCell className="text-text-default px-4 py-3 font-semibold">{row.name}</TableCell>
                  <TableCell className="text-text-subtle px-4 py-3">{row.how}</TableCell>
                  <TableCell className="px-4 py-3">
                    <Tag className={row.isMatched ? "bg-bg-badge-green text-bg-basic-green-strong" : "bg-bg-badge-amber text-bg-basic-amber-strong"}>
                      {row.isMatched ? "Matched" : "Not sure"}
                    </Tag>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
        {!remarksBy && (
          <div className="bg-bg-badge-amber flex flex-col gap-3 rounded-xl p-4">
            <div>
              <p className="text-text-default text-sm font-semibold">Who writes in Remarks?</p>
              <p className="text-text-subtle text-sm">The box is empty on your form, so we could not tell.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <LessonButton tone="dark" onClick={() => setRemarksBy("CHECKER")}>
                The {checkerLower}
              </LessonButton>
              <LessonButton onClick={() => setRemarksBy("TEACHER")}>The class teacher</LessonButton>
            </div>
          </div>
        )}
      </LessonCard>
      <aside className="xl:w-84 xl:shrink-0">
        <LessonCard>
          <CardHeading
            title="Next"
            description={
              remarksBy
                ? "Every part is ready. Check them, then try the format before you turn it on."
                : "Answer the question about Remarks to carry on."
            }
          />
          {remarksBy && (
            <LessonButton tone="primary" onClick={use}>
              Check the format
            </LessonButton>
          )}
          <LessonButton onClick={onBack}>Upload a different one</LessonButton>
        </LessonCard>
      </aside>
    </div>
  );
};

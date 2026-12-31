import { FormatPart, PartType } from "../../types";

const Line = ({ className = "w-full" }: { className?: string }) => <span className={`bg-bg-state-soft block h-2.5 rounded-full ${className}`} />;

const QuestionLines = ({ part }: { part: FormatPart }) => (
  <div className="flex flex-col gap-2">
    {Array.from({ length: part.minQuestions ?? 1 }, (_, index) => (
      <div key={index} className="text-text-muted flex items-center gap-2 text-xs">
        {index + 1}.
        <Line />
      </div>
    ))}
  </div>
);

const SKETCHES: Record<PartType, (part: FormatPart) => React.ReactNode> = {
  WRITE: () => (
    <div className="flex flex-col gap-2">
      <Line />
      <Line />
      <Line className="w-2/3" />
    </div>
  ),
  LIST: () => (
    <ul className="marker:text-text-muted list-disc space-y-1 pl-5">
      <li>
        <Line className="w-4/5" />
      </li>
      <li>
        <Line className="w-3/5" />
      </li>
    </ul>
  ),
  STEPS: () => (
    <div className="flex flex-col gap-2">
      {["5 min", "25 min", "10 min"].map(time => (
        <div key={time} className="text-text-muted flex items-center gap-2 text-xs">
          <span className="w-12">{time}</span>
          <Line />
        </div>
      ))}
    </div>
  ),
  TABLE: part => (
    <div
      className="border-border-default grid rounded-lg border"
      style={{ gridTemplateColumns: `repeat(${part.columns?.length || 1}, minmax(0, 1fr))` }}
    >
      {part.columns?.map(column => (
        <span key={column} className="text-text-muted border-border-default truncate border-b px-2 py-1.5 text-xs">
          {column}
        </span>
      ))}
      {part.columns?.map(column => (
        <span key={column} className="p-2">
          <Line />
        </span>
      ))}
    </div>
  ),
  QUIZ: part => <QuestionLines part={part} />,
  OPEN_QUESTIONS: part => <QuestionLines part={part} />,
  FILE: () => (
    <div className="border-border-default text-text-muted rounded-lg border border-dashed p-3 text-center text-xs">Add a file or photo</div>
  ),
  PREPARATION: () => (
    <div className="grid grid-cols-2 gap-3">
      <Line />
      <Line />
    </div>
  ),
  STUDENT_NOTE: () => (
    <div className="flex flex-col gap-2">
      <Line />
      <Line className="w-3/4" />
      <div className="bg-bg-muted text-text-muted rounded-lg p-2 text-xs">Worked example</div>
    </div>
  ),
};

/** A rough picture of a note in this format, before anyone writes in it. */
export const FormatPreview = ({ parts, forStudent }: { parts: FormatPart[]; forStudent: boolean }) => (
  <div className="border-border-default flex flex-col gap-4 rounded-2xl border p-4">
    <div>
      <p className="text-text-muted text-xs">JSS 3 Mathematics, Week 7</p>
      <p className="text-text-default font-semibold">Simple equations with brackets</p>
    </div>
    {parts.map(part => (
      <div key={part.id} className="flex flex-col gap-2">
        <div>
          <p className="text-text-default text-sm font-semibold">
            {part.name}
            {!forStudent && !part.required && <span className="text-text-muted font-normal"> (optional)</span>}
          </p>
          {!forStudent && part.help && <p className="text-text-muted text-xs">{part.help}</p>}
        </div>
        {SKETCHES[part.type](part)}
      </div>
    ))}
    {parts.length === 0 && <p className="text-text-muted text-sm">Students don&apos;t see any part of this format.</p>}
  </div>
);

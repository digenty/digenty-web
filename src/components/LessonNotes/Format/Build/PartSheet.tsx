"use client";

import { Pencil } from "lucide-react";
import { useState } from "react";

import { PillTabs } from "@/components/PillTabs";
import { Input } from "@/components/ui/input";

import { Field } from "../../shared/Field";
import { LessonButton } from "../../shared/LessonButton";
import { LessonSheet } from "../../shared/LessonSheet";
import { OptionCard } from "../../shared/OptionCard";
import { OptionSelect } from "../../shared/OptionSelect";
import { fieldClass } from "../../shared/styles";
import { ToggleRow } from "../../shared/ToggleRow";
import { FormatPart, PartRole, PartType } from "../../types";
import { canTeachFrom, PART_ROLES, PART_TYPES } from "../formatData";

const TEACH_ERROR = "A note needs at least one part that works as Teaching steps or Student note.";

type Props = { part: FormatPart; parts: FormatPart[]; onSave: (part: FormatPart) => void; onClose: () => void };

/** Mounted only while open, so it always starts from the part that was tapped. */
export const PartSheet = ({ part: initial, parts, onSave, onClose }: Props) => {
  const [part, setPart] = useState(initial);
  // Kept as typed, so a comma can be followed by the next name.
  const [columns, setColumns] = useState((initial.columns ?? []).join(", "));
  const [error, setError] = useState("");
  const isNew = !parts.some(item => item.id === initial.id);

  const update = (changes: Partial<FormatPart>) => {
    setPart(current => ({ ...current, ...changes }));
    setError("");
  };

  const save = (changes: Partial<FormatPart> = {}) => {
    const name = part.name.trim();
    const columnNames = [
      ...new Set(
        columns
          .split(",")
          .map(column => column.trim())
          .filter(Boolean),
      ),
    ];
    if (!name) return setError("Give this part a name.");
    if (parts.some(item => item.id !== part.id && item.name.toLowerCase() === name.toLowerCase()))
      return setError("Another part already has this name.");
    if (part.type === "TABLE" && !columnNames.length) return setError("Name at least one column.");

    const saved = { ...part, name, columns: part.type === "TABLE" ? columnNames : undefined, ...changes };
    if (!canTeachFrom([...parts.filter(item => item.id !== part.id), saved])) return setError(TEACH_ERROR);
    onSave(saved);
    onClose();
  };

  return (
    <LessonSheet
      open
      onOpenChange={open => !open && onClose()}
      eyebrow={isNew ? "New part" : "Edit part"}
      title={part.name || "Name this part"}
      icon={<Pencil />}
      iconClassName="bg-[#FFD166]"
      footer={
        <>
          {error && (
            <p role="alert" className="text-text-destructive w-full text-sm">
              {error}
            </p>
          )}
          {!isNew && (
            <LessonButton className="mr-auto" onClick={() => save({ hidden: true })}>
              Hide this part
            </LessonButton>
          )}
          <LessonButton onClick={onClose}>Cancel</LessonButton>
          <LessonButton tone="dark" onClick={() => save()}>
            Done
          </LessonButton>
        </>
      }
    >
      <Field label="What your school calls it">
        <Input value={part.name} onChange={event => update({ name: event.target.value })} placeholder="e.g. Class activity" className={fieldClass} />
      </Field>
      <Field label="Help for teachers (optional)">
        <Input
          value={part.help}
          onChange={event => update({ help: event.target.value })}
          placeholder="e.g. Use things we have in class"
          className={fieldClass}
        />
      </Field>
      <Field label="How do teachers fill it?" group>
        <div role="radiogroup" aria-label="How do teachers fill it?" className="grid gap-2 sm:grid-cols-2">
          {(Object.keys(PART_TYPES) as PartType[]).map(type => (
            <OptionCard key={type} role="radio" {...PART_TYPES[type]} selected={part.type === type} onClick={() => update({ type })} />
          ))}
        </div>
      </Field>
      {part.type === "TABLE" && (
        <Field label="Column names" hint="Put a comma between them. Call the first one “Day” to get a row for each school day.">
          <Input
            value={columns}
            onChange={event => {
              setColumns(event.target.value);
              setError("");
            }}
            placeholder="e.g. What we tested, What we saw"
            className={fieldClass}
          />
        </Field>
      )}
      {(part.type === "QUIZ" || part.type === "OPEN_QUESTIONS") && (
        <Field label="How many questions at least?" group>
          <OptionSelect
            label="How many questions at least?"
            value={String(part.minQuestions ?? 3)}
            onChange={value => update({ minQuestions: Number(value) })}
            options={["1", "2", "3", "5", "10"]}
          />
        </Field>
      )}
      <Field label="Who sees it?" group>
        <PillTabs
          tabs={[
            { id: "students", label: "Teachers and students" },
            { id: "staff", label: "Only staff" },
          ]}
          activeId={part.forStudents ? "students" : "staff"}
          onChange={id => update({ forStudents: id === "students" })}
          className="max-w-96"
        />
      </Field>
      <div className="divide-border-default divide-y">
        <ToggleRow
          title="Teachers must fill it"
          description="They can't send the note while it is empty"
          checked={part.required}
          onChange={required => update({ required })}
        />
        <ToggleRow
          title="AI can help write it"
          description="Teachers still check it before they send"
          checked={part.aiHelp}
          onChange={aiHelp => update({ aiHelp })}
        />
      </div>
      <Field label="This part works as" hint="Keeps student results and AI working, whatever name you use." group>
        <OptionSelect
          label="This part works as"
          value={part.role}
          onChange={role => update({ role: role as PartRole })}
          options={Object.entries(PART_ROLES).map(([value, label]) => ({ value, label }))}
        />
      </Field>
    </LessonSheet>
  );
};

"use client";

import { Users } from "lucide-react";
import { useState } from "react";

import { BranchWithClassLevels } from "@/api/types";
import { toast } from "@/components/Toast";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useLessonFormatStore } from "@/store/lessonFormat";

import { SCHEME_CLASSES, SCHEME_SUBJECTS } from "../Scheme/schemeData";
import { Field } from "../shared/Field";
import { LessonButton } from "../shared/LessonButton";
import { LessonSheet } from "../shared/LessonSheet";
import { OptionCard } from "../shared/OptionCard";
import { OptionSelect } from "../shared/OptionSelect";
import { FormatAssignment } from "../types";
import { visibleParts } from "./formatData";

const ALL = "all";

/** Mounted only while open. Without an assignment it adds a new one. */
export const AssignSheet = ({ assignment, onClose }: { assignment?: FormatAssignment; onClose: () => void }) => {
  const { formats, saveAssignment, removeAssignment } = useLessonFormatStore();
  const { data } = useGetBranches();
  const branches: BranchWithClassLevels[] = data?.data ?? [];

  // A class still on an older version keeps it as a choice.
  const choices = formats.filter(format => !format.retired || format.id === assignment?.formatId);
  const [branchId, setBranchId] = useState(assignment?.branchId ? String(assignment.branchId) : ALL);
  const [target, setTarget] = useState(assignment?.target ?? (assignment ? ALL : SCHEME_CLASSES[0]));
  const [formatId, setFormatId] = useState(assignment?.formatId ?? choices[0].id);

  // "Everyone in every branch" is what the main format is for.
  const isEveryone = branchId === ALL && target === ALL;

  const save = () => {
    const branch = branches.find(item => String(item.branch?.id) === branchId)?.branch;
    saveAssignment({
      id: assignment?.id ?? crypto.randomUUID(),
      branchId: branchId === ALL ? undefined : Number(branchId),
      branchName: branchId === ALL ? undefined : (branch?.name ?? assignment?.branchName),
      target: target === ALL ? undefined : target,
      formatId,
    });
    toast({ title: "Format saved", description: "It is used for new notes from now on.", type: "success" });
    onClose();
  };

  return (
    <LessonSheet
      open
      onOpenChange={open => !open && onClose()}
      eyebrow="Who uses which format"
      title={assignment ? "Change this format" : "Add a different format"}
      icon={<Users />}
      iconClassName="bg-[#D6C2FF]"
      footer={
        <>
          {assignment && (
            <LessonButton
              className="mr-auto"
              onClick={() => {
                removeAssignment(assignment.id);
                onClose();
              }}
            >
              Use the main format
            </LessonButton>
          )}
          <LessonButton onClick={onClose}>Cancel</LessonButton>
          <LessonButton tone="dark" disabled={isEveryone} onClick={save}>
            Save
          </LessonButton>
        </>
      }
    >
      <Field label="Which branch?" group>
        <OptionSelect
          label="Which branch?"
          value={branchId}
          onChange={setBranchId}
          options={[
            { value: ALL, label: "Every branch" },
            ...branches.flatMap(({ branch }) => (branch?.id ? [{ value: String(branch.id), label: branch.name ?? "" }] : [])),
          ]}
        />
      </Field>
      <Field label="Which class or subject?" group>
        <OptionSelect
          label="Which class or subject?"
          value={target}
          onChange={setTarget}
          options={[{ value: ALL, label: "All classes and subjects" }, ...SCHEME_CLASSES, ...SCHEME_SUBJECTS]}
        />
        {isEveryone && (
          <p role="alert" className="text-text-destructive text-sm font-normal">
            That is everyone. Choose a branch, a class or a subject, or change your main format instead.
          </p>
        )}
      </Field>
      <Field label="Which format?" group>
        <div role="radiogroup" aria-label="Which format" className="flex flex-col gap-2.5">
          {choices.map(format => (
            <OptionCard
              key={format.id}
              role="radio"
              title={format.name}
              description={`${visibleParts(format).length} parts. ${format.description}`}
              selected={formatId === format.id}
              onClick={() => setFormatId(format.id)}
            />
          ))}
        </div>
      </Field>
    </LessonSheet>
  );
};

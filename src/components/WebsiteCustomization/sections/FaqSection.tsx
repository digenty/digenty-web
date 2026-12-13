"use client";

import { useState } from "react";
import { ChevronDownIcon, CircleHelp } from "lucide-react";
import { DeleteBin } from "@digenty/icons";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { canManageWebsiteCustomization } from "@/lib/permissions/website-customization";
import { cn } from "@/lib/utils";
import { AddButton, Field, INPUT_CLASS } from "../common";
import { useWebsiteCustomization } from "../context";
import { SectionCard } from "../SectionCard";
import { uid } from "../defaults";
import { FaqItem } from "../types";

const FaqRow = ({
  item,
  onChange,
  onRemove,
  disabled,
}: {
  item: FaqItem;
  onChange: (patch: Partial<FaqItem>) => void;
  onRemove: () => void;
  disabled?: boolean;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-bg-subtle border-border-default rounded-md border">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <span className="text-text-default truncate text-sm font-medium">{item.question || "Question"}</span>
        <div className="flex items-center gap-2">
          {!disabled && (
            <PermissionCheck permissionUtility={canManageWebsiteCustomization}>
              <button type="button" onClick={onRemove} aria-label="Remove question" className="cursor-pointer">
                <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />
              </button>
            </PermissionCheck>
          )}
          <button type="button" onClick={() => setOpen(prev => !prev)} aria-label="Toggle question" className="cursor-pointer">
            <ChevronDownIcon className={cn("text-icon-default-muted size-4 transition-transform", open && "rotate-180")} />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-border-default flex flex-col gap-4 border-t px-3 py-4">
          <Field label="Question">
            <Input
              className={INPUT_CLASS}
              value={item.question}
              onChange={e => onChange({ question: e.target.value })}
              placeholder="e.g When does the new term start?"
              disabled={disabled}
            />
          </Field>
          <Field label="Answer">
            <Textarea
              className={cn(INPUT_CLASS, "min-h-24 resize-none px-3 py-2")}
              value={item.answer}
              onChange={e => onChange({ answer: e.target.value })}
              placeholder="Write a clear, short answer"
              disabled={disabled}
            />
          </Field>
        </div>
      )}
    </div>
  );
};

export const FaqSection = () => {
  const { config, patchSection, setSection, disabled } = useWebsiteCustomization();
  const { faq } = config;

  // The first entry switches the section on, so it does not stay silently hidden.
  const updateItems = (items: FaqItem[]) =>
    setSection("faq", { ...faq, items, visible: faq.visible || (faq.items.length === 0 && items.length > 0) });

  return (
    <SectionCard
      icon={<CircleHelp className="text-icon-default" />}
      title="FAQ"
      visible={faq.visible}
      onVisibleChange={value => patchSection("faq", { visible: value })}
      disabled={disabled}
    >
      <Field label="Section Title">
        <Input
          className={INPUT_CLASS}
          value={faq.title}
          onChange={e => patchSection("faq", { title: e.target.value })}
          placeholder="e.g Frequently Asked Questions"
          disabled={disabled}
        />
      </Field>

      <Field label="Section Subtitle" hint="Optional">
        <Input
          className={INPUT_CLASS}
          value={faq.subtitle}
          onChange={e => patchSection("faq", { subtitle: e.target.value })}
          placeholder="e.g Quick answers for parents"
          disabled={disabled}
        />
      </Field>

      <Field
        label={`Questions (${faq.items.length})`}
        hint={
          !disabled ? (
            <AddButton label="Add Question" onClick={() => updateItems([...faq.items, { id: uid("faq"), question: "", answer: "" }])} />
          ) : undefined
        }
      >
        <div className="flex flex-col gap-2">
          {faq.items.length === 0 && <p className="text-text-muted text-sm">None added yet. The section appears on your site once you add one.</p>}
          {faq.items.map(item => (
            <FaqRow
              key={item.id}
              item={item}
              onChange={patch => updateItems(faq.items.map(i => (i.id === item.id ? { ...i, ...patch } : i)))}
              onRemove={() => updateItems(faq.items.filter(i => i.id !== item.id))}
              disabled={disabled}
            />
          ))}
        </div>
      </Field>
    </SectionCard>
  );
};

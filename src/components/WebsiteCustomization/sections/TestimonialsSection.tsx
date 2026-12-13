"use client";

import { useState } from "react";
import { ChevronDownIcon, Quote } from "lucide-react";
import { DeleteBin } from "@digenty/icons";
import { PermissionCheck } from "@/components/ModulePermissionsWrapper/PermissionCheck";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { canManageWebsiteCustomization } from "@/lib/permissions/website-customization";
import { cn } from "@/lib/utils";
import { AddButton, Field, INPUT_CLASS } from "../common";
import { useWebsiteCustomization } from "../context";
import { ImageUploadRow } from "../ImageUpload";
import { SectionCard } from "../SectionCard";
import { uid } from "../defaults";
import { Testimonial } from "../types";

const TestimonialRow = ({
  item,
  onChange,
  onRemove,
  disabled,
}: {
  item: Testimonial;
  onChange: (patch: Partial<Testimonial>) => void;
  onRemove: () => void;
  disabled?: boolean;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-bg-subtle border-border-default rounded-md border">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <span className="text-text-default truncate text-sm font-medium">{item.author || item.quote || "Testimonial"}</span>
        <div className="flex items-center gap-2">
          {!disabled && (
            <PermissionCheck permissionUtility={canManageWebsiteCustomization}>
              <button type="button" onClick={onRemove} aria-label="Remove testimonial" className="cursor-pointer">
                <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />
              </button>
            </PermissionCheck>
          )}
          <button type="button" onClick={() => setOpen(prev => !prev)} aria-label="Toggle testimonial" className="cursor-pointer">
            <ChevronDownIcon className={cn("text-icon-default-muted size-4 transition-transform", open && "rotate-180")} />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-border-default flex flex-col gap-4 border-t px-3 py-4">
          <Field label="Quote">
            <Textarea
              className={cn(INPUT_CLASS, "min-h-24 resize-none px-3 py-2")}
              value={item.quote}
              onChange={e => onChange({ quote: e.target.value })}
              placeholder="What did they say about the school?"
              disabled={disabled}
            />
          </Field>
          <Field label="Name">
            <Input
              className={INPUT_CLASS}
              value={item.author}
              onChange={e => onChange({ author: e.target.value })}
              placeholder="e.g Mrs. Bisi Adeyemi"
              disabled={disabled}
            />
          </Field>
          <Field label="Who they are" hint="Optional">
            <Input
              className={INPUT_CLASS}
              value={item.role}
              onChange={e => onChange({ role: e.target.value })}
              placeholder="e.g Parent of a Primary 4 pupil"
              disabled={disabled}
            />
          </Field>
          <Field label="Photo" hint="Optional">
            <ImageUploadRow
              value={item.photoUrl}
              onChange={url => onChange({ photoUrl: url })}
              hint="Square Photo Recommended"
              type="testimonials"
              disabled={disabled}
            />
          </Field>
        </div>
      )}
    </div>
  );
};

export const TestimonialsSection = () => {
  const { config, patchSection, setSection, disabled } = useWebsiteCustomization();
  const { testimonials } = config;

  // The first entry switches the section on, so it does not stay silently hidden.
  const updateItems = (items: Testimonial[]) =>
    setSection("testimonials", { ...testimonials, items, visible: testimonials.visible || (testimonials.items.length === 0 && items.length > 0) });

  return (
    <SectionCard
      icon={<Quote className="text-icon-default" />}
      title="Testimonials"
      visible={testimonials.visible}
      onVisibleChange={value => patchSection("testimonials", { visible: value })}
      disabled={disabled}
    >
      <Field label="Section Title">
        <Input
          className={INPUT_CLASS}
          value={testimonials.title}
          onChange={e => patchSection("testimonials", { title: e.target.value })}
          placeholder="e.g What Parents Say"
          disabled={disabled}
        />
      </Field>

      <Field label="Section Subtitle" hint="Optional">
        <Input
          className={INPUT_CLASS}
          value={testimonials.subtitle}
          onChange={e => patchSection("testimonials", { subtitle: e.target.value })}
          placeholder="e.g Kind words from our school community"
          disabled={disabled}
        />
      </Field>

      <Field
        label={`Testimonials (${testimonials.items.length})`}
        hint={
          !disabled ? (
            <AddButton
              label="Add Testimonial"
              onClick={() => updateItems([...testimonials.items, { id: uid("quote"), quote: "", author: "", role: "", photoUrl: "" }])}
            />
          ) : undefined
        }
      >
        <div className="flex flex-col gap-2">
          {testimonials.items.length === 0 && (
            <p className="text-text-muted text-sm">None added yet. The section appears on your site once you add one.</p>
          )}
          {testimonials.items.map(item => (
            <TestimonialRow
              key={item.id}
              item={item}
              onChange={patch => updateItems(testimonials.items.map(i => (i.id === item.id ? { ...i, ...patch } : i)))}
              onRemove={() => updateItems(testimonials.items.filter(i => i.id !== item.id))}
              disabled={disabled}
            />
          ))}
        </div>
      </Field>
    </SectionCard>
  );
};

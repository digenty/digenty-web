"use client";

import { useState } from "react";
import { ChevronDownIcon, CalendarDays } from "lucide-react";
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
import { EventItem } from "../types";

const EventRow = ({
  item,
  onChange,
  onRemove,
  disabled,
}: {
  item: EventItem;
  onChange: (patch: Partial<EventItem>) => void;
  onRemove: () => void;
  disabled?: boolean;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-bg-subtle border-border-default rounded-md border">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <span className="text-text-default truncate text-sm font-medium">{item.title || "Event"}</span>
        <div className="flex items-center gap-2">
          {!disabled && (
            <PermissionCheck permissionUtility={canManageWebsiteCustomization}>
              <button type="button" onClick={onRemove} aria-label="Remove event" className="cursor-pointer">
                <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />
              </button>
            </PermissionCheck>
          )}
          <button type="button" onClick={() => setOpen(prev => !prev)} aria-label="Toggle event" className="cursor-pointer">
            <ChevronDownIcon className={cn("text-icon-default-muted size-4 transition-transform", open && "rotate-180")} />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-border-default flex flex-col gap-4 border-t px-3 py-4">
          <Field label="Event Name">
            <Input
              className={INPUT_CLASS}
              value={item.title}
              onChange={e => onChange({ title: e.target.value })}
              placeholder="e.g Inter-House Sports"
              disabled={disabled}
            />
          </Field>
          <Field label="Date" hint="Optional">
            <Input type="date" className={INPUT_CLASS} value={item.date} onChange={e => onChange({ date: e.target.value })} disabled={disabled} />
          </Field>
          <Field label="Time" hint="Optional">
            <Input
              className={INPUT_CLASS}
              value={item.time}
              onChange={e => onChange({ time: e.target.value })}
              placeholder="e.g 10:00 AM"
              disabled={disabled}
            />
          </Field>
          <Field label="Location" hint="Optional">
            <Input
              className={INPUT_CLASS}
              value={item.location}
              onChange={e => onChange({ location: e.target.value })}
              placeholder="e.g School field"
              disabled={disabled}
            />
          </Field>
          <Field label="Details" hint="Optional">
            <Textarea
              className={cn(INPUT_CLASS, "min-h-20 resize-none px-3 py-2")}
              value={item.description}
              onChange={e => onChange({ description: e.target.value })}
              placeholder="A line or two about the event"
              disabled={disabled}
            />
          </Field>
        </div>
      )}
    </div>
  );
};

export const EventsSection = () => {
  const { config, patchSection, setSection, disabled } = useWebsiteCustomization();
  const { events } = config;

  // The first entry switches the section on, so it does not stay silently hidden.
  const updateItems = (items: EventItem[]) =>
    setSection("events", { ...events, items, visible: events.visible || (events.items.length === 0 && items.length > 0) });

  return (
    <SectionCard
      icon={<CalendarDays className="text-icon-default" />}
      title="Events"
      visible={events.visible}
      onVisibleChange={value => patchSection("events", { visible: value })}
      disabled={disabled}
    >
      <Field label="Section Title">
        <Input
          className={INPUT_CLASS}
          value={events.title}
          onChange={e => patchSection("events", { title: e.target.value })}
          placeholder="e.g Upcoming Events"
          disabled={disabled}
        />
      </Field>

      <Field label="Section Subtitle" hint="Optional">
        <Input
          className={INPUT_CLASS}
          value={events.subtitle}
          onChange={e => patchSection("events", { subtitle: e.target.value })}
          placeholder="e.g Mark your calendar"
          disabled={disabled}
        />
      </Field>

      <Field
        label={`Events (${events.items.length})`}
        hint={
          !disabled ? (
            <AddButton
              label="Add Event"
              onClick={() => updateItems([...events.items, { id: uid("event"), title: "", date: "", time: "", location: "", description: "" }])}
            />
          ) : undefined
        }
      >
        <div className="flex flex-col gap-2">
          {events.items.length === 0 && <p className="text-text-muted text-sm">None added yet. The section appears on your site once you add one.</p>}
          {events.items.map(item => (
            <EventRow
              key={item.id}
              item={item}
              onChange={patch => updateItems(events.items.map(i => (i.id === item.id ? { ...i, ...patch } : i)))}
              onRemove={() => updateItems(events.items.filter(i => i.id !== item.id))}
              disabled={disabled}
            />
          ))}
        </div>
      </Field>
    </SectionCard>
  );
};

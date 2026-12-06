"use client";

import { useState } from "react";
import { ChevronDownIcon, Users } from "lucide-react";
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
import { TeamMember } from "../types";

const MemberRow = ({
  member,
  onChange,
  onRemove,
  disabled,
}: {
  member: TeamMember;
  onChange: (patch: Partial<TeamMember>) => void;
  onRemove: () => void;
  disabled?: boolean;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-bg-subtle border-border-default rounded-md border">
      <div className="flex items-center justify-between gap-2 px-3 py-2.5">
        <span className="text-text-default truncate text-sm font-medium">{member.name || "Team Member"}</span>
        <div className="flex items-center gap-2">
          {!disabled && (
            <PermissionCheck permissionUtility={canManageWebsiteCustomization}>
              <button type="button" onClick={onRemove} aria-label="Remove team member" className="cursor-pointer">
                <DeleteBin fill="var(--color-icon-destructive)" className="size-4" />
              </button>
            </PermissionCheck>
          )}
          <button type="button" onClick={() => setOpen(prev => !prev)} aria-label="Toggle team member" className="cursor-pointer">
            <ChevronDownIcon className={cn("text-icon-default-muted size-4 transition-transform", open && "rotate-180")} />
          </button>
        </div>
      </div>

      {open && (
        <div className="border-border-default flex flex-col gap-4 border-t px-3 py-4">
          <Field label="Name">
            <Input
              className={INPUT_CLASS}
              value={member.name}
              onChange={e => onChange({ name: e.target.value })}
              placeholder="e.g Mrs. Adaeze Obi"
              disabled={disabled}
            />
          </Field>
          <Field label="Role">
            <Input
              className={INPUT_CLASS}
              value={member.role}
              onChange={e => onChange({ role: e.target.value })}
              placeholder="e.g Head Teacher"
              disabled={disabled}
            />
          </Field>
          <Field label="Short Bio" hint="Optional">
            <Textarea
              className={cn(INPUT_CLASS, "min-h-20 resize-none px-3 py-2")}
              value={member.bio}
              onChange={e => onChange({ bio: e.target.value })}
              placeholder="A line or two about them"
              disabled={disabled}
            />
          </Field>
          <Field label="Photo" hint="Optional">
            <ImageUploadRow
              value={member.photoUrl}
              onChange={url => onChange({ photoUrl: url })}
              hint="Square Photo Recommended"
              type="team"
              disabled={disabled}
            />
          </Field>
        </div>
      )}
    </div>
  );
};

export const TeamSection = () => {
  const { config, patchSection, setSection, disabled } = useWebsiteCustomization();
  const { team } = config;

  // The first entry switches the section on, so it does not stay silently hidden.
  const updateMembers = (members: TeamMember[]) =>
    setSection("team", { ...team, members, visible: team.visible || (team.members.length === 0 && members.length > 0) });

  return (
    <SectionCard
      icon={<Users className="text-icon-default" />}
      title="Our Team"
      visible={team.visible}
      onVisibleChange={value => patchSection("team", { visible: value })}
      disabled={disabled}
    >
      <Field label="Section Title">
        <Input
          className={INPUT_CLASS}
          value={team.title}
          onChange={e => patchSection("team", { title: e.target.value })}
          placeholder="e.g Meet Our Team"
          disabled={disabled}
        />
      </Field>

      <Field label="Section Subtitle" hint="Optional">
        <Input
          className={INPUT_CLASS}
          value={team.subtitle}
          onChange={e => patchSection("team", { subtitle: e.target.value })}
          placeholder="e.g The people who make our school what it is"
          disabled={disabled}
        />
      </Field>

      <Field
        label={`Team Members (${team.members.length})`}
        hint={
          !disabled ? (
            <AddButton
              label="Add Member"
              onClick={() => updateMembers([...team.members, { id: uid("member"), name: "", role: "", bio: "", photoUrl: "" }])}
            />
          ) : undefined
        }
      >
        <div className="flex flex-col gap-2">
          {team.members.length === 0 && (
            <p className="text-text-muted text-sm">No one added yet. The section stays hidden on your site until you add someone.</p>
          )}
          {team.members.map(member => (
            <MemberRow
              key={member.id}
              member={member}
              onChange={patch => updateMembers(team.members.map(m => (m.id === member.id ? { ...m, ...patch } : m)))}
              onRemove={() => updateMembers(team.members.filter(m => m.id !== member.id))}
              disabled={disabled}
            />
          ))}
        </div>
      </Field>
    </SectionCard>
  );
};

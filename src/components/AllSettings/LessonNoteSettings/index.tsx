"use client";

import { ArrowRightS } from "@digenty/icons";
import { ClipboardCheck, LayoutTemplate } from "lucide-react";
import Link from "next/link";

import { visibleParts } from "@/components/LessonNotes/Format/formatData";
import { CardHeading, IconTile, LessonCard } from "@/components/LessonNotes/shared/LessonCard";
import { PageTrail } from "@/components/PageTrail";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useLessonFormatStore } from "@/store/lessonFormat";
import { SettingsSideNav } from "../SettingsSideNav";

export const LessonNoteSettings = () => {
  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Lesson notes", url: "/staff/settings/lesson-notes" },
  ]);

  const { formats, mainId } = useLessonFormatStore();
  const mainFormat = formats.find(format => format.id === mainId) ?? formats[0];

  const sections = [
    {
      title: "Note format",
      description: "The parts teachers fill in, their names and order, and which classes use a different format.",
      summary: `${mainFormat.name} · ${visibleParts(mainFormat).length} parts`,
      url: "/staff/settings/lesson-notes/format",
      icon: LayoutTemplate,
      tone: "bg-[#C7DCFF]",
    },
    {
      title: "Rules",
      description: "Who checks notes, when they are due and when students see them.",
      url: "/staff/settings/lesson-notes/rules",
      icon: ClipboardCheck,
      tone: "bg-[#A8EBC8]",
    },
  ];

  return (
    <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
      <div className="flex flex-col gap-1">
        <PageTrail items={[{ label: "Settings", href: "/staff/settings" }, { label: "Lesson notes" }]} />
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Lesson notes</h1>
        <p className="text-text-muted max-w-xl text-sm">Make lesson notes work the way your school already does.</p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
        <SettingsSideNav />
        <div className="flex flex-col gap-4">
          {sections.map(section => (
            <Link key={section.url} href={section.url} className="group rounded-2xl">
              <LessonCard className="group-hover:border-border-darker flex-row items-center transition-colors">
                <IconTile className={section.tone}>
                  <section.icon />
                </IconTile>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <CardHeading title={section.title} description={section.description} />
                  {section.summary && (
                    <p className="bg-bg-state-soft text-text-default w-fit max-w-full truncate rounded-lg px-3 py-1.5 text-sm">{section.summary}</p>
                  )}
                </div>
                <ArrowRightS className="size-5 shrink-0 opacity-60" fill="var(--color-icon-default-muted)" />
              </LessonCard>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

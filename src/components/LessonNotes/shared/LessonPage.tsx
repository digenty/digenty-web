"use client";

import { useRouter } from "next/navigation";
import { ReactNode } from "react";

import { PageTrail } from "@/components/PageTrail";
import { PillTabs } from "@/components/PillTabs";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";

type Props = {
  title: string;
  description?: ReactNode;
  /** Trail after "Lesson Notes", e.g. "Review". */
  section?: string;
  actions?: ReactNode;
  /** For the pages under Settings, which lead back there and not to the notes. */
  isSettings?: boolean;
  children: ReactNode;
};

/** The header and spacing every lesson note page shares. */
export const LessonPage = ({ title, description, section, actions, isSettings, children }: Props) => {
  useBreadcrumb([
    ...(isSettings
      ? [
          { label: "Settings", url: "/staff/settings" },
          { label: "Lesson notes", url: "/staff/settings/lesson-notes" },
        ]
      : [{ label: "Lesson Notes", url: "/staff/lesson-notes" }]),
    ...(section ? [{ label: section, url: "" }] : []),
  ]);

  return (
    <div className="flex flex-col gap-5 px-4 pt-4 pb-10 md:px-8 md:pt-6 md:pb-12">
      <header className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          {isSettings ? (
            <PageTrail
              className="mb-1"
              items={[
                { label: "Settings", href: "/staff/settings" },
                { label: "Lesson notes", href: "/staff/settings/lesson-notes" },
                { label: section ?? title },
              ]}
            />
          ) : (
            <p className="text-text-muted text-xs">{section ? `Lesson Notes / ${section}` : "Lesson Notes"}</p>
          )}
          <h1 className="text-text-default text-2xl font-semibold tracking-tight md:text-3xl">{title}</h1>
          {description && <p className="text-text-muted mt-1 max-w-2xl text-sm leading-5">{description}</p>}
        </div>
        {actions && <div className="flex flex-wrap items-center gap-3 lg:shrink-0">{actions}</div>}
      </header>
      {children}
    </div>
  );
};

const TABS = {
  admin: [
    { id: "/staff/lesson-notes", label: "This week" },
    { id: "/staff/lesson-notes/scheme-of-work", label: "Scheme of work" },
  ],
  teacher: [
    { id: "/staff/lesson-notes/my-notes", label: "This week" },
    { id: "/staff/lesson-notes/insights", label: "How students did" },
  ],
  settings: [
    { id: "/staff/settings/lesson-notes/format", label: "Note format" },
    { id: "/staff/settings/lesson-notes/rules", label: "Rules" },
  ],
};

export const SectionTabs = ({ portal, active }: { portal: keyof typeof TABS; active: string }) => {
  const router = useRouter();
  return (
    <PillTabs
      tabs={TABS[portal]}
      activeId={active}
      onChange={id => router.push(id)}
      className="w-fit max-w-full overflow-x-auto"
      tabClassName="flex-none px-3 whitespace-nowrap sm:px-4"
    />
  );
};

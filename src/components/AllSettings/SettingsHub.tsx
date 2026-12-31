"use client";

import { PageTrail } from "@/components/PageTrail";
import { Skeleton } from "@/components/ui/skeleton";
import { useGetBranches } from "@/hooks/queryHooks/useBranch";
import { useGetSchoolDetails } from "@/hooks/queryHooks/useSchool";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { useSettingsNav } from "@/hooks/useSettingsNav";
import { cn } from "@/lib/utils";
import { ArrowRightS } from "@digenty/icons";
import { Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { NAV_META } from "./settingsConstants";

type Attention = { key: string; title: string; text: string; cta: string; href: string; tone: "red" | "amber" };

export const SettingsHub = () => {
  useBreadcrumb([{ label: "Settings", url: "/staff/settings" }]);

  const settingsNav = useSettingsNav();
  const [query, setQuery] = useState("");
  const { data: schoolResponse, isLoading: loadingSchool } = useGetSchoolDetails();
  const { data: branchesResponse } = useGetBranches();

  const school = schoolResponse?.data;
  const branchCount = branchesResponse?.data?.length ?? 0;

  const attention = useMemo<Attention[]>(() => {
    if (!school) return [];
    const items: Attention[] = [];
    if (!school.timezone) {
      items.push({
        key: "tz",
        title: "Time zone isn't set",
        text: "Reminders and attendance times may be sent at the wrong hour.",
        cta: "Set time zone",
        href: "/staff/settings/general",
        tone: "amber",
      });
    }
    if (!school.motto || !school.phoneNumber) {
      const missing = [!school.motto && "a motto", !school.phoneNumber && "a phone number"].filter(Boolean).join(" and ");
      items.push({
        key: "contact",
        title: "School profile is incomplete",
        text: `Add ${missing} so parents see it on report cards and invoices.`,
        cta: "Complete profile",
        href: "/staff/settings/general",
        tone: "amber",
      });
    }
    if (branchesResponse && branchCount === 0) {
      items.push({
        key: "branch",
        title: "No branches yet",
        text: "Add at least one branch so classes and students have a home.",
        cta: "Add branch",
        href: "/staff/settings/general",
        tone: "red",
      });
    }
    return items;
  }, [school, branchesResponse, branchCount]);

  const checklist = useMemo(
    () => [
      { label: "School name & logo", done: !!school?.name && !!school?.logo },
      { label: "Country & currency", done: !!school?.country && !!school?.currency },
      { label: "Branches", done: branchCount > 0 },
      { label: "Motto & phone number", done: !!school?.motto && !!school?.phoneNumber },
      { label: "Time zone", done: !!school?.timezone },
    ],
    [school, branchCount],
  );
  const doneCount = checklist.filter(c => c.done).length;
  const percent = Math.round((doneCount / checklist.length) * 100);

  const q = query.trim().toLowerCase();
  const items = settingsNav.filter(item => {
    if (!q) return true;
    const meta = NAV_META[item.url];
    return item.label.toLowerCase().includes(q) || meta?.description.toLowerCase().includes(q);
  });

  return (
    <div className="flex flex-col gap-5 px-4 py-5 md:gap-6 md:px-8 md:py-8">
      <div className="flex flex-col gap-1">
        <PageTrail items={[{ label: "Settings" }]} />
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Settings</h1>
        <p className="text-text-muted max-w-xl text-sm">
          Set up how {school?.name ?? "your school"} runs. You can change anything later — nothing here deletes your records.
        </p>
      </div>

      <label className="border-border-default bg-bg-default shadow-light flex h-12 items-center gap-3 rounded-2xl border px-4">
        <Search className="text-icon-default-muted size-4 shrink-0" />
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="What do you want to change? Try “term dates”, “grades” or “add a teacher”"
          className="text-text-default placeholder:text-text-muted min-w-0 flex-1 bg-transparent text-sm outline-none"
        />
      </label>

      {!q && (
        <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
          <section className="border-border-default bg-bg-default shadow-light flex flex-col gap-4 rounded-2xl border p-4 md:p-5">
            <div>
              <h2 className="text-lg font-semibold">
                {loadingSchool
                  ? "Checking your setup…"
                  : attention.length
                    ? `${attention.length} thing${attention.length > 1 ? "s" : ""} need your attention`
                    : "You're all set"}
              </h2>
              <p className="text-text-muted text-sm">
                {attention.length ? "Fix these so report cards, invoices and the school calendar come out right." : "Nothing needs fixing right now."}
              </p>
            </div>

            {loadingSchool && <Skeleton className="h-20 w-full rounded-xl" />}

            {attention.map(item => (
              <div
                key={item.key}
                className={cn(
                  "flex flex-col gap-3 rounded-xl p-4 sm:flex-row sm:items-center sm:justify-between",
                  item.tone === "red" ? "bg-[#FFF1F1]" : "bg-[#FFF8E6]",
                )}
              >
                <div className="flex min-w-0 gap-3">
                  <span className={cn("mt-1.5 size-2.5 shrink-0 rounded-full", item.tone === "red" ? "bg-[#C0261D]" : "bg-[#C2570C]")} />
                  <div className="min-w-0">
                    <p className="font-semibold text-[#1c1b29]">{item.title}</p>
                    <p className="text-sm text-[#4a4960]">{item.text}</p>
                  </div>
                </div>
                <Link
                  href={item.href}
                  className={cn(
                    "inline-flex h-9 shrink-0 items-center justify-center self-start rounded-xl border bg-white px-3 text-sm font-medium whitespace-nowrap sm:self-auto",
                    item.tone === "red" ? "border-[#F6CFCB] text-[#C0261D]" : "border-[#F3DFB5] text-[#B4500A]",
                  )}
                >
                  {item.cta} →
                </Link>
              </div>
            ))}
          </section>

          <section className="flex flex-col gap-4 rounded-2xl bg-[#D6C2FF] p-5 text-[#1c1b29]">
            <h2 className="text-lg font-semibold">Your setup</h2>
            <p className="text-5xl font-semibold tracking-tight text-[#2b1a63]">
              {percent}%<span className="ml-2 text-sm font-medium">done</span>
            </p>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/60">
              <div className="h-full rounded-full bg-[#6C47C9]" style={{ width: `${percent}%` }} />
            </div>
            <ul className="flex flex-col gap-1.5 text-sm">
              {checklist.map(c => (
                <li key={c.label} className={cn("flex items-center gap-2", !c.done && "text-[#4a3d7a]")}>
                  <span aria-hidden className={cn("w-4 text-center", c.done ? "font-bold text-[#1B7A4B]" : "")}>
                    {c.done ? "✓" : "○"}
                  </span>
                  {c.label}
                </li>
              ))}
            </ul>
          </section>
        </div>
      )}

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">{q ? `Results for “${query.trim()}”` : "All settings"}</h2>
        {items.length === 0 ? (
          <p className="text-text-muted text-sm">No settings match that. Try a different word.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {items.map(item => {
              const meta = NAV_META[item.url];
              const isLast = item.url === settingsNav[settingsNav.length - 1].url && !q;
              const summary =
                item.url === "/staff/settings/general" && school
                  ? [school.name, branchCount ? `${branchCount} branch${branchCount > 1 ? "es" : ""}` : null, school.country]
                      .filter(Boolean)
                      .join(" · ")
                  : null;
              return (
                <Link
                  key={item.url}
                  href={item.url}
                  className={cn(
                    "border-border-default bg-bg-default shadow-light hover:border-border-darker group flex flex-col gap-3 rounded-2xl border p-4 transition-colors md:p-5",
                    isLast && !q && items.length % 2 === 1 && "sm:col-span-2",
                    isLast && !q && items.length % 2 === 1 && items.length % 3 !== 1 && "xl:col-span-1",
                    isLast && !q && items.length % 3 === 1 && "xl:col-span-3",
                  )}
                >
                  <div className="flex items-start justify-between">
                    <span className={cn("flex size-11 items-center justify-center rounded-xl [&_svg]:size-5", meta?.tone ?? "bg-[#C7DCFF]")}>
                      <item.icon fill="#1c1b29" />
                    </span>
                    <ArrowRightS
                      className="size-5 opacity-60 transition-transform group-hover:translate-x-0.5"
                      fill="var(--color-icon-default-muted)"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-base font-semibold">{item.label}</p>
                    <p className="text-text-muted text-sm">{meta?.description}</p>
                  </div>
                  {summary && <p className="bg-bg-state-soft text-text-default truncate rounded-lg px-3 py-2 text-sm">{summary}</p>}
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

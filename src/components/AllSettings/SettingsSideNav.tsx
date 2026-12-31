"use client";

import { useSettingsNav } from "@/hooks/useSettingsNav";
import { cn } from "@/lib/utils";
import { Home2 } from "@digenty/icons";
import Link from "next/link";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { NAV_META, isNavActive } from "./settingsConstants";

/** Left menu of every settings section, shown beside a settings page on large screens. */
const SideNavInner = () => {
  const pathname = usePathname();
  const settingsNav = useSettingsNav();
  const view = useSearchParams().get("view");

  return (
    <nav
      aria-label="Settings sections"
      className="border-border-default bg-bg-default shadow-light sticky top-4 hidden flex-col gap-1 rounded-2xl border p-2 lg:flex"
    >
      <Link href="/staff/settings" className="hover:bg-bg-state-soft flex items-center gap-3 rounded-xl p-3 transition-colors">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#E9ECF5] [&_svg]:size-4">
          <Home2 fill="#1c1b29" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-semibold">Overview</span>
          <span className="text-text-muted block text-xs">What needs your attention</span>
        </span>
      </Link>
      {settingsNav.map(item => {
        const active = isNavActive(item.url, pathname, view);
        return (
          <Link
            key={item.url}
            href={item.url}
            aria-current={active ? "page" : undefined}
            className={cn("flex items-center gap-3 rounded-xl p-3 transition-colors", active ? "bg-[#EAF1FF]" : "hover:bg-bg-state-soft")}
          >
            <span className={cn("flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-4", NAV_META[item.url]?.tone)}>
              <item.icon fill="#1c1b29" />
            </span>
            <span className="min-w-0">
              {/* The active background stays light in dark mode, so its text has to stay dark. */}
              <span className={cn("block text-sm font-semibold", active && "text-[#1c1b29]")}>{item.label}</span>
              <span className={cn("block text-xs", active ? "text-[#5b5a6b]" : "text-text-muted")}>{NAV_META[item.url]?.description}</span>
            </span>
          </Link>
        );
      })}
    </nav>
  );
};

export const SettingsSideNav = () => (
  <Suspense fallback={null}>
    <SideNavInner />
  </Suspense>
);

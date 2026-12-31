"use client";

import { useSettingsNav } from "@/hooks/useSettingsNav";
import { useSidebarStore } from "@/store";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const SettingsHeader = () => {
  const pathname = usePathname();
  const settingsNav = useSettingsNav();
  const { isSidebarOpen } = useSidebarStore();

  return (
    <nav
      className="border-border-default hidden h-14 overflow-hidden border-b md:flex"
      style={{
        width: "100vw",
        maxWidth: isSidebarOpen ? "calc(100vw - 276px)" : "calc(100vw - 72px)",
      }}
    >
      <div className="hide-scrollbar flex w-full flex-nowrap items-center justify-start gap-2 overflow-x-auto px-8 py-3">
        {settingsNav.map(item => {
          const isActive = pathname === item.url || pathname.startsWith(item.url + "/staff/");

          return (
            <Link
              key={item.url}
              href={item.url}
              className={`hover:bg-bg-state-soft-hover text-text-muted flex h-8 w-fit flex-shrink-0 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium whitespace-nowrap transition-all ${
                isActive ? "bg-bg-state-soft text-text-default" : "bg-transparent"
              }`}
            >
              {item.icon && <item.icon className="h-4 w-4" fill="var(--color-icon-default-muted)" />}
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

"use client";

import { SettingsMobileNav } from "../SettingsMobileView";
import { SettingsHeader } from "./SettingsBigScreenNavbar/SettingsHeader";
import Link from "next/link";
import { usePathname } from "next/navigation";

// Pages that carry their own left section menu, so the top tab bar is hidden for them.
const SIDE_NAV_PAGES = [
  "/staff/settings/general",
  "/staff/settings/academic",
  "/staff/settings/attendance",
  "/staff/settings/lesson-notes",
  "/staff/settings/result",
  "/staff/settings/invoice",
];

export default function SettingsBigScreenLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();
  const isRoot = pathname === "/staff/settings" || pathname === "/staff/settings/";

  if (isRoot) return <section className="w-full max-w-full">{children}</section>;

  return (
    <>
      <div className="hidden w-full max-w-full overflow-hidden lg:block">
        {!SIDE_NAV_PAGES.some(p => pathname.startsWith(p)) &&
          pathname.replace(/\/$/, "") !== "/staff/settings/permissions" &&
          !pathname.startsWith("/staff/settings/subscription") &&
          !/^\/staff\/settings\/permissions\/((add|edit)-role|add-staff|upload-staff|edit-staff|subject-teachers|staff)(\/|$)/.test(pathname) && (
            <SettingsHeader />
          )}

        <section>{children}</section>
      </div>

      <div className="block lg:hidden">
        {isRoot ? (
          <div className="p-4">
            <SettingsMobileNav />
          </div>
        ) : (
          <div className="">
            <div className="mb-4 hidden">
              <Link href="/staff/settings" className="text-text-default inline-flex items-center gap-2 text-sm">
                <span aria-hidden className="text-lg">
                  ←
                </span>
                <span>Back</span>
              </Link>
            </div>

            <section>{children}</section>
          </div>
        )}
      </div>
    </>
  );
}

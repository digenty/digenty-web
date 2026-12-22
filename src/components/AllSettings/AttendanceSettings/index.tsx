"use client";

import { PageTrail } from "@/components/PageTrail";
import { useBreadcrumb } from "@/hooks/useBreadcrumb";
import { SettingsSideNav } from "../SettingsSideNav";
import { DailyRegister } from "./DailyRegister";

export const AttendanceSettings = () => {
  useBreadcrumb([
    { label: "Settings", url: "/staff/settings" },
    { label: "Attendance", url: "/staff/settings/attendance" },
  ]);

  return (
    <div className="flex flex-col gap-5 px-4 py-5 md:px-8 md:py-8">
      <div className="flex flex-col gap-1">
        <PageTrail items={[{ label: "Settings", href: "/staff/settings" }, { label: "Attendance" }]} />
        <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">Attendance</h1>
        <p className="text-text-muted max-w-xl text-sm">How often teachers take the register for each level.</p>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-[256px_minmax(0,1fr)]">
        <SettingsSideNav />
        <DailyRegister />
      </div>
    </div>
  );
};

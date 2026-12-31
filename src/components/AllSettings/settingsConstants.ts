import { canSetUpLessonNotes } from "@/lib/permissions/lesson-notes";
import { Award, BookOpen, Calendar, CalendarCheck, BankCard, FileList3, GraduationCap, Group, School } from "@digenty/icons";

type SettingsNavItem = {
  label: string;
  url: string;
  icon: typeof School;
  /** Hides the section from people who may not open it. */
  canView?: (permissions: string[] | undefined) => boolean;
};

export const SETTINGS_NAV: SettingsNavItem[] = [
  { label: "School profile", url: "/staff/settings/general", icon: School },
  { label: "School year & terms", url: "/staff/settings/academic", icon: Calendar },
  { label: "Attendance", url: "/staff/settings/attendance", icon: CalendarCheck },
  { label: "Classes & subjects", url: "/staff/settings/academic?view=structure", icon: GraduationCap },
  { label: "Lesson notes", url: "/staff/settings/lesson-notes", icon: BookOpen, canView: canSetUpLessonNotes },
  { label: "Report cards", url: "/staff/settings/result", icon: Award },
  { label: "ID & invoice numbers", url: "/staff/settings/invoice", icon: FileList3 },
  { label: "Staff & access", url: "/staff/settings/permissions", icon: Group },
  { label: "Plan & billing", url: "/staff/settings/subscription", icon: BankCard },
  // { label: "Stock", url: "/staff/settings/stock", icon: Box3 },
  // { label: "KYC", url: "/staff/settings/kyc", icon: IdCard },
  // { label: "Security", url: "/staff/settings/security", icon: Shield },
];

/** True when `current` (pathname + ?view=) is the page a nav `url` points at. */
export const isNavActive = (url: string, pathname: string, view: string | null) => {
  const [path, query] = url.split("?");
  const wantedView = query ? new URLSearchParams(query).get("view") : null;
  if (pathname !== path && !pathname.startsWith(path + "/")) return false;
  if (path === "/staff/settings/academic") return (wantedView ?? null) === (view ?? null);
  return true;
};

// Fixed pastel fills so the dark icon stays readable in light and dark mode alike.
export const NAV_META: Record<string, { description: string; tone: string }> = {
  "/staff/settings/general": { description: "Name, logo, contacts, branches", tone: "bg-[#C7DCFF]" },
  "/staff/settings/academic": { description: "Term dates, score entry, registers", tone: "bg-[#FFD166]" },
  "/staff/settings/attendance": { description: "How often registers are taken", tone: "bg-[#A8EBC8]" },
  "/staff/settings/academic?view=structure": { description: "Levels, classes, arms, subjects", tone: "bg-[#D6C2FF]" },
  "/staff/settings/lesson-notes": { description: "Note format, who checks, due dates", tone: "bg-[#FFD166]" },
  "/staff/settings/result": { description: "Scores, grades, skills, promotion", tone: "bg-[#FFB8E8]" },
  "/staff/settings/invoice": { description: "Admission numbers, invoices, reminders", tone: "bg-[#A8EBC8]" },
  "/staff/settings/permissions": { description: "Invite staff, what each role can do", tone: "bg-[#F6A5AC]" },
  "/staff/settings/subscription": { description: "Your plan, student places, payments", tone: "bg-[#C7DCFF]" },
};

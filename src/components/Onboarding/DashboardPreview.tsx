"use client";

import {
  AlertFill,
  BankCard,
  Bill,
  BookOpen,
  Calendar,
  CalendarCheck,
  CashFill,
  DoorOpen,
  FileList3,
  Global,
  GraduationCap,
  Group,
  Home2,
  IndeterminateCircleFill,
  ListCheck3,
  Macbook,
  Megaphone,
  School,
  Store3,
  User,
  UserFill,
  Wallet,
} from "@digenty/icons";
import { Check, ChevronDown, ChevronRight, RefreshCw, Shield, UserRoundCheck, UserRoundPlus, Users } from "lucide-react";
import Image from "next/image";
import { ComponentType, ReactNode, RefObject, useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface DashboardPreviewProps {
  firstName?: string;
  branchNames: string[];
}

// The mockup is laid out like the real dashboard on a desktop screen, then scaled down to fit its container.
const SCREEN_W = 1280;
const SCREEN_H = 780;
const BEZEL = 14;

type Icon = ComponentType<{ fill?: string; className?: string }>;
type NavGroup = { title: string; items: { title: string; icon: Icon }[] };

const NAV: NavGroup[] = [
  {
    title: "",
    items: [
      { title: "Dashboard", icon: Home2 },
      { title: "Student & Parent Record", icon: Group },
      { title: "Classes & Subjects", icon: GraduationCap },
      { title: "CBT", icon: ListCheck3 },
      { title: "Attendance", icon: CalendarCheck },
      { title: "Daily Diary", icon: BookOpen },
      { title: "Admission Management", icon: DoorOpen },
    ],
  },
  {
    title: "Finance",
    items: [
      { title: "Invoices", icon: FileList3 },
      { title: "Fees", icon: Bill },
      { title: "Expenses", icon: BankCard },
      { title: "Stock", icon: Store3 },
      { title: "Fee Collection", icon: Wallet },
    ],
  },
  {
    title: "Communication & Portal",
    items: [
      { title: "Communications", icon: Megaphone },
      { title: "Domain", icon: Global },
      { title: "Website Customization", icon: Macbook },
    ],
  },
];

const STATS = [
  {
    title: "Fees collected",
    value: "₦4,820,000",
    icon: <CashFill fill="var(--color-icon-default)" className="size-3.5" />,
    tile: "bg-bg-basic-teal-subtle border-bg-basic-teal-accent",
  },
  {
    title: "Outstanding fees",
    value: "₦1,235,000",
    icon: <AlertFill fill="var(--color-icon-default)" className="size-3.5" />,
    tile: "bg-bg-basic-yellow-subtle border-bg-basic-yellow-accent",
  },
  {
    title: "Students",
    value: "1,248",
    icon: <UserFill fill="var(--color-icon-default)" className="size-3.5" />,
    tile: "bg-bg-basic-sky-subtle border-bg-basic-sky-accent",
  },
  {
    title: "Expenses",
    value: "₦642,500",
    icon: <IndeterminateCircleFill fill="var(--color-icon-default)" className="size-3.5" />,
    tile: "bg-bg-basic-pink-subtle border-bg-basic-pink-accent",
  },
];

const iconProps = { color: "var(--color-icon-default-muted)", className: "size-4.5" };
const ACTIONS = [
  { label: "Add Student", icon: <UserFill fill="var(--color-icon-default-muted)" className="size-4.5" /> },
  { label: "Add Parent", icon: <Users {...iconProps} /> },
  { label: "Add Roles", icon: <Shield {...iconProps} /> },
  { label: "Add Staff", icon: <UserRoundPlus {...iconProps} /> },
  { label: "View Attendance", icon: <UserRoundCheck {...iconProps} /> },
];

// paid share per bar, the rest is outstanding
const BARS = [92, 84, 76, 88, 64, 71, 58];
const BAR_LABELS = ["Creche", "Nursery", "Primary 1", "Primary 2", "Primary 3", "JSS 1", "JSS 2"];

const ALERTS = [
  {
    title: "Outstanding payments",
    message: "42 students in Primary 3 have unpaid fees this term.",
    badge: "bg-bg-basic-yellow-subtle",
    color: "var(--color-bg-basic-yellow-strong)",
    action: "Send Reminder",
  },
  {
    title: "Payments completed",
    message: "All JSS 1 students have paid in full.",
    badge: "bg-bg-basic-green-subtle",
    color: "var(--color-bg-basic-green-strong)",
  },
];

const CAPTIONS = ["Click “Add Student” from your quick actions", "Fill in the student’s details", "Save, and the student is on your records"];
const CLASS_OPTIONS = ["JSS 1", "JSS 2", "JSS 3"];

const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

/** Sidebar + top bar shared by every screen of the demo. */
const Chrome = ({ activeNav, crumb, children }: { activeNav: string; crumb: string; children: ReactNode }) => (
  <div className="bg-bg-default text-text-default flex size-full">
    <div className="border-border-default bg-bg-sidebar-subtle flex w-69 shrink-0 flex-col border-r">
      <div className="min-h-0 flex-1 space-y-8 overflow-hidden p-4">
        <Image src="/icons/Logomark.svg" width={65} height={27} alt="" />
        <div className="space-y-6">
          {NAV.map(group => (
            <div key={group.title || "main"}>
              {group.title && <p className="text-text-subtle text-xs leading-4 font-medium">{group.title}</p>}
              {group.items.map(item => (
                <div
                  key={item.title}
                  className={cn("flex items-center gap-[11px] px-2 py-2", item.title === activeNav && "bg-bg-state-soft rounded-md")}
                >
                  <item.icon fill="var(--color-icon-default-subtle)" />
                  <p className="text-text-subtle text-sm leading-5 font-medium">{item.title}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="shrink-0 space-y-2 p-4">
        <div className="border-border-default bg-bg-default space-y-2 rounded-lg border p-3">
          <div className="text-text-default text-xs font-medium">Setup guide</div>
          <div className="bg-bg-muted h-1 w-full rounded-full">
            <div className="bg-bg-state-primary h-full w-1/5 rounded-full" />
          </div>
        </div>
        <div className="flex items-center gap-[11px] px-2 py-2">
          <User fill="var(--color-icon-default-subtle)" />
          <p className="text-text-subtle text-sm leading-5 font-medium">Profile</p>
        </div>
      </div>
    </div>

    <div className="flex min-w-0 flex-1 flex-col">
      <header className="border-border-default flex h-16 w-full shrink-0 items-center justify-between border-b px-8">
        <span className="text-text-subtle text-sm font-medium">{crumb}</span>
        <div className="flex items-center gap-4">
          <RefreshCw className="text-icon-default-subtle size-5" />
          <div className="border-border-darker bg-bg-input-soft size-8 rounded-full border" />
        </div>
      </header>
      <div className="min-h-0 flex-1 overflow-hidden">{children}</div>
    </div>
  </div>
);

const Field = ({
  label,
  value,
  placeholder,
  focused,
  select,
  fieldRef,
  children,
}: {
  label: string;
  value?: string;
  placeholder: string;
  focused?: boolean;
  select?: boolean;
  fieldRef?: RefObject<HTMLDivElement | null>;
  children?: ReactNode;
}) => (
  <div className="relative flex flex-col gap-2">
    <span className="text-text-default text-sm font-medium">
      {label}
      <small className="text-text-destructive ml-0.5 text-xs">*</small>
    </span>
    <div
      ref={fieldRef}
      className={cn(
        "bg-bg-input-soft flex h-10 items-center justify-between rounded-md px-3 text-sm transition-shadow duration-200",
        focused && "ring-bg-state-primary bg-white ring-2",
      )}
    >
      <span className={cn(value ? "text-text-default" : "text-text-muted")}>
        {value || placeholder}
        {focused && !select && <span className="bg-text-default ml-px inline-block h-4 w-px animate-pulse align-middle" />}
      </span>
      {select && <ChevronDown className="text-text-muted size-4" />}
    </div>
    {children}
  </div>
);

const Cursor = () => (
  <svg width="40" height="40" viewBox="0 0 24 24" fill="none" className="drop-shadow-md">
    <path d="M5 3l14 8-6.2 1.6L9.6 19 5 3z" fill="#fff" stroke="#111" strokeWidth="1.5" strokeLinejoin="round" />
  </svg>
);

type Point = { x: number; y: number };
type Targets = Record<"add" | "first" | "last" | "cls" | "opt" | "save", Point>;

export const DashboardPreview = ({ firstName, branchNames }: DashboardPreviewProps) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);

  // Demo state
  const [scene, setScene] = useState<"dash" | "form">("dash");
  const [cam, setCam] = useState({ x: SCREEN_W / 2, y: SCREEN_H / 2, z: 1 });
  const [cursor, setCursor] = useState<Point>({ x: 980, y: 470 });
  const [clicks, setClicks] = useState(0);
  const [pressed, setPressed] = useState(false);
  const [focus, setFocus] = useState<"first" | "last" | "cls" | null>(null);
  const [typed, setTyped] = useState({ first: "", last: "", cls: "" });
  const [clsOpen, setClsOpen] = useState(false);
  const [toast, setToast] = useState(false);
  const [caption, setCaption] = useState(0);
  const [ready, setReady] = useState(false);

  const cameraRef = useRef<HTMLDivElement>(null);
  const addRef = useRef<HTMLDivElement>(null);
  const firstRef = useRef<HTMLDivElement>(null);
  const lastRef = useRef<HTMLDivElement>(null);
  const clsRef = useRef<HTMLDivElement>(null);
  const optRef = useRef<HTMLDivElement>(null);
  const saveRef = useRef<HTMLDivElement>(null);
  const targets = useRef<Targets | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const fit = () => setScale(Math.min(el.clientWidth / (SCREEN_W + BEZEL * 2), 1));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Measure where everything sits inside the (untransformed) camera layer, so the cursor can aim at real elements.
  useLayoutEffect(() => {
    const camera = cameraRef.current;
    if (!camera) return;
    const centre = (el: HTMLElement | null): Point => {
      if (!el) return { x: 0, y: 0 };
      let x = 0;
      let y = 0;
      let node: HTMLElement | null = el;
      while (node && node !== camera) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      return { x: x + el.offsetWidth / 2, y: y + el.offsetHeight / 2 };
    };
    targets.current = {
      add: centre(addRef.current),
      first: centre(firstRef.current),
      last: centre(lastRef.current),
      cls: centre(clsRef.current),
      opt: centre(optRef.current),
      save: centre(saveRef.current),
    };
    setReady(true);
  }, []);

  // The looping demo.
  useEffect(() => {
    if (!ready || !targets.current) return;
    const t = targets.current;
    const wide = window.matchMedia("(min-width: 1024px)").matches;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!wide || reduceMotion) return;

    let alive = true;
    const wait = async (ms: number) => {
      await new Promise(res => setTimeout(res, ms));
      if (!alive) throw new Error("stopped");
    };
    const look = (p: Point, z: number) => setCam({ x: p.x, y: p.y, z });
    const click = async () => {
      setPressed(true);
      setClicks(c => c + 1);
      await wait(180);
      setPressed(false);
    };
    const type = async (key: "first" | "last", text: string) => {
      for (let i = 1; i <= text.length; i++) {
        setTyped(s => ({ ...s, [key]: text.slice(0, i) }));
        await wait(95);
      }
    };

    const run = async () => {
      // reset
      setScene("dash");
      setTyped({ first: "", last: "", cls: "" });
      setFocus(null);
      setClsOpen(false);
      setToast(false);
      setCaption(0);
      look({ x: SCREEN_W / 2, y: SCREEN_H / 2 }, 1);
      setCursor({ x: 980, y: 470 });
      await wait(1400);

      // 1. quick action
      look(t.add, 1.9);
      setCursor(t.add);
      await wait(1500);
      await click();
      await wait(450);

      // 2. the form
      setScene("form");
      setCaption(1);
      look({ x: SCREEN_W / 2 + 120, y: 330 }, 1.35);
      await wait(1100);

      setCursor(t.first);
      look(t.first, 1.7);
      await wait(1000);
      await click();
      setFocus("first");
      await wait(250);
      await type("first", "Amara");
      await wait(350);

      setCursor(t.last);
      look(t.last, 1.7);
      await wait(900);
      await click();
      setFocus("last");
      await wait(250);
      await type("last", "Okafor");
      await wait(350);

      setCursor(t.cls);
      look(t.cls, 1.6);
      await wait(900);
      await click();
      setFocus("cls");
      setClsOpen(true);
      await wait(600);
      setCursor(t.opt);
      await wait(800);
      await click();
      setTyped(s => ({ ...s, cls: CLASS_OPTIONS[0] }));
      setClsOpen(false);
      setFocus(null);
      await wait(600);

      // 3. save
      setCaption(2);
      setCursor(t.save);
      look(t.save, 1.6);
      await wait(1100);
      await click();
      setToast(true);
      await wait(2800);

      // back to the start
      look({ x: SCREEN_W / 2, y: SCREEN_H / 2 }, 1);
      await wait(600);
    };

    (async () => {
      try {
        while (alive) await run();
      } catch {
        /* stopped */
      }
    })();

    return () => {
      alive = false;
    };
  }, [ready]);

  const first = firstName?.trim().split(" ")[0];
  const branches = branchNames.map(b => b.trim()).filter(Boolean);
  const branchLabel = branches.length === 1 ? branches[0] : "All Branches";
  const totalW = SCREEN_W + BEZEL * 2;
  const totalH = SCREEN_H + BEZEL * 2;

  // Keep the camera inside the screen so the edges never show.
  const tx = Math.min(0, Math.max(SCREEN_W - SCREEN_W * cam.z, SCREEN_W / 2 - cam.x * cam.z));
  const ty = Math.min(0, Math.max(SCREEN_H - SCREEN_H * cam.z, SCREEN_H / 2 - cam.y * cam.z));

  return (
    <div ref={wrapRef} className="w-full max-w-4xl" aria-hidden>
      <div style={{ height: (totalH + 22) * scale }}>
        <div style={{ width: totalW, transform: `scale(${scale})`, transformOrigin: "top left" }}>
          {/* Laptop */}
          <div className="bg-neutral-900 shadow-2xl" style={{ padding: BEZEL, borderRadius: 28 }}>
            <div className="relative overflow-hidden rounded-lg bg-white" style={{ width: SCREEN_W, height: SCREEN_H }}>
              <div
                ref={cameraRef}
                className="absolute inset-0"
                style={{
                  transform: `translate(${tx}px, ${ty}px) scale(${cam.z})`,
                  transformOrigin: "0 0",
                  transition: "transform 1100ms cubic-bezier(0.65, 0, 0.35, 1)",
                }}
              >
                {/* Scene 1: dashboard */}
                <div className={cn("absolute inset-0 transition-opacity duration-500", scene === "dash" ? "opacity-100" : "opacity-0")}>
                  <Chrome activeNav="Dashboard" crumb="Dashboard">
                    <div className="space-y-8 px-8 py-6">
                      <div className="flex w-full items-center justify-between gap-4">
                        <div className="space-y-1">
                          <h2 className="text-text-default text-2xl font-semibold tracking-tight">
                            {getGreeting()}
                            {first ? `, ${first}` : ""}
                          </h2>
                          <p className="text-text-muted text-sm">Here&apos;s what&apos;s happening at your school.</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="border-border-darker flex h-8 items-center gap-2 rounded-md border px-3">
                            <Calendar fill="var(--color-icon-black-muted )" className="size-4" />
                            <span className="text-text-default text-sm font-semibold capitalize">2025/2026 first</span>
                          </div>
                          <div className="border-border-darker flex h-8 items-center gap-2 rounded-md border px-3">
                            <School fill="var(--color-icon-default-subtle)" className="size-3.5" />
                            <span className="text-text-default text-sm font-semibold">{branchLabel}</span>
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-4 gap-4">
                        {STATS.map(s => (
                          <div key={s.title} className="border-border-default bg-bg-default shadow-light flex flex-col gap-5 rounded-xl border p-5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-text-muted truncate text-xs font-medium tracking-wide uppercase">{s.title}</span>
                              <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-lg border", s.tile)}>{s.icon}</div>
                            </div>
                            <h3 className="text-text-default truncate text-3xl font-semibold tracking-tight">{s.value}</h3>
                          </div>
                        ))}
                      </div>

                      <section className="space-y-3">
                        <h2 className="text-text-default text-lg font-semibold">Quick actions</h2>
                        <div className="grid grid-cols-5 gap-3">
                          {ACTIONS.map((a, i) => (
                            <div
                              key={a.label}
                              ref={i === 0 ? addRef : undefined}
                              className={cn(
                                "border-border-default bg-bg-default shadow-light flex h-14 items-center gap-3 rounded-xl border px-3 transition-all duration-200",
                                i === 0 && pressed && "bg-bg-state-soft scale-95",
                              )}
                            >
                              <span className="bg-bg-state-soft flex size-8 shrink-0 items-center justify-center rounded-lg">{a.icon}</span>
                              <span className="text-text-default min-w-0 flex-1 truncate text-sm font-medium">{a.label}</span>
                              <ChevronRight className="text-text-muted size-4 shrink-0 opacity-0" />
                            </div>
                          ))}
                        </div>
                      </section>

                      <div className="flex items-stretch gap-4">
                        <div className="border-border-default bg-bg-default shadow-light w-[65%] rounded-xl border p-5">
                          <div className="flex items-center justify-between">
                            <span className="border-border-darker text-text-default rounded-md border px-3 py-1 text-sm font-semibold">
                              2025/2026 first term
                            </span>
                            <div className="text-text-muted flex items-center gap-4 text-xs">
                              <span className="flex items-center gap-1.5">
                                <span className="bg-bg-state-primary size-2 rounded-full" /> Paid
                              </span>
                              <span className="flex items-center gap-1.5">
                                <span className="bg-bg-basic-yellow-strong size-2 rounded-full" /> Outstanding
                              </span>
                            </div>
                          </div>
                          <div className="mt-5 flex h-44 items-end gap-5">
                            {BARS.map((paid, i) => (
                              <div key={i} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                                <div className="flex w-full flex-1 flex-col justify-end overflow-hidden rounded-t">
                                  <div className="bg-bg-basic-yellow-strong/70" style={{ height: `${100 - paid}%` }} />
                                  <div className="bg-bg-state-primary" style={{ height: `${paid}%` }} />
                                </div>
                                <span className="text-text-muted text-[11px]">{BAR_LABELS[i]}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <div className="border-border-default bg-bg-default shadow-light w-[35%] space-y-4 rounded-xl border p-5">
                          <h3 className="text-text-default text-xs font-semibold">Alerts</h3>
                          <ul className="flex flex-col gap-3">
                            {ALERTS.map(a => (
                              <li key={a.title} className="border-border-default flex items-start gap-3 rounded-md border px-3 py-4">
                                <div className={`flex size-7 shrink-0 items-center justify-center rounded-full p-1 ${a.badge}`}>
                                  <Bill fill={a.color} className="size-4" />
                                </div>
                                <div className="flex flex-col gap-1.5">
                                  <p className="text-text-default text-sm font-medium">{a.title}</p>
                                  <p className="text-text-subtle text-sm">{a.message}</p>
                                  {a.action && (
                                    <span className="bg-bg-state-soft text-text-subtle w-fit rounded-md px-1.5 py-1 text-xs">{a.action}</span>
                                  )}
                                </div>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  </Chrome>
                </div>

                {/* Scene 2: add student */}
                <div className={cn("absolute inset-0 transition-opacity duration-500", scene === "form" ? "opacity-100" : "opacity-0")}>
                  <Chrome activeNav="Student & Parent Record" crumb="Student & Parent Record  /  Add Student">
                    <div className="space-y-6 px-8 py-6">
                      <h1 className="text-text-default text-2xl font-semibold tracking-tight">Add Student</h1>

                      <div className="border-border-default bg-bg-default shadow-light space-y-5 rounded-xl border p-6">
                        <h2 className="text-text-default text-lg font-semibold">Personal Information</h2>
                        <div className="grid grid-cols-2 gap-5">
                          <Field label="First Name" placeholder="e.g Amara" value={typed.first} focused={focus === "first"} fieldRef={firstRef} />
                          <Field label="Last Name" placeholder="e.g Okafor" value={typed.last} focused={focus === "last"} fieldRef={lastRef} />
                        </div>
                      </div>

                      <div className="border-border-default bg-bg-default shadow-light space-y-5 rounded-xl border p-6">
                        <h2 className="text-text-default text-lg font-semibold">Academic Information</h2>
                        <div className="grid grid-cols-2 gap-5">
                          <Field label="Branch" placeholder="Select branch" value={branches.length === 1 ? branches[0] : "Main Branch"} />
                          <Field label="Class" placeholder="Select class" value={typed.cls} focused={focus === "cls"} select fieldRef={clsRef}>
                            <div
                              className={cn(
                                "border-border-default bg-bg-card absolute top-full left-0 z-10 mt-1 w-full space-y-0.5 rounded-md border p-1 shadow-lg transition-opacity duration-200",
                                clsOpen ? "opacity-100" : "opacity-0",
                              )}
                            >
                              {CLASS_OPTIONS.map((o, i) => (
                                <div
                                  key={o}
                                  ref={i === 0 ? optRef : undefined}
                                  className={cn("text-text-default rounded px-2 py-1.5 text-sm", i === 0 && "bg-bg-state-soft")}
                                >
                                  {o}
                                </div>
                              ))}
                            </div>
                          </Field>
                        </div>
                      </div>

                      <div className="flex justify-end">
                        <div
                          ref={saveRef}
                          className={cn(
                            "bg-bg-state-primary text-text-white-default rounded-md px-5 py-2.5 text-sm font-medium transition-transform duration-150",
                            pressed && scene === "form" && "scale-95",
                          )}
                        >
                          Add Student
                        </div>
                      </div>
                    </div>
                  </Chrome>

                  {/* success toast */}
                  <div
                    className={cn(
                      "border-border-default bg-bg-card absolute right-8 bottom-8 flex items-center gap-3 rounded-lg border px-4 py-3 shadow-xl transition-all duration-500",
                      toast ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0",
                    )}
                  >
                    <span className="bg-bg-basic-green-subtle flex size-6 items-center justify-center rounded-full">
                      <Check className="size-3.5 text-green-600" />
                    </span>
                    <div>
                      <p className="text-text-default text-sm font-medium">Student added successfully</p>
                      <p className="text-text-muted text-xs">Amara Okafor is now on your records.</p>
                    </div>
                  </div>
                </div>

                {/* Cursor */}
                <div
                  className="pointer-events-none absolute top-0 left-0 z-50"
                  style={{
                    transform: `translate(${cursor.x - 8}px, ${cursor.y - 6}px)`,
                    transition: "transform 1000ms cubic-bezier(0.65, 0, 0.35, 1)",
                  }}
                >
                  {clicks > 0 && (
                    <span
                      key={clicks}
                      className="bg-bg-state-primary/40 absolute top-1 left-2 size-8 -translate-x-1/2 -translate-y-1/2 animate-[ping_650ms_cubic-bezier(0,0,0.2,1)_1] rounded-full"
                    />
                  )}
                  <Cursor />
                </div>
              </div>
            </div>
          </div>
          {/* Laptop base */}
          <div
            className="mx-auto h-5 rounded-b-3xl bg-gradient-to-b from-neutral-300 to-neutral-400"
            style={{ width: totalW * 1.08, marginLeft: -totalW * 0.04 }}
          />
        </div>
      </div>

      {/* What the demo is showing */}
      <div className="mt-6 flex flex-col items-center gap-3">
        <p key={caption} className="text-text-default animate-in fade-in-0 slide-in-from-bottom-1 text-sm font-medium duration-500">
          {CAPTIONS[caption]}
        </p>
        <div className="flex gap-1.5">
          {CAPTIONS.map((_, i) => (
            <span
              key={i}
              className={cn("h-1 rounded-full transition-all duration-500", i === caption ? "bg-bg-state-primary w-6" : "bg-border-darker w-1.5")}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

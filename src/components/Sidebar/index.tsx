"use client";
import {
  BankCard,
  Bill,
  BookOpen,
  CalendarCheck,
  ColorFilter,
  DoorOpen,
  FileList3,
  Global,
  GraduationCap,
  Group,
  Home2,
  LeadIcon,
  Line,
  LineChart,
  ListCheck3,
  Logout,
  Macbook,
  Megaphone,
  Notification2,
  Settings4,
  Store3,
  User,
  Wallet,
} from "@digenty/icons";
import { logout as logoutSession } from "@/lib/session-client";
import { unregisterPush } from "@/lib/push";
import { Sheet, SheetContent, SheetHeader, SheetOverlay, SheetTitle } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useLoggedInUser } from "@/hooks/useLoggedInUser";
import { canViewStudentParentRecords } from "@/lib/permissions/students-and-parents";
import { cn } from "@/lib/utils";
import { useSidebarStore } from "@/store";
import { JWTPayload } from "@/types";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { Tooltip } from "../Tooltip";
import { Button } from "../ui/button";
import { NavigationType } from "./types";
import { canViewClassesAndSubjects } from "@/lib/permissions/classes-and-subjects";
import { canViewAttendance } from "@/lib/permissions/attendance";
import { canViewDailyDiary } from "@/lib/permissions/daily-diary";
import { canViewFinanceReport } from "@/lib/permissions/finance-report";
import { canViewFeeCollection } from "@/lib/permissions/fee-collection";
import { canViewExpenses } from "@/lib/permissions/expenses";
import { canViewFees } from "@/lib/permissions/fees";
import { canViewInvoices } from "@/lib/permissions/invoices";
import { canViewStock } from "@/lib/permissions/stock";
import { canViewSettings } from "@/lib/permissions/settings";
import { canViewCommunication } from "@/lib/permissions/communication";
import { canViewAnnouncement } from "@/lib/permissions/announcement";
import { canViewWebsiteCustomization } from "@/lib/permissions/website-customization";
import { canViewDomain } from "@/lib/permissions/domain";
import { useQueryClient } from "@tanstack/react-query";
import { SetupGuideProgress } from "./SetupGuideProgress";
import { canViewCBT } from "@/lib/permissions/cbt";
import { getSessionToken } from "@/app/actions/auth";
import { canViewAdmissionManagement } from "@/lib/permissions/admission-management";
import { canViewDashboard } from "@/lib/permissions/dashboard";
import { useGetCurrentSubscription } from "@/hooks/queryHooks/useSubscription";
import { toast } from "@/components/Toast";
import { isSubscriptionError } from "@/lib/apiError";

export const Sidebar = () => {
  const user: Partial<JWTPayload> = useLoggedInUser();

  const navigation = [
    {
      title: "",
      menu: [
        ...(canViewDashboard(user?.permissions)
          ? [
              {
                title: "Dashboard",
                url: "/",
                icon: Home2,
              },
            ]
          : []),

        ...(canViewStudentParentRecords(user?.permissions)
          ? [
              {
                title: "Student & Parent Record",
                url: "student-and-parent-record",
                icon: Group,
              },
            ]
          : []),

        ...(canViewClassesAndSubjects(user?.permissions)
          ? [
              {
                title: "Classes & Subjects",
                url: "classes-and-subjects",
                icon: GraduationCap,
              },
            ]
          : []),

        ...(canViewCBT(user?.permissions)
          ? [
              {
                title: "CBT",
                url: "cbt",
                icon: ListCheck3,
              },
            ]
          : []),

        ...(canViewAttendance(user?.permissions)
          ? [
              {
                title: "Attendance",
                url: "attendance",
                icon: CalendarCheck,
              },
            ]
          : []),

        ...(canViewDailyDiary(user?.permissions)
          ? [
              {
                title: "Daily Diary",
                url: "daily-diary",
                icon: BookOpen,
              },
            ]
          : []),

        ...(canViewAdmissionManagement(user?.permissions)
          ? [
              {
                title: "Admission Management",
                url: "admission-management",
                icon: DoorOpen,
              },
            ]
          : []),
      ],
    },

    ...(canViewFeeCollection(user?.permissions) ||
    // canViewFinanceReport(user?.permissions) ||
    canViewExpenses(user?.permissions) ||
    canViewFees(user?.permissions) ||
    canViewInvoices(user?.permissions) ||
    canViewStock(user?.permissions)
      ? [
          {
            title: "Finance",
            menu: [
              ...(canViewInvoices(user?.permissions)
                ? [
                    {
                      title: "Invoices",
                      url: "invoices",
                      icon: FileList3,
                    },
                  ]
                : []),

              ...(canViewFees(user?.permissions)
                ? [
                    {
                      title: "Fees",
                      url: "fees",
                      icon: Bill,
                    },
                  ]
                : []),

              ...(canViewExpenses(user?.permissions)
                ? [
                    {
                      title: "Expenses",
                      url: "expense",
                      icon: BankCard,
                    },
                  ]
                : []),

              ...(canViewStock(user?.permissions)
                ? [
                    {
                      title: "Stock",
                      url: "stock",
                      icon: Store3,
                    },
                  ]
                : []),

              ...(canViewFeeCollection(user?.permissions)
                ? [
                    {
                      title: "Fee Collection",
                      url: "fee-collection",
                      icon: Wallet,
                    },
                  ]
                : []),

              // ...(canViewFinanceReport(user?.permissions)
              //   ? [
              //       {
              //         title: "Finance Report",
              //         url: "finance-report",
              //         icon: LineChart,
              //       },
              //     ]
              //   : []),
            ],
          },
        ]
      : []),

    ...(canViewCommunication(user?.permissions) ||
    canViewAnnouncement(user?.permissions) ||
    canViewWebsiteCustomization(user?.permissions) ||
    canViewDomain(user?.permissions)
      ? [
          {
            title: "Communication & Portal",
            menu: [
              ...(canViewCommunication(user?.permissions)
                ? [
                    {
                      title: "Communications",
                      url: "communications",
                      icon: Megaphone,
                    },
                  ]
                : []),

              ...(canViewAnnouncement(user?.permissions)
                ? [
                    {
                      title: "Announcements",
                      url: "announcements",
                      icon: Notification2,
                    },
                  ]
                : []),

              ...(canViewDomain(user?.permissions)
                ? [
                    {
                      title: "Domain",
                      url: "domain",
                      icon: Global,
                    },
                  ]
                : []),

              ...(canViewWebsiteCustomization(user?.permissions)
                ? [
                    {
                      title: "Website Customization",
                      url: "website-customization",
                      icon: ColorFilter,
                    },
                  ]
                : []),
            ],
          },
        ]
      : []),

    // ...(canViewSettings(user?.permissions)
    //   ? [
    //       {
    //         title: "",
    //         menu: [
    //           {
    //             title: "Settings",
    //             url: "settings",
    //             icon: Settings4,
    //           },
    //         ],
    //       },
    //     ]
    //   : []),
  ].filter(nav => nav.menu.length > 0);

  const pathname = usePathname();
  const router = useRouter();
  const isMobile = useIsMobile();
  const [showLogo, setShowLogo] = useState(true);
  const { setIsSidebarOpen, isSidebarOpen, activeNav, setActiveNav } = useSidebarStore();
  const queryClient = useQueryClient();
  const { data: currentSubscription, isError: isSubscriptionLookupError, error: subscriptionLookupError } = useGetCurrentSubscription();
  const planName = currentSubscription?.data?.planName?.toLowerCase() ?? "";
  const isCbtAllowedPlan = planName.includes("advanced") || planName.includes("standard");
  // Staff without subscription access get a failed/empty lookup even when the school is subscribed, so an
  // unknown plan must not be treated as "no CBT". Only block on a known plan, or when the API says there is no subscription.
  const hasNoSubscription =
    isSubscriptionLookupError &&
    ((subscriptionLookupError as { status?: number } | null)?.status === 404 || isSubscriptionError(subscriptionLookupError));
  const isCbtBlocked = planName ? !isCbtAllowedPlan : hasNoSubscription;

  useEffect(() => {
    const segments = pathname.split("/");
    if (segments[2] === "settings" && segments[3] === "profile") {
      setActiveNav("profile");
    } else {
      setActiveNav(segments[2]);
    }
  }, [pathname, setActiveNav]);

  useEffect(() => {
    document.documentElement.style.setProperty("--sidebar-w", isSidebarOpen ? "17.25rem" : "4rem");
  }, [isSidebarOpen]);

  const logout = async () => {
    await unregisterPush();
    queryClient.clear();
    logoutSession();
  };

  const handleCBTClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (isCbtBlocked) {
      toast({ title: "Your current subscription plan does not include CBT", type: "error" });
      return;
    }
    // Open the tab synchronously (within the click gesture) so mobile browsers don't block it as a popup;
    // fill in the real URL once the token is fetched.
    const cbtWindow = window.open("", "_blank");
    const { token } = await getSessionToken();
    const baseUrl = process.env.NEXT_PUBLIC_CBT_URL?.replace(/\/$/, "");
    const cbtUrl = `${baseUrl}/auth-entry?token=${encodeURIComponent(token)}`; // &returnTo="/subjects"
    if (cbtWindow) {
      cbtWindow.location.href = cbtUrl;
    } else {
      window.location.href = cbtUrl;
    }
  };

  return (
    <aside className="h-screen">
      <div className={cn("border-border-default bg-bg-sidebar-subtle hidden h-screen w-69 flex-col border-r md:flex", !isSidebarOpen && "w-16")}>
        <div className="hide-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto p-4 md:space-y-8">
          <div className={cn("flex", isSidebarOpen ? "justify-between" : "justify-center")}>
            {isSidebarOpen && (
              <div className="flex items-center gap-2">
                <Image src="/icons/Logomark.svg" width={65} height={27} alt="Axis logo" className="text-icon-default-subtle" />
              </div>
            )}

            {isSidebarOpen ? (
              <Button variant="ghost" onClick={() => setIsSidebarOpen(false)} className="p-0">
                <LeadIcon fill="var(--color-icon-default-subtle)" className="size-5" />
              </Button>
            ) : (
              <Tooltip
                description="Expand"
                Trigger={
                  <Button
                    variant="ghost"
                    onClick={() => setIsSidebarOpen(true)}
                    onMouseEnter={() => setShowLogo(false)}
                    onMouseLeave={() => setShowLogo(true)}
                    className="p-0"
                  >
                    {showLogo ? (
                      <Image src="/icons/Logomark.svg" width={49} height={20} alt="Axis logo" />
                    ) : (
                      <LeadIcon fill="var(--color-icon-default-subtle)" className="size-5 rotate-180" />
                    )}
                  </Button>
                }
              />
            )}
          </div>

          <div className="space-y-5 md:space-y-6">
            {navigation.map((nav: NavigationType) => {
              return (
                <div key={nav.menu[0].title}>
                  {!isSidebarOpen && nav.title ? ( // Exclude divider and title for  groups without title
                    <Line fill="var(--color-icon-default-subtle)" />
                  ) : (
                    <p className="text-text-subtle text-xs leading-4 font-medium">{nav.title}</p>
                  )}

                  {nav.menu.map(menu => {
                    const isActive = activeNav === menu.url || (!activeNav && menu.title === "Dashboard");
                    return (
                      <Tooltip
                        key={menu.title}
                        description={menu.title}
                        Trigger={
                          <nav
                            className={cn(
                              "flex cursor-pointer items-center gap-[11px] px-2 py-2",
                              !isSidebarOpen && "justify-center px-0",
                              isActive && "bg-bg-state-soft rounded-md",
                            )}
                            onClick={menu.url === "cbt" ? handleCBTClick : () => router.push(`/staff/${menu.url}`)}
                          >
                            <menu.icon fill="var(--color-icon-default-subtle)" />
                            {isSidebarOpen && <p className="text-text-subtle text-sm leading-5 font-medium">{menu.title}</p>}
                          </nav>
                        }
                      />
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        <div className="shrink-0 p-4">
          {user?.isMain && <SetupGuideProgress isCollapsed={!isSidebarOpen} />}

          <div>
            <Tooltip
              description="Profile"
              Trigger={
                <nav
                  className={cn(
                    "flex cursor-pointer items-center gap-[11px] px-2 py-2",
                    !isSidebarOpen && "justify-center px-0",
                    activeNav === "profile" && "bg-bg-state-soft rounded-md",
                  )}
                  onClick={() => router.push(`/staff/profile`)}
                >
                  <User fill="var(--color-icon-default-subtle)" />
                  {isSidebarOpen && <p className="text-text-subtle text-sm leading-5 font-medium">Profile</p>}
                </nav>
              }
            />

            {canViewSettings(user?.permissions) && (
              <Tooltip
                description="Settings"
                Trigger={
                  <nav
                    className={cn(
                      "flex cursor-pointer items-center gap-[11px] py-2 pr-2 pl-1",
                      !isSidebarOpen && "justify-center px-0",
                      activeNav === "settings" && "bg-bg-state-soft rounded-md",
                    )}
                    onClick={() => router.push(`/staff/settings`)}
                  >
                    <Settings4 fill="var(--color-icon-default-subtle)" />
                    {isSidebarOpen && <p className="text-text-subtle text-sm leading-5 font-medium">Settings</p>}
                  </nav>
                }
              />
            )}

            <nav onClick={logout} className={cn("flex cursor-pointer items-center gap-[11px] py-2", !isSidebarOpen && "justify-center")}>
              <Logout fill="var(--color-icon-default-subtle)" />
              {isSidebarOpen && <p className="text-text-subtle text-sm leading-5 font-medium">Sign out</p>}
            </nav>
          </div>
        </div>
      </div>

      {/* Mobile */}

      {isMobile && (
        <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
          <SheetOverlay className="block md:hidden" />
          <SheetContent
            side="left"
            className="2xs:w-81 border-border-default bg-bg-sidebar-subtle text-text-subtle flex h-dvh w-69 flex-col p-0 text-left md:hidden"
          >
            <VisuallyHidden>
              <SheetHeader className="space-y-3 px-4">
                <SheetTitle>Sidebar</SheetTitle>
              </SheetHeader>
            </VisuallyHidden>

            <div className="hide-scrollbar min-h-0 flex-1 space-y-4 overflow-y-auto p-4">
              <div className="flex justify-between">
                <div className="flex items-center gap-2">
                  <Image src="/icons/Logomark.svg" width={65} height={27} alt="Axis logo" />
                </div>

                {/* <Button variant="ghost" onClick={() => setIsSidebarOpen(false)} className="p-0">
                <CloseLarge fill="var(--color-icon-default-subtle)" />
              </Button> */}
              </div>
              <div className="space-y-5 md:space-y-6">
                {navigation.map((nav: NavigationType) => {
                  return (
                    <div key={nav.menu[0].title}>
                      <p className="text-xs leading-4 font-medium">{nav.title}</p>

                      {nav.menu.map(menu => {
                        const isActive = activeNav === menu.url || (!activeNav && menu.title === "Dashboard");

                        return (
                          <nav
                            key={menu.title}
                            className={cn(
                              "flex cursor-pointer gap-2.75 p-2",
                              !isSidebarOpen && "justify-center px-0",
                              isActive && "bg-bg-state-soft rounded-md",
                            )}
                            onClick={
                              menu.url === "cbt"
                                ? e => {
                                    handleCBTClick(e);
                                    setIsSidebarOpen(false);
                                  }
                                : () => {
                                    router.push(`/staff/${menu.url}`);
                                    setIsSidebarOpen(false);
                                  }
                            }
                          >
                            <menu.icon fill="var(--color-icon-default-subtle)" />
                            <p className="text-sm leading-5 font-medium">{menu.title}</p>
                          </nav>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="shrink-0 p-4">
              {user?.isMain && <SetupGuideProgress />}

              <div className="space-y-2">
                <nav
                  className={cn(
                    "flex cursor-pointer gap-2.75 p-2",
                    !isSidebarOpen && "justify-center px-0",
                    activeNav === "profile" && "bg-bg-state-soft rounded-md",
                  )}
                  onClick={() => {
                    router.push("/staff/profile");
                    setIsSidebarOpen(false);
                  }}
                >
                  <User fill="var(--color-icon-default-subtle)" />
                  <p className="text-sm leading-5 font-medium">Profile</p>
                </nav>

                {canViewSettings(user?.permissions) && (
                  <nav
                    className={cn(
                      "flex cursor-pointer gap-2.75 p-2",
                      !isSidebarOpen && "justify-center px-0",
                      activeNav === "settings" && "bg-bg-state-soft rounded-md",
                    )}
                    onClick={() => {
                      router.push("/staff/settings");
                      setIsSidebarOpen(false);
                    }}
                  >
                    <Settings4 fill="var(--color-icon-default-subtle)" />
                    <p className="text-sm leading-5 font-medium">Settings</p>
                  </nav>
                )}

                <nav onClick={logout} className={cn("flex cursor-pointer gap-2.75 py-2 pr-2")}>
                  <Logout fill="var(--color-icon-default-subtle)" />
                  <p className="text-sm leading-5 font-medium">Sign out</p>
                </nav>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      )}
    </aside>
  );
};

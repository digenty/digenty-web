"use client";

import { Bill, Calendar, CheckboxCircleFill, Key, Mail, Notification2 } from "@digenty/icons";
import { NotificationType } from "@/api/notification";
import {
  mergeNotificationPages,
  useGetNotificationsInfinite,
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
} from "@/hooks/queryHooks/useNotification";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatDistanceToNowStrict } from "date-fns";
import { MobileDrawer } from "../MobileDrawer";
import { Button } from "../ui/button";
import { Skeleton } from "../ui/skeleton";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

const TYPE_CONFIG: Record<NotificationType, { icon: React.ElementType; bg: string; fill: string }> = {
  APPROVAL: {
    icon: Notification2,
    bg: "bg-bg-badge-orange",
    fill: "var(--color-bg-basic-orange-strong)",
  },
  EDIT_REQUEST: {
    icon: Key,
    bg: "bg-bg-badge-lime",
    fill: "var(--color-bg-basic-lime-strong)",
  },
  RESULT_APPROVED: {
    icon: CheckboxCircleFill,
    bg: "bg-bg-badge-green",
    fill: "var(--color-bg-basic-green-strong)",
  },
  RESULT_RETURNED: {
    icon: CheckboxCircleFill,
    bg: "bg-bg-badge-red",
    fill: "var(--color-bg-basic-red-strong)",
  },
  REMINDER: {
    icon: Calendar,
    bg: "bg-bg-badge-blue",
    fill: "var(--color-bg-basic-blue-strong)",
  },
  SYSTEM: {
    icon: Notification2,
    bg: "bg-bg-state-soft",
    fill: "var(--color-icon-default-subtle)",
  },
  DIRECT_MESSAGE: {
    icon: Notification2,
    bg: "bg-bg-badge-blue",
    fill: "var(--color-bg-basic-blue-strong)",
  },
  // A free in-app announcement from the school; its body can be long, so a click expands it in place.
  ANNOUNCEMENT: {
    icon: Mail,
    bg: "bg-bg-badge-blue",
    fill: "var(--color-bg-basic-blue-strong)",
  },
  DAILY_DIARY: {
    icon: Calendar,
    bg: "bg-bg-badge-blue",
    fill: "var(--color-bg-basic-blue-strong)",
  },
  FEE_INVOICE: {
    icon: Bill,
    bg: "bg-bg-badge-orange",
    fill: "var(--color-bg-basic-orange-strong)",
  },
  PAYMENT_RECEIVED: {
    icon: Bill,
    bg: "bg-bg-badge-green",
    fill: "var(--color-bg-basic-green-strong)",
  },
  RESULT_PUBLISHED: {
    icon: CheckboxCircleFill,
    bg: "bg-bg-badge-green",
    fill: "var(--color-bg-basic-green-strong)",
  },
  MIDTERM_RESULT_PUBLISHED: {
    icon: CheckboxCircleFill,
    bg: "bg-bg-badge-green",
    fill: "var(--color-bg-basic-green-strong)",
  },
  PAYMENT_REJECTED: {
    icon: Bill,
    bg: "bg-bg-badge-red",
    fill: "var(--color-bg-basic-red-strong)",
  },
  // A parent paid or sent a receipt: the admin has something to review.
  PAYMENT_REVIEW: {
    icon: Bill,
    bg: "bg-bg-badge-orange",
    fill: "var(--color-bg-basic-orange-strong)",
  },
};

const invoiceLink = (notification: PanelNotification) => (notification.invoiceId ? `/staff/invoices/${notification.invoiceId}` : "/staff/invoices");

/** Where a notification leads when clicked. Types not listed here only get marked as read. */
const NOTIFICATION_LINKS: Partial<Record<NotificationType, (notification: PanelNotification) => string>> = {
  // `payment` makes the pending payments page highlight and scroll to that row.
  PAYMENT_REVIEW: notification => `/staff/invoices?tab=Pending%20Payments${notification.paymentId ? `&payment=${notification.paymentId}` : ""}`,
  // Invoice and payment notices open the invoice they refer to, or the invoices list when none is attached.
  FEE_INVOICE: notification => invoiceLink(notification),
  PAYMENT_RECEIVED: notification => invoiceLink(notification),
  PAYMENT_REJECTED: notification => invoiceLink(notification),
};

export type PanelNotification = {
  id: number;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  paymentId?: number | null;
  invoiceId?: number | null;
};

const relativeTime = (iso: string) => {
  try {
    return formatDistanceToNowStrict(new Date(iso), { addSuffix: true });
  } catch {
    return "";
  }
};

const NotificationItem = ({
  notification,
  onMarkRead,
  onNavigate,
}: {
  notification: PanelNotification;
  onMarkRead: (id: number) => void;
  onNavigate?: () => void;
}) => {
  const config = TYPE_CONFIG[notification.type as NotificationType] ?? TYPE_CONFIG.SYSTEM;
  const { icon: Icon, bg, fill } = config;
  const router = useRouter();
  const link = NOTIFICATION_LINKS[notification.type as NotificationType]?.(notification);
  const isAnnouncement = notification.type === "ANNOUNCEMENT";
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      role="button"
      onClick={() => {
        if (!notification.read) onMarkRead(notification.id);
        if (isAnnouncement) setExpanded(open => !open);
        if (link) {
          router.push(link);
          onNavigate?.();
        }
      }}
      className={cn(
        "hover:bg-bg-state-ghost-hover flex cursor-pointer items-start gap-3 px-4 py-3 transition-colors",
        !notification.read && "bg-bg-state-soft",
      )}
    >
      <div className={cn("mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full", bg)}>
        <Icon className="size-4" fill={fill} />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-1.5">
            {!notification.read && <span className="size-1.5 shrink-0 rounded-full bg-blue-500" />}
            <p className={cn("text-sm leading-tight", notification.read ? "text-text-subtle" : "text-text-default font-medium")}>
              {notification.title?.trim() ||
                notification.type
                  .toLowerCase()
                  .split("_")
                  .map(word => word.charAt(0).toUpperCase() + word.slice(1))
                  .join(" ")}
            </p>
          </div>
          <span className="text-text-hint mt-0.5 shrink-0 text-xs">{relativeTime(notification.createdAt)}</span>
        </div>
        <p
          className={cn(
            "text-text-muted mt-1 text-xs leading-relaxed",
            isAnnouncement ? "whitespace-pre-line" : "",
            !(isAnnouncement && expanded) && "line-clamp-2",
          )}
        >
          {notification.message}
        </p>
      </div>
    </div>
  );
};

const NotificationSkeleton = () => (
  <div className="flex items-start gap-3 px-4 py-3">
    <Skeleton className="bg-bg-input-soft mt-0.5 size-8 shrink-0 rounded-full" />
    <div className="flex-1 space-y-2">
      <Skeleton className="bg-bg-input-soft h-3.5 w-3/4" />
      <Skeleton className="bg-bg-input-soft h-3 w-full" />
      <Skeleton className="bg-bg-input-soft h-3 w-1/2" />
    </div>
  </div>
);

// Bell icon plus red unread badge, shared by the staff and parent headers. Put it inside a `relative overflow-visible` button.
export const NotificationBellIcon = ({ unreadCount }: { unreadCount: number }) => (
  <>
    <Notification2 fill={unreadCount > 0 ? "var(--color-icon-default)" : "var(--color-icon-default-subtle)"} className="size-6" />
    {unreadCount > 0 && (
      <span className="absolute -top-1.5 -right-2 flex">
        {/* Soft pulse behind the badge so new notifications catch the eye. */}
        <span className="bg-bg-basic-red-accent absolute inset-0 animate-ping rounded-full opacity-60" />
        <span className="bg-bg-basic-red-accent text-text-white-default ring-bg-default text-2xs relative flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 leading-none font-semibold tabular-nums ring-2">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      </span>
    )}
  </>
);

export const NotificationContent = ({
  unreadCount,
  notifications,
  isLoading,
  isError,
  onMarkAllRead,
  onMarkRead,
  onNavigate,
  isMarkingAll,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
}: {
  unreadCount: number;
  notifications: PanelNotification[];
  isLoading: boolean;
  isError: boolean;
  onMarkAllRead: () => void;
  onMarkRead: (id: number) => void;
  onNavigate?: () => void;
  isMarkingAll: boolean;
  /** More notifications exist on the server than are loaded; scrolling to the end (or the button) loads the next page. */
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
}) => (
  <div className="flex flex-col">
    <div className="border-border-default flex items-center justify-between border-b px-4 py-3">
      <div className="flex items-center gap-2">
        <p className="text-text-default text-sm font-semibold">Notifications</p>
        {unreadCount > 0 && (
          <span className="bg-bg-basic-red-accent text-text-white-default flex h-5 min-w-5 items-center justify-center rounded-full px-1 text-xs font-semibold">
            {unreadCount}
          </span>
        )}
      </div>
      {unreadCount > 0 && (
        <button
          onClick={onMarkAllRead}
          disabled={isMarkingAll}
          className="text-text-subtle hover:text-text-default disabled:text-text-hint text-xs font-medium transition-colors disabled:cursor-not-allowed"
        >
          {isMarkingAll ? "Marking…" : "Mark all as read"}
        </button>
      )}
    </div>

    <div
      className="hide-scrollbar max-h-[420px] overflow-y-auto"
      onScroll={e => {
        const el = e.currentTarget;
        if (hasMore && !isLoadingMore && onLoadMore && el.scrollHeight - el.scrollTop - el.clientHeight < 80) onLoadMore();
      }}
    >
      {isLoading ? (
        <div className="divide-border-default divide-y">
          {Array.from({ length: 4 }).map((_, i) => (
            <NotificationSkeleton key={i} />
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center gap-2 py-12">
          <p className="text-text-subtle text-sm">Could not load notifications</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 py-12">
          <div className="bg-bg-state-soft flex size-10 items-center justify-center rounded-full">
            <Notification2 fill="var(--color-icon-default-muted)" className="size-5" />
          </div>
          <p className="text-text-subtle text-sm">No notifications yet</p>
        </div>
      ) : (
        <div className="divide-border-default divide-y">
          {notifications.map(n => (
            <NotificationItem key={n.id} notification={n} onMarkRead={onMarkRead} onNavigate={onNavigate} />
          ))}
          {isLoadingMore && <NotificationSkeleton />}
          {hasMore && !isLoadingMore && onLoadMore && (
            <button
              onClick={onLoadMore}
              className="text-text-subtle hover:text-text-default hover:bg-bg-state-ghost-hover w-full py-3 text-center text-xs font-medium transition-colors"
            >
              Load more
            </button>
          )}
        </div>
      )}
    </div>
  </div>
);

export const NotificationPanel = () => {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const { data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = useGetNotificationsInfinite({ pageSize: 20 });
  const { mutate: markRead } = useMarkNotificationRead();
  const { mutate: markAllRead, isPending: isMarkingAll } = useMarkAllNotificationsRead();

  const { notifications, unreadCount } = mergeNotificationPages(data?.pages ?? []);

  const triggerButton = (
    <Button
      variant="ghost"
      className="relative overflow-visible p-0!"
      onClick={() => isMobile && setOpen(true)}
      aria-label={unreadCount > 0 ? `Notifications, ${unreadCount} unread` : "Notifications"}
    >
      <NotificationBellIcon unreadCount={unreadCount} />
    </Button>
  );

  const contentProps = {
    unreadCount,
    notifications,
    isLoading,
    isError,
    onMarkRead: (id: number) => markRead(id),
    onNavigate: () => setOpen(false),
    onMarkAllRead: () => markAllRead(),
    isMarkingAll,
    hasMore: !!hasNextPage,
    isLoadingMore: isFetchingNextPage,
    onLoadMore: () => fetchNextPage(),
  };

  if (isMobile) {
    return (
      <>
        {triggerButton}
        <MobileDrawer open={open} setIsOpen={setOpen} title="Notifications">
          <NotificationContent {...contentProps} />
        </MobileDrawer>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="bg-bg-card border-border-default w-96 overflow-hidden rounded-xl p-0 shadow-lg">
        <NotificationContent {...contentProps} />
      </PopoverContent>
    </Popover>
  );
};

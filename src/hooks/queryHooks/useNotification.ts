import {
  getNotifications,
  GetNotificationsParams,
  GetNotificationsResponse,
  markAllNotificationsRead,
  markNotificationRead,
  notifyBranchHead,
  Notification,
  NotificationApiError,
  NotifyBranchHeadPayload,
} from "@/api/notification";
import { notificationKeys } from "@/queries/notification";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export const useGetNotifications = (params?: GetNotificationsParams) => {
  return useQuery<GetNotificationsResponse, NotificationApiError>({
    queryKey: notificationKeys.list(params),
    queryFn: () => getNotifications(params),
    retry: false,
  });
};

export type NotificationGroup = { notifications?: Notification[]; unreadCount?: number; total?: number; page?: number };

// The backend has returned this keyed by branch ID, but accept a flat `{ notifications }`,
// a `{ data: ... }` wrapper or a bare array too, so a shape change doesn't blank the panel.
export const toNotificationGroups = (data: unknown): [string, NotificationGroup][] => {
  let raw = data;
  // Unwrap `{ success, data: { data: { notifications } } }` envelopes, however deep.
  while (raw && typeof raw === "object" && !Array.isArray(raw) && !("notifications" in raw) && "data" in raw) {
    raw = (raw as { data: unknown }).data;
  }
  if (Array.isArray(raw)) return [["all", { notifications: raw as Notification[] }]];
  if (!raw || typeof raw !== "object") return [];
  if (Array.isArray((raw as NotificationGroup).notifications)) return [["all", raw as NotificationGroup]];
  return (Object.entries(raw) as [string, NotificationGroup][]).filter(([, g]) => g && typeof g === "object");
};

// Each group (a branch, or the single parent-portal list) is paged on its own (`page`, `pageSize`, `total`). Ask for the
// page after the one the server last reported, whatever its numbering starts at, and stop once every group has handed
// over its whole `total`. Shared by the staff and parent notification panels.
export const nextNotificationPage = (lastPage: unknown, allPages: unknown[], lastPageParam: number | undefined): number | undefined => {
  const loaded = new Map<string, number>();
  const totals = new Map<string, number>();
  for (const page of allPages) {
    for (const [key, group] of toNotificationGroups(page)) {
      loaded.set(key, (loaded.get(key) ?? 0) + (group.notifications?.length ?? 0));
      if (typeof group.total === "number") totals.set(key, group.total);
    }
  }
  const lastGroups = toNotificationGroups(lastPage);
  const gotAny = lastGroups.some(([, g]) => (g.notifications?.length ?? 0) > 0);
  const hasMore = [...totals].some(([key, total]) => (loaded.get(key) ?? 0) < total);
  if (!gotAny || !hasMore) return undefined;
  const reported = lastGroups.map(([, g]) => g.page).filter((p): p is number => typeof p === "number");
  if (reported.length > 0) return Math.max(...reported) + 1;
  return (lastPageParam ?? 1) + 1;
};

// Every loaded page merged into one newest-first list (a notification can repeat if new ones arrived between pages),
// plus the server's unread total, read off the first page so it isn't limited to what's loaded.
export const mergeNotificationPages = (pages: unknown[]): { notifications: Notification[]; unreadCount: number } => {
  const byId = new Map<number, Notification>();
  for (const page of pages) {
    for (const [, group] of toNotificationGroups(page)) {
      for (const n of Array.isArray(group.notifications) ? group.notifications : []) byId.set(n.id, n);
    }
  }
  const notifications = [...byId.values()].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const firstGroups = pages.length > 0 ? toNotificationGroups(pages[0]).map(([, g]) => g) : [];
  const unreadCount = firstGroups.some(g => typeof g.unreadCount === "number")
    ? firstGroups.reduce((sum, group) => sum + (group.unreadCount ?? 0), 0)
    : notifications.filter(n => !n.read).length;
  return { notifications, unreadCount };
};

export const useGetNotificationsInfinite = (params?: Omit<GetNotificationsParams, "page">) => {
  return useInfiniteQuery<
    GetNotificationsResponse,
    NotificationApiError,
    { pages: GetNotificationsResponse[] },
    readonly unknown[],
    number | undefined
  >({
    queryKey: notificationKeys.infinite(params),
    queryFn: ({ pageParam }) => getNotifications(pageParam === undefined ? params : { ...params, page: pageParam }),
    initialPageParam: undefined,
    getNextPageParam: nextNotificationPage,
    retry: false,
  });
};

export const useMarkNotificationRead = () => {
  const queryClient = useQueryClient();
  return useMutation<void, NotificationApiError, number>({
    mutationFn: markNotificationRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const queryClient = useQueryClient();
  return useMutation<void, NotificationApiError>({
    mutationFn: markAllNotificationsRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: notificationKeys.all });
    },
  });
};

export const useNotifyBranchHead = () => {
  return useMutation<unknown, NotificationApiError, NotifyBranchHeadPayload>({
    mutationKey: notificationKeys.notifyBranchHead,
    mutationFn: notifyBranchHead,
  });
};

"use client";

import { useState } from "react";
import {
  useGetParentNotificationsInfinite,
  useMarkAllParentNotificationsRead,
  useMarkParentNotificationRead,
} from "@/hooks/queryHooks/useParentNotification";
import { mergeNotificationPages } from "@/hooks/queryHooks/useNotification";
import { useIsMobile } from "@/hooks/useIsMobile";
import { MobileDrawer } from "@/components/MobileDrawer";
import { NotificationBellIcon, NotificationContent } from "@/components/Header/NotificationPanel";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export const ParentNotificationPanel = () => {
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const { data, isLoading, isError, hasNextPage, isFetchingNextPage, fetchNextPage } = useGetParentNotificationsInfinite({ pageSize: 20 });
  const { mutate: markRead } = useMarkParentNotificationRead();
  const { mutate: markAllRead, isPending: isMarkingAll } = useMarkAllParentNotificationsRead();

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

  const content = (
    <NotificationContent
      unreadCount={unreadCount}
      notifications={notifications}
      isLoading={isLoading}
      isError={isError}
      onMarkRead={id => markRead(id)}
      onMarkAllRead={() => markAllRead()}
      isMarkingAll={isMarkingAll}
      hasMore={!!hasNextPage}
      isLoadingMore={isFetchingNextPage}
      onLoadMore={() => fetchNextPage()}
    />
  );

  if (isMobile) {
    return (
      <>
        {triggerButton}
        <MobileDrawer open={open} setIsOpen={setOpen} title="Notifications">
          {content}
        </MobileDrawer>
      </>
    );
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>{triggerButton}</PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="bg-bg-card border-border-default w-96 overflow-hidden rounded-xl p-0 shadow-lg">
        {content}
      </PopoverContent>
    </Popover>
  );
};

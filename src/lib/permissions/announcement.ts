import { hasPermission } from ".";

export const canViewAnnouncement = (permissions: string[] | undefined) => hasPermission(permissions, "view_announcement");

export const canManageAnnouncement = (permissions: string[] | undefined) => hasPermission(permissions, "manage_announcement");

export const canSendAnnouncement = (permissions: string[] | undefined) => hasPermission(permissions, "send_announcement");

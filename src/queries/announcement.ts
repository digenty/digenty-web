import { AnnouncementStatus } from "@/api/announcement";

export const announcementKeys = {
  all: ["announcements"] as const,
  list: (status?: AnnouncementStatus, page?: number) => ["announcements", "list", status, page] as const,
  detail: (id?: number) => ["announcements", "detail", id] as const,
};

import { Announcement, AnnouncementAudience, AnnouncementStatus } from "@/api/announcement";
import { format, formatDistanceToNow } from "date-fns";

export const AUDIENCE_LABEL: Record<AnnouncementAudience, string> = {
  ALL_PARENTS: "All parents",
  CLASS_PARENTS: "All parents in chosen classes",
  ALL_STAFF: "All staff",
  EVERYONE: "Everyone",
  SELECTED_USERS: "Specific parents or staff (pick by name)",
};

// One line under the audience dropdown, so it is clear which option gives a list of people and which gives a list of classes.
export const AUDIENCE_HINT: Record<AnnouncementAudience, string> = {
  ALL_PARENTS: "Every parent in the school (or the chosen branch).",
  CLASS_PARENTS: "Pick classes below. This shows classes, not individual people.",
  ALL_STAFF: "Every staff member (or those in the chosen branch).",
  EVERYONE: "All parents and all staff.",
  SELECTED_USERS: "Search and tick the exact parents and staff below.",
};

export const STATUS_LABEL: Record<AnnouncementStatus, string> = {
  DRAFT: "Draft",
  SCHEDULED: "Scheduled",
  PUBLISHED: "Sent",
  WITHDRAWN: "Withdrawn",
};

export const STATUS_STYLE: Record<AnnouncementStatus, string> = {
  DRAFT: "bg-bg-state-soft text-text-subtle",
  SCHEDULED: "bg-bg-badge-blue text-text-default",
  PUBLISHED: "bg-bg-badge-green text-text-default",
  WITHDRAWN: "bg-bg-badge-red text-text-default",
};

// Drafts and scheduled ones can be edited; only sent ones can be withdrawn.
export const canEditAnnouncement = (a: Announcement) => a.status === "DRAFT" || a.status === "SCHEDULED";

export const readSummary = (a: Announcement) => (a.status === "PUBLISHED" ? `Read by ${a.readCount ?? 0} of ${a.recipientCount ?? 0}` : null);

// scheduledAt / publishedAt are school-local with no zone; createdAt is UTC with an offset. Both parse fine in Date.
export const formatLocal = (iso: string | null) => {
  if (!iso) return "";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : format(date, "d MMM yyyy, h:mm a");
};

export const createdAgo = (iso: string) => {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "" : formatDistanceToNow(date, { addSuffix: true });
};

// <input type="datetime-local"> gives "2026-12-09T09:00"; the API wants seconds too.
export const toApiLocalDateTime = (value: string) => (value.length === 16 ? `${value}:00` : value);
export const toInputLocalDateTime = (iso: string | null) => (iso ? iso.slice(0, 16) : "");

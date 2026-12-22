import api from "@/lib/axios/axios-auth";
import { isAxiosError } from "axios";

export type AnnouncementAudience = "ALL_PARENTS" | "CLASS_PARENTS" | "ALL_STAFF" | "EVERYONE" | "SELECTED_USERS";
export type AnnouncementStatus = "DRAFT" | "SCHEDULED" | "PUBLISHED" | "WITHDRAWN";

export interface AnnouncementRequest {
  title: string;
  body: string;
  audience: AnnouncementAudience;
  branchId?: number | null;
  classIds?: number[];
  armIds?: number[];
  /** SELECTED_USERS only. Up to 1,000 each. */
  parentUserIds?: number[];
  staffUserIds?: number[];
  sendNow?: boolean;
  /** School-local ISO time without a zone, e.g. 2026-12-09T09:00:00. Must be in the future. */
  scheduledAt?: string | null;
}

export interface Announcement {
  id: number;
  title: string;
  body: string;
  audience: AnnouncementAudience;
  branchId: number | null;
  classIds: number[] | null;
  armIds: number[] | null;
  parentUserIds: number[] | null;
  staffUserIds: number[] | null;
  status: AnnouncementStatus;
  scheduledAt: string | null;
  publishedAt: string | null;
  withdrawnAt: string | null;
  recipientCount: number | null;
  readCount: number | null;
  createdByUserId: number;
  /** UTC with an offset, unlike the other dates. */
  createdAt: string;
}

export interface AnnouncementPage {
  content: Announcement[];
  totalElements: number;
  totalPages: number;
  /** 0-based, although the request's page parameter is 1-based. */
  number: number;
}

export interface AudiencePreview {
  parents: number;
  staff: number;
  total: number;
}

/** Every endpoint answers `{ success, code, message, data, timestamp }`; the payload is in `data`. */
const unwrap = <T>(body: { data?: T } | T): T => ((body as { data?: T })?.data ?? body) as T;

export const getAnnouncements = async ({ status, page = 1, pageSize = 20 }: { status?: AnnouncementStatus; page?: number; pageSize?: number }) => {
  try {
    const { data } = await api.get("/announcements", { params: { status, page, pageSize } });
    return unwrap<AnnouncementPage>(data);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getAnnouncement = async (id: number) => {
  try {
    const { data } = await api.get(`/announcements/${id}`);
    return unwrap<Announcement>(data);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const previewAnnouncementAudience = async (payload: AnnouncementRequest) => {
  try {
    const { data } = await api.post("/announcements/preview-audience", payload);
    return unwrap<AudiencePreview>(data);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const createAnnouncement = async (payload: AnnouncementRequest) => {
  try {
    const { data } = await api.post("/announcements", payload);
    return unwrap<Announcement>(data);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const updateAnnouncement = async ({ id, ...payload }: AnnouncementRequest & { id: number }) => {
  try {
    const { data } = await api.put(`/announcements/${id}`, payload);
    return unwrap<Announcement>(data);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const publishAnnouncement = async (id: number) => {
  try {
    const { data } = await api.post(`/announcements/${id}/publish`);
    return unwrap<Announcement>(data);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const scheduleAnnouncement = async ({ id, scheduledAt }: { id: number; scheduledAt: string }) => {
  try {
    const { data } = await api.post(`/announcements/${id}/schedule`, { scheduledAt });
    return unwrap<Announcement>(data);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const cancelAnnouncementSchedule = async (id: number) => {
  try {
    const { data } = await api.post(`/announcements/${id}/cancel-schedule`);
    return unwrap<Announcement>(data);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const withdrawAnnouncement = async (id: number) => {
  try {
    const { data } = await api.post(`/announcements/${id}/withdraw`);
    return unwrap<Announcement>(data);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const deleteAnnouncement = async (id: number) => {
  try {
    const { data } = await api.delete(`/announcements/${id}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

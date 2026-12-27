import { ParentInputType } from "@/components/StudentAndParent/types";
import { CommitUploadResponse, ValidateUploadResponse } from "@/components/StudentAndParent/BulkUpload/types";
import api from "@/lib/axios/axios-auth";
import { longestWord, matchesAllWords, normalizeParent, searchWords, toPage } from "@/lib/recordSearch";
import { isAxiosError } from "axios";
import { Parent } from "./types";

export const addParent = async (payload: ParentInputType) => {
  try {
    const { data } = await api.post("/parents", { ...payload, linkedStudents: [...new Set(payload.linkedStudents)] });
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const addParentOnParentPortal = async (payload: ParentInputType) => {
  try {
    const { data } = await api.post("/parents/onboarding", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

// Self-service equivalent of editParent for the parent portal onboarding flow -
// PUT /parents is staff-permission-gated and requires an `id`; this endpoint
// identifies the parent from the auth token instead, matching addParentOnParentPortal.
export const updateParentOnboarding = async (payload: ParentInputType) => {
  try {
    const { data } = await api.put("/parents/onboarding", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

const fetchParentsPage = async (params: { page: number; size: number; branchId?: number; search?: string }) => {
  const { data } = await api.get("/parents/all", { params }); // page starts from 0
  const page = data.data;
  return page?.content ? { ...page, content: page.content.filter(Boolean).map((parent: Parent) => normalizeParent(parent)) } : page;
};

const FULL_NAME_PAGE_SIZE = 100;
const FULL_NAME_MAX_PAGES = 5;

// The backend matches the whole search text against one field at a time, so "Stone Daddy" matches neither the first nor the
// last name. Search on the longest word instead and keep the parents that match every word.
const findParentsByAllWords = async (words: string[], branchId?: number): Promise<Parent[]> => {
  const matches: Parent[] = [];
  for (let page = 0; page < FULL_NAME_MAX_PAGES; page++) {
    const result = await fetchParentsPage({ page, size: FULL_NAME_PAGE_SIZE, branchId, search: longestWord(words) });
    const found: Parent[] = result?.content ?? [];
    matches.push(...found.filter(p => matchesAllWords(words, p.firstName, p.middleName, p.lastName, p.email, p.phoneNumber)));
    if (!result || result.last || found.length === 0) break;
  }
  return matches;
};

export const getParents = async ({
  limit,
  pageParam,
  branchId,
  search,
}: {
  limit: number;
  pageParam: number;
  branchId?: number;
  search?: string;
}) => {
  try {
    const term = search?.trim() || undefined;
    const words = searchWords(term);
    const result = await fetchParentsPage({ page: pageParam, size: limit, branchId: branchId || undefined, search: term });
    if (words.length > 1 && result?.totalElements === 0) {
      return toPage(await findParentsByAllWords(words, branchId || undefined), pageParam, limit);
    }
    return result;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const validateParentsUpload = async ({ file, branchId }: { file: File; branchId: number }): Promise<ValidateUploadResponse> => {
  const formData = new FormData();
  formData.append("file", file);
  try {
    const { data } = await api.post(`/parents/upload/validate/${branchId}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const commitParentsUpload = async ({ batchId }: { batchId: string }): Promise<CommitUploadResponse> => {
  try {
    const { data } = await api.post(`/parents/upload/${batchId}/commit`);
    return data.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) throw error.response?.data;
    throw error;
  }
};

export const exportParents = async ({ branchId }: { branchId?: number }) => {
  try {
    const res = await api.get(`/parents/export?${branchId ? `branchId=${branchId}` : ""}`, {
      responseType: "blob",
    });

    const disposition = res.headers["content-disposition"];
    const filename = disposition?.match(/filename="?(.+)"?/)?.[1] ?? "parents.xlsx";

    const blob = new Blob([res.data], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    const downloadUrl = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = downloadUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();

    a.remove();
    window.URL.revokeObjectURL(downloadUrl);
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getParent = async (parentId?: number) => {
  try {
    const { data } = await api.get(`/parents/${parentId}`);
    return data?.data ? { ...data, data: normalizeParent(data.data) } : data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      if (error.response?.status === 404) return null;
      throw error.response?.data;
    }
    throw error;
  }
};

// Self-service equivalent of getParent - resolves the parent purely from the
// auth token. /parents/{id} is staff-permission-gated and 403s a parent
// fetching their own record, so the parent portal must use this instead.
export const getMyParentProfile = async () => {
  try {
    const { data } = await api.get(`/parent/portal/me`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      if (error.response?.status === 404) return null;
      throw error.response?.data;
    }
    throw error;
  }
};

export const deleteParents = async (parentIds: number[]) => {
  try {
    const { data } = await api.delete(`/parents/${parentIds.join(",")}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const editParent = async (payload: ParentInputType & { id: number }) => {
  try {
    const { data } = await api.put("/parents", { ...payload, linkedStudents: [...new Set(payload.linkedStudents)] });
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

// Parent portal invites. Creating a parent no longer emails their login details —
// the school sends them on demand, per branch, through these endpoints.
export type SendParentInvitesPayload = {
  branchId: number;
  // Destructive: reissues a new password for parents who were already invited,
  // which stops their current one from working. Keep behind its own confirmation.
  resend?: boolean;
  // Restricts the send to these parent ids. Omit for the whole branch.
  parentIds?: number[];
};

export type SendParentInvitesResponse = {
  targeted: number;
  skippedNoContact: number;
  message: string;
};

export type ParentInviteStatus = {
  totalActive: number;
  invited: number;
  pending: number;
};

export const sendParentInvites = async ({ branchId, resend, parentIds }: SendParentInvitesPayload): Promise<SendParentInvitesResponse> => {
  try {
    const { data } = await api.post("/parents/invites", {
      branchId,
      ...(resend ? { resend: true } : {}),
      ...(parentIds?.length ? { parentIds } : {}),
    });
    return data.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getParentInviteStatus = async (branchId: number): Promise<ParentInviteStatus> => {
  try {
    const { data } = await api.get(`/parents/invites/status?branchId=${branchId}`);
    return data.data ?? data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

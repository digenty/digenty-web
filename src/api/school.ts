import { CreateSchoolTypes } from "@/components/Onboarding/types";
import api from "@/lib/axios/axios-auth";
import apiPublic from "@/lib/axios/axios-public";
import { isAxiosError } from "axios";
import { OnboardingSchoolUpdatePayload, updateSchoolPayload } from "./types";

export const addSchool = async (payload: CreateSchoolTypes) => {
  try {
    const { data } = await api.post("/schools", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const updateSchool = async (payload: updateSchoolPayload | OnboardingSchoolUpdatePayload) => {
  try {
    const { data } = await api.put("/schools", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getSchools = async () => {
  try {
    const { data } = await api.get("/schools");
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getSchoolDetails = async () => {
  try {
    const { data } = await api.get("/schools/details");
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getOnboardingProgress = async () => {
  try {
    const { data } = await api.get("/schools/onboarding/progress");
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const getSubdomain = async () => {
  try {
    const { data } = await api.get("/schools/subdomain");
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const createSubdomain = async (payload: { subdomain: string }) => {
  try {
    const { data } = await api.post("/schools/subdomain", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const updateSubdomain = async (payload: { subdomain: string }) => {
  try {
    const { data } = await api.put("/schools/subdomain", payload);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const deleteSubdomain = async () => {
  try {
    const { data } = await api.delete("/schools/subdomain");
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

export const lookupSchoolByDomain = async (host: string) => {
  try {
    const { data } = await apiPublic.get("/parent/portal/lookup/schools/by-domain", { params: { host } });
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

// Unauthenticated — anyone holding a school's parent signup link may look the school up by its token.
// Returns the same school info as lookupSchoolByDomain.
export const lookupSchoolBySignupToken = async (token: string) => {
  try {
    const { data } = await apiPublic.get(`/parent/portal/lookup/schools/by-signup-token/${encodeURIComponent(token)}`);
    return data;
  } catch (error: unknown) {
    if (isAxiosError(error)) {
      throw error.response?.data;
    }
    throw error;
  }
};

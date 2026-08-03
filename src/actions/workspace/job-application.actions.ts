"use server";

import api from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { ActionResponse } from "@/actions/common/common.actions";
import { VacancyResource, PaginationMeta } from "@/actions/workspace/vacancy.actions";
import { getAuthenticatedUser } from "@/actions/workspace/user.actions";

export type JobApplicationStatus = "pending" | "accepted" | "rejected" | "on_hold" | "waiting";

export interface JobApplicationResource {
  id: number;
  vacancy_id: number | null;
  vacancy?: VacancyResource | null;
  user_id: string;
  status: JobApplicationStatus;
  cv: string | null;
  created_at: string;
  updated_at?: string;
}

export interface JobApplicationApiResponse {
  data: JobApplicationResource;
  message?: string;
}

export interface JobApplicationsApiResponse {
  data: JobApplicationResource[];
  meta?: PaginationMeta;
}

/**
 * Submit a job application for a vacancy on behalf of the authenticated user.
 * `file` must be a single PDF (max 5MB) per the workspace-service validation rules.
 */
export async function applyToVacancy(
  vacancyId: number,
  file: File | null,
): Promise<ActionResponse<JobApplicationApiResponse>> {
  try {
    const formData = new FormData();
    formData.append("vacancy_id", String(vacancyId));
    if (file) formData.append("file", file);

    const response = await api.post<JobApplicationApiResponse>(
      "/workspace/job-applications",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

/**
 * Fetch the authenticated user's submitted job applications, paginated.
 * There is no dedicated "mine" endpoint on workspace-service, so we filter
 * the shared job-applications index by the current user's id.
 */
export async function getMyJobApplications(
  page: number = 1,
  perPage: number = 12,
): Promise<ActionResponse<JobApplicationsApiResponse>> {
  try {
    const user = await getAuthenticatedUser();
    if (!user.success) {
      return { success: false, error: "Unauthenticated" };
    }

    const response = await api.get<JobApplicationsApiResponse>("/workspace/job-applications", {
      params: {
        page,
        per_page: perPage,
        include: "vacancy",
        "filter[user_id]": user.data.id,
      },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

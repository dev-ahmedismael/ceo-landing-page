"use server";

import api from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { ActionResponse } from "@/actions/common/common.actions";
import { VacancyResource, PaginationMeta } from "@/actions/workspace/vacancy.actions";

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

export interface ExperienceEntry {
  title: string;
  organization: string;
  description?: string;
  start_date: string;
  end_date?: string;
  type: "work" | "education";
}

export interface JobApplicationProfileData {
  id_number?: string;
  address?: string;
  nationality?: string;
  date_of_birth?: string;
  gender?: string;
  marital_status?: string;
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  experiences?: ExperienceEntry[];
}

/**
 * Submit a job application for a vacancy on behalf of the authenticated user.
 * `file` must be a single PDF (max 5MB) per the workspace-service validation rules.
 *
 * Posts to the public `/apply` endpoint rather than the dashboard's
 * job-applications resource: an applicant has a central account but not
 * necessarily a user row in this site's tenant, which the tenant-authenticated
 * resource rejects with "User not found". `/apply` provisions that row.
 *
 * Also carries the profile data (id number, address, ...) and experience
 * history collected on the apply form — stored directly on the application
 * (there's no Profile row yet; that's only created when HR converts the
 * candidate to an employee) and, respectively, on the candidate's account.
 */
export async function applyToVacancy(
  vacancyId: number,
  file: File | null,
  profile?: JobApplicationProfileData,
): Promise<ActionResponse<JobApplicationApiResponse>> {
  try {
    const formData = new FormData();
    formData.append("vacancy_id", String(vacancyId));
    if (file) formData.append("file", file);

    if (profile) {
      const { experiences, ...fields } = profile;
      (Object.keys(fields) as Array<keyof typeof fields>).forEach((key) => {
        const value = fields[key];
        if (value) formData.append(key, value);
      });

      experiences?.forEach((experience, index) => {
        (Object.keys(experience) as Array<keyof ExperienceEntry>).forEach((key) => {
          const value = experience[key];
          if (value) formData.append(`experiences[${index}][${key}]`, value);
        });
      });
    }

    const response = await api.post<JobApplicationApiResponse>(
      "/workspace/job-applications/apply",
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
 * Scoped server-side to the caller's identity — same public, tenant-row-free
 * authentication as applyToVacancy.
 */
export async function getMyJobApplications(
  page: number = 1,
  perPage: number = 12,
): Promise<ActionResponse<JobApplicationsApiResponse>> {
  try {
    const response = await api.get<JobApplicationsApiResponse>("/workspace/job-applications/mine", {
      params: { page, per_page: perPage },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

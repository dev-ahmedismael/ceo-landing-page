"use server";

import api from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { ActionResponse } from "@/actions/common/common.actions";

export interface DepartmentSummary {
  id: number;
  name: Record<string, string>;
}

export interface PositionResource {
  id: number;
  name: Record<string, string>;
  name_localized?: string | null;
  description: Record<string, string>;
  description_localized?: string | null;
  status: string;
  department?: DepartmentSummary | null;
  cover?: string | null;
}

export interface VacancyResource {
  id: number;
  title: string;
  description: string;
  start_date: string;
  end_date: string;
  position?: PositionResource | null;
  created_at?: string;
  updated_at?: string;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface VacanciesApiResponse {
  data: VacancyResource[];
  meta?: PaginationMeta;
}

/**
 * Fetch published vacancies, paginated.
 */
export async function getWebsiteVacancies(
  page: number = 1,
  perPage: number = 12,
): Promise<ActionResponse<VacanciesApiResponse>> {
  try {
    const response = await api.get<VacanciesApiResponse>("/workspace/vacancies", {
      params: { page, per_page: perPage, include: "position.department" },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

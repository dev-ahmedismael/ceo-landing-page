"use server";

import api from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { ActionResponse } from "@/actions/common/common.actions";

export interface PlanFeature {
  id: number;
  name: string | null;
  slug: string | null;
  description: string | null;
  value: number;
  type?: string;
}

export interface PlanResource {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  price_before_discount?: number | null;
  currency: string | { code: string; label: string; symbol: string; flag: string };
  is_free: boolean;
  features?: PlanFeature[];
}

export interface PlansApiResponse {
  data: PlanResource[];
}

/**
 * Fetch all billing plans.
 */
export async function getPlans(): Promise<ActionResponse<PlansApiResponse>> {
  try {
    const response = await api.get<PlansApiResponse>("/auth/plans");
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

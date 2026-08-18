"use server";

import api from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { ActionResponse } from "@/actions/common/common.actions";

export interface ItemResource {
  id: number;
  image: string | null;
  sku: string | null;
  name: Record<string, string>;
  name_localized?: string | null;
  description: Record<string, string>;
  description_localized?: string | null;
  unit_cost: number | null;
  unit_price: number | null;
  quantity: number | null;
  measurement_unit?: string | null;
  created_at?: string;
}

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

export interface ItemsApiResponse {
  data: ItemResource[];
  meta?: PaginationMeta;
  links?: unknown;
}

/**
 * Fetch published storefront items (products), paginated.
 */
export async function getWebsiteItems(
  page: number = 1,
  perPage: number = 12,
): Promise<ActionResponse<ItemsApiResponse>> {
  try {
    const response = await api.get<ItemsApiResponse>("/finance/items/website", {
      params: { page, per_page: perPage },
    });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

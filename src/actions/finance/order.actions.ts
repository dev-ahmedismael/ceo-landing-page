"use server";

import api from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { ActionResponse } from "@/actions/common/common.actions";

export interface OrderLineItemResource {
  id: number;
  description: string;
  quantity: number;
  price: number;
  item_id: number | null;
}

export interface OrderResource {
  id: number;
  status: string;
  order_number: string;
  customer_id: number;
  payment_method: string;
  currency: string;
  notes: string | null;
  building_number: string | null;
  street: string | null;
  district: string | null;
  city: string | null;
  postal_code: string | null;
  country: string | null;
  subtotal: number;
  total: number;
  items?: OrderLineItemResource[];
  created_at: string;
  updated_at: string;
}

export interface OrderApiResponse {
  data: OrderResource;
  message?: string;
}

export type CreateOrderPayload = {
  items: { item_id: number; quantity: number }[];
  phone: string;
  street: string;
  city: string;
  country: string;
  building_number?: string;
  district?: string;
  postal_code?: string;
  notes?: string;
};

/**
 * Create a cash-on-delivery order from the current cart for the authenticated user.
 */
export async function createOrder(
  payload: CreateOrderPayload,
): Promise<ActionResponse<OrderApiResponse>> {
  try {
    const response = await api.post<OrderApiResponse>("/finance/orders", payload);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

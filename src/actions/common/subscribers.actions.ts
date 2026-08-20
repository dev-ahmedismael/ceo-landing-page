"use server";

import api from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { ActionResponse } from "@/actions/common/common.actions";

export interface SubscriberResource {
  id: string;
  /** Translatable name, keyed by locale. */
  name: Record<string, string> | string | null;
  name_localized: string | null;
  /** Null when the subscriber never uploaded a logo. */
  logo_url: string | null;
}

export interface SubscribersApiResponse {
  data: SubscriberResource[];
}

/**
 * Public list of the platform's subscribers (tenants with an active or
 * trialing subscription), used by the landing page's "subscribers" section.
 * Platform-wide, so it is deliberately not scoped to the visited tenant.
 */
export async function getSubscribers(): Promise<ActionResponse<SubscribersApiResponse>> {
  try {
    const response = await api.get<SubscribersApiResponse>("/auth/subscribers");
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

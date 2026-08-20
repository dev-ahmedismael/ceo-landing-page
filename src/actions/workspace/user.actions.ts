"use server";

import api from "@/lib/api";
import { PaginationMeta } from "@/types/common.types";

export interface UserResource {
  id: string;
  username: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  avatar: string | null;
  password?: string | null;
  permissions: string[];
  roles: string[];
  tenants: Record<string, any>[];
}

export interface UserApiResponse {
  data: UserResource;
  message: string;
}

export interface UsersApiResponse {
  data: UserResource[];
  meta: PaginationMeta;
  message: string;
}

import { getErrorMessage } from "@/lib/utils";
import { ActionResponse } from "@/actions/common/common.actions";

export async function getUsers(params: Record<string, any> = {}): Promise<ActionResponse<UsersApiResponse>> {
  try {
    const response = await api.get<UsersApiResponse>(`/auth/users`, { params });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function getAuthenticatedUser(): Promise<ActionResponse<UserResource>> {
  try {
    const response = await api.get<UserApiResponse>("/auth/me");
    return { success: true, data: response.data.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

export async function logout(): Promise<ActionResponse<void>> {
  try {
    await api.get("/auth/logout");
    return { success: true, data: undefined };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}
export interface TeamMemberResource {
  id: string;
  full_name: string;
  position: string | null;
  avatar: string | null;
  is_leader: boolean;
}

export interface TeamApiResponse {
  data: TeamMemberResource[];
  meta: PaginationMeta;
  message: string;
}

/**
 * Public landing-page fetch for the "Our Team" section: every employee plus the
 * owner / super-admin (flagged with `is_leader`), scoped to the tenant whose
 * site is being viewed via the X-Tenant header — same shape as
 * getPublicBranches.
 */
export async function getPublicTeam(tenantId?: string): Promise<ActionResponse<TeamApiResponse>> {
  try {
    const headers: Record<string, string> = {};
    if (tenantId) {
      headers["X-Tenant"] = tenantId;
    }
    const response = await api.get<TeamApiResponse>("/workspace/users/team", { headers });
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

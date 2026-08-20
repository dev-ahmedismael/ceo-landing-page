"use server";

import api from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { ActionResponse } from "@/actions/common/common.actions";
import { PaginationMeta } from "@/actions/workspace/vacancy.actions";

export type TicketStatus = "open" | "in_progress" | "solved";

export interface TicketReplyResource {
  id: number;
  ticket_id: number;
  message: string;
  user?: {
    id: string;
    first_name: string;
    last_name: string;
  } | null;
  created_at?: string;
}

export interface TicketResource {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  subject: string;
  message: string;
  status: { value: TicketStatus; label: string };
  replies?: TicketReplyResource[];
  solved_at?: string | null;
  created_at?: string;
}

export interface TicketApiResponse {
  data: TicketResource;
  message?: string;
}

export interface TicketsApiResponse {
  data: TicketResource[];
  meta?: PaginationMeta;
}

export interface ContactMessageInput {
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
}

/**
 * Submit the website "contact us" form. The endpoint is public - visitors do
 * not need an account - but when they are signed in the token attached by the
 * api client links the ticket to them so they can follow up on it later.
 */
export async function submitContactMessage(
  input: ContactMessageInput,
): Promise<ActionResponse<TicketApiResponse>> {
  try {
    const response = await api.post<TicketApiResponse>("/workspace/tickets", input);
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

/**
 * The authenticated visitor's own tickets, with the replies they received.
 */
export async function getMyTickets(): Promise<ActionResponse<TicketsApiResponse>> {
  try {
    const response = await api.get<TicketsApiResponse>("/workspace/tickets/mine");
    return { success: true, data: response.data };
  } catch (error) {
    return { success: false, error: getErrorMessage(error) };
  }
}

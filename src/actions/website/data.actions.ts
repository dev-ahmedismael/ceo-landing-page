"use server";

import api from "@/lib/api";
import { getErrorMessage } from "@/lib/utils";
import { ActionResponse } from "@/actions/common/common.actions";
import { headers } from "next/headers";
import { PageResource } from "./pages.actions";
import { SectionResource } from "./customiztion.actions";

import { WebsiteSettingResource } from "./setting.actions";

export interface WebsiteData {
    pages: PageResource[];
    sections: SectionResource[];
    settings: WebsiteSettingResource[];
    tenant_id: string | null | undefined;
    is_verified?: boolean;
}

export interface WebsiteDataApiResponse {
    data: WebsiteData;
}

/**
 * Fetch all website data (pages, sections, settings) based on hostname.
 */
export async function getWebsiteData(hostnameParam?: string): Promise<ActionResponse<WebsiteDataApiResponse>> {
    try {
        let hostname = hostnameParam;
        if (!hostname) {
            const headersList = await headers();
            const hostHeader = headersList.get("x-forwarded-host") || headersList.get("host") || "";
            hostname = hostHeader.split(":")[0];
        }

        const response = await api.get<WebsiteDataApiResponse>("/website/website-data", {
            headers: {
                "X-Hostname": hostname,
            }
        });
        return { success: true, data: response.data };
    } catch (error) {
        return { success: false, error: getErrorMessage(error) };
    }
}

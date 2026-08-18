import "server-only";
import { cache } from "react";
import axios from "axios";
import { headers } from "next/headers";

/**
 * Resolves the tenant_id for a hostname by calling the website-data endpoint
 * directly (bypassing the shared `api` instance/interceptor to avoid recursion).
 * Cached per request via React's `cache()`.
 */
export const getTenantIdForHostname = cache(async (hostname: string): Promise<string | undefined> => {
  if (!hostname) return undefined;

  try {
    const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/website/website-data`, {
      headers: {
        Accept: "application/json",
        "X-Hostname": hostname,
      },
    });
    return response.data?.data?.tenant_id ?? undefined;
  } catch {
    return undefined;
  }
});

/**
 * Resolves the current request's hostname (from forwarded/host headers)
 * and returns the tenant_id the landing page's domain belongs to.
 */
export async function getCurrentDomainTenantId(): Promise<string | undefined> {
  const headersList = await headers();
  const hostHeader = headersList.get("x-forwarded-host") || headersList.get("host") || "";
  const hostname = hostHeader.split(":")[0];
  return getTenantIdForHostname(hostname);
}

import "server-only";
import axios from "axios";
import { cookies } from "next/headers";
import { getCurrentDomainTenantId } from "@/lib/tenant";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    Accept: "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use(
  async (config) => {
    try {
      const cookieStore = await cookies();

      const token = cookieStore.get("auth_token")?.value;
      const language = cookieStore.get("NEXT_LOCALE")?.value || "ar";

      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }

      if (language) {
        config.headers["Accept-Language"] = language;
      }

      // The landing page represents a single tenant per domain, so X-Tenant
      // must reflect the domain being visited, not the logged-in user's own
      // tenant/workspace (which could differ from the site's tenant). Skip it
      // for identity endpoints, where the response must reflect the user's
      // own tenants, not the domain's.
      const isIdentityEndpoint = config.url === "/website/website-data" || config.url === "/auth/me";
      const domainTenantId = !isIdentityEndpoint ? await getCurrentDomainTenantId() : undefined;
      if (domainTenantId) {
        config.headers["X-Tenant"] = domainTenantId;
      }

      if (config.data instanceof FormData) {
        delete config.headers["Content-Type"];
      }

    } catch (error) {
      console.error("Failed to fetch cookies:", error);
    }

    return config;
  },
  (error) => Promise.reject(error),
);

export default api;
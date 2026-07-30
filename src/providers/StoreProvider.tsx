"use client";

import { type ReactNode, createContext, useState, useContext, useEffect } from "react";
import { useStore } from "zustand";
import { initializeStore, type BoundStore } from "@/stores/boundStore";
import { getWebsiteData } from "@/actions/website/data.actions";
import Cookies from "js-cookie";

export type AppStoreApi = ReturnType<typeof initializeStore>;

export const StoreContext = createContext<AppStoreApi | undefined>(undefined);

export interface StoreProviderProps {
  children: ReactNode;
}

import Loading from "@/app/[locale]/loading";

const WebsiteInitializer = ({ children }: { children: ReactNode }) => {
  const setWebsiteData = useAppStore((state) => state.setWebsiteData);
  const websiteDataLoaded = useAppStore((state) => state.websiteDataLoaded);
  const settings = useAppStore((state) => state.settings);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const urlParams = new URLSearchParams(window.location.search);
      const token = urlParams.get("auth_token");
      const tenant = urlParams.get("tenant");

      let updated = false;
      if (token) {
        Cookies.set("auth_token", token, { path: "/", sameSite: "lax" });
        updated = true;
      }
      if (tenant) {
        Cookies.set("tenant", tenant, { path: "/", sameSite: "lax" });
        updated = true;
      }

      if (updated) {
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);
        window.location.reload();
      }
    }
  }, []);

  useEffect(() => {
    const setting = settings?.[0];
    if (setting?.primary_color) {
      document.documentElement.style.setProperty("--primary-light", setting.primary_color);
    }
    if (setting?.dark_mode_color) {
      document.documentElement.style.setProperty("--primary-dark", setting.dark_mode_color);
    }
    if (setting?.favicon_url) {
      let link: HTMLLinkElement | null = document.querySelector("link[rel*='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "shortcut icon";
        document.getElementsByTagName("head")[0].appendChild(link);
      }
      link.href = setting.favicon_url;
    }
  }, [settings]);

  useEffect(() => {
    if (!websiteDataLoaded) {
      const fetchAndSet = async () => {
        try {
          const hostname = window.location.hostname;
          const res = await getWebsiteData(hostname);
          if (res.success) {
            setWebsiteData(res.data.data);
          } else {
            console.error("Failed to load website data:", res.error);
          }
        } catch (error) {
          console.error("Error fetching website data:", error);
        }
      };
      fetchAndSet();
    }
  }, [websiteDataLoaded, setWebsiteData]);

  if (!websiteDataLoaded) {
    return <Loading />;
  }

  return <>{children}</>;
};

export const StoreProvider = ({ children }: StoreProviderProps) => {
  const [store] = useState(() => initializeStore());

  return (
    <StoreContext.Provider value={store}>
      <WebsiteInitializer>{children}</WebsiteInitializer>
    </StoreContext.Provider>
  );
};

export const useAppStore = <T,>(selector: (store: BoundStore) => T): T => {
  const storeContext = useContext(StoreContext);

  if (!storeContext) {
    throw new Error(`useAppStore must be used within StoreProvider`);
  }

  return useStore(storeContext, selector);
};


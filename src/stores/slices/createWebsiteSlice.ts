import { StateCreator } from "zustand";
import { PageResource } from "@/actions/website/pages.actions";
import { SectionResource } from "@/actions/website/customiztion.actions";
import { WebsiteSettingResource } from "@/actions/website/setting.actions";
import { WebsiteData } from "@/actions/website/data.actions";

export interface CreateWebsiteState {
  pages: PageResource[];
  sections: SectionResource[];
  settings: WebsiteSettingResource[];
  tenant_id: string | undefined;
  isVerified: boolean;
  websiteDataLoaded: boolean;
}

export interface CreateWebsiteActions {
  setWebsiteData: (data: WebsiteData) => void;
  clearWebsiteData: () => void;
}

export type CreateWebsiteSlice = CreateWebsiteState & CreateWebsiteActions;

export const createWebsiteSlice: StateCreator<CreateWebsiteSlice> = (set) => ({
  pages: [],
  sections: [],
  settings: [],
  tenant_id: undefined,
  isVerified: false,
  websiteDataLoaded: false,

  setWebsiteData: (data: WebsiteData) =>
    set({
      pages: data.pages || [],
      sections: data.sections || [],
      settings: data.settings || [],
      tenant_id: data.tenant_id || undefined,
      isVerified: !!data.is_verified,
      websiteDataLoaded: true,
    }),

  clearWebsiteData: () =>
    set({
      pages: [],
      sections: [],
      settings: [],
      tenant_id: undefined,
      isVerified: false,
      websiteDataLoaded: false,
    }),
});

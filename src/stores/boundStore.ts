import { createStore } from "zustand";
import { persist } from "zustand/middleware";
import { createUserSlice, CreateUserSlice } from "./slices/createUserSlice";
import { createWebsiteSlice, CreateWebsiteSlice } from "./slices/createWebsiteSlice";
import { createCartSlice, CreateCartSlice } from "./slices/createCartSlice";

export type BoundStore = CreateUserSlice & CreateWebsiteSlice & CreateCartSlice;

export const initializeStore = () => {
  return createStore<BoundStore>()(
    persist(
      (...a) => ({
        ...createUserSlice(...a),
        ...createWebsiteSlice(...a),
        ...createCartSlice(...a),
      }),
      {
        name: "ceo-app-storage",
        partialize: (state) => ({
          user: state.user,
          tenant_id: state.tenant_id,
          permissions: state.permissions,
          cart: state.cart,
        }),
      },
    ),
  );
};


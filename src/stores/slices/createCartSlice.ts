import { StateCreator } from "zustand";

export interface CartItem {
  item_id: number;
  sku: string | null;
  name: string;
  image: string | null;
  unit_price: number | null;
  quantity: number;
}

export interface CreateCartState {
  cart: CartItem[];
}

export interface CreateCartActions {
  addToCart: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  removeFromCart: (itemId: number) => void;
  updateCartQuantity: (itemId: number, quantity: number) => void;
  clearCart: () => void;
}

export type CreateCartSlice = CreateCartState & CreateCartActions;

export const createCartSlice: StateCreator<CreateCartSlice> = (set) => ({
  cart: [],

  addToCart: (item, quantity = 1) =>
    set((state) => {
      const existing = state.cart.find((c) => c.item_id === item.item_id);
      if (existing) {
        return {
          cart: state.cart.map((c) =>
            c.item_id === item.item_id
              ? { ...c, quantity: c.quantity + quantity }
              : c,
          ),
        };
      }
      return { cart: [...state.cart, { ...item, quantity }] };
    }),

  removeFromCart: (itemId) =>
    set((state) => ({
      cart: state.cart.filter((c) => c.item_id !== itemId),
    })),

  updateCartQuantity: (itemId, quantity) =>
    set((state) => ({
      cart:
        quantity <= 0
          ? state.cart.filter((c) => c.item_id !== itemId)
          : state.cart.map((c) =>
              c.item_id === itemId ? { ...c, quantity } : c,
            ),
    })),

  clearCart: () => set({ cart: [] }),
});

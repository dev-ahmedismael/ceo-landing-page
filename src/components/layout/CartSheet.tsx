"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useAppStore } from "@/providers/StoreProvider";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetFooter,
} from "@/components/ui/sheet";

export default function CartSheet() {
  const t = useTranslations();
  const locale = useLocale();

  const cart = useAppStore((state) => state.cart);
  const updateCartQuantity = useAppStore((state) => state.updateCartQuantity);
  const removeFromCart = useAppStore((state) => state.removeFromCart);

  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = cart.reduce(
    (sum, item) => sum + item.unit_price * item.quantity,
    0,
  );

  return (
    <Sheet>
      <SheetTrigger className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 border border-input bg-background shadow-sm hover:bg-accent hover:text-accent-foreground h-9 w-9 relative">
        <ShoppingCart className="h-[1.2rem] w-[1.2rem]" />
        {totalQuantity > 0 && (
          <Badge className="absolute -top-1 -inset-e-1 h-4 min-w-4 px-1 text-[10px]">
            {totalQuantity}
          </Badge>
        )}
        <span className="sr-only">{t("shop.cart", { defaultValue: "Cart" })}</span>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{t("shop.cart", { defaultValue: "Cart" })}</SheetTitle>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto px-4 space-y-4">
          {cart.length === 0 && (
            <p className="text-sm text-muted-foreground py-8 text-center">
              {t("shop.cart_empty", { defaultValue: "Your cart is empty" })}
            </p>
          )}

          {cart.map((item) => (
            <div key={item.item_id} className="flex gap-3 items-center border-b pb-3">
              <div className="h-14 w-14 shrink-0 rounded-md bg-muted overflow-hidden flex items-center justify-center">
                {item.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={item.image} alt={item.name} className="h-full w-full object-contain" />
                ) : (
                  <ShoppingCart className="h-5 w-5 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  {item.unit_price.toLocaleString(locale, {
                    style: "currency",
                    currency: "SAR",
                  })}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <Button
                    variant="outline"
                    size="icon-xs"
                    onClick={() => updateCartQuantity(item.item_id, item.quantity - 1)}
                  >
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="text-xs font-medium">{item.quantity}</span>
                  <Button
                    variant="outline"
                    size="icon-xs"
                    onClick={() => updateCartQuantity(item.item_id, item.quantity + 1)}
                  >
                    <Plus className="h-3 w-3" />
                  </Button>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={() => removeFromCart(item.item_id)}
                aria-label={t("shop.remove", { defaultValue: "Remove" })}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>

        {cart.length > 0 && (
          <SheetFooter>
            <div className="flex items-center justify-between text-sm font-medium">
              <span>{t("shop.subtotal", { defaultValue: "Subtotal" })}</span>
              <span>
                {totalPrice.toLocaleString(locale, {
                  style: "currency",
                  currency: "SAR",
                })}
              </span>
            </div>
            <Button className="w-full">
              <a href={`/${locale}/checkout`} className="w-full text-center">
                {t("shop.checkout", { defaultValue: "Checkout" })}
              </a>
            </Button>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}

"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { ItemResource } from "@/actions/finance/item.actions";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/providers/StoreProvider";

interface ProductCardProps {
  item: ItemResource;
}

export default function ProductCard({ item }: ProductCardProps) {
  const t = useTranslations();
  const locale = useLocale();

  const cart = useAppStore((state) => state.cart);
  const addToCart = useAppStore((state) => state.addToCart);
  const updateCartQuantity = useAppStore((state) => state.updateCartQuantity);

  const name =
    item.name_localized || item.name?.[locale] || item.name?.["en"] || item.sku;

  const cartEntry = cart.find((c) => c.item_id === item.id);

  const handleAdd = () => {
    addToCart({
      item_id: item.id,
      sku: item.sku,
      name,
      image: item.image,
      unit_price: item.unit_price,
    });
  };

  return (
    <Card className="overflow-hidden">
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        {item.image ? (
          <Image
            src={item.image}
            alt={name}
            fill
            className="object-contain"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground text-sm">
            {t("common.no_image", { defaultValue: "No image" })}
          </div>
        )}
      </div>
      <CardContent className="space-y-1">
        <p className="line-clamp-2 font-medium text-sm min-h-10">{name}</p>
        <p className="font-semibold text-lg">
          {item.unit_price.toLocaleString(locale, {
            style: "currency",
            currency: "SAR",
          })}
        </p>
      </CardContent>
      <CardFooter>
        {cartEntry ? (
          <div className="flex w-full items-center justify-between gap-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                updateCartQuantity(item.id, cartEntry.quantity - 1)
              }
              aria-label={t("shop.decrease_quantity", { defaultValue: "Decrease quantity" })}
            >
              <Minus className="h-4 w-4" />
            </Button>
            <span className="font-medium text-sm">{cartEntry.quantity}</span>
            <Button
              variant="outline"
              size="icon"
              onClick={() =>
                updateCartQuantity(item.id, cartEntry.quantity + 1)
              }
              aria-label={t("shop.increase_quantity", { defaultValue: "Increase quantity" })}
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        ) : (
          <Button className="w-full gap-2" onClick={handleAdd}>
            <ShoppingCart className="h-4 w-4" />
            {t("shop.add_to_cart", { defaultValue: "Add to cart" })}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}

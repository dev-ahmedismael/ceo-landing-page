"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { SectionResource } from "@/actions/website/customiztion.actions";
import { getWebsiteItems, ItemResource } from "@/actions/finance/item.actions";
import ProductCard from "@/components/layout/ProductCard";
import { Button } from "@/components/ui/button";
import {
  Carousel as UiCarousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface ProductsProps {
  section: SectionResource;
}

export default function Products({ section }: ProductsProps) {
  const t = useTranslations();
  const locale = useLocale();
  const content = section.content;

  const [items, setItems] = React.useState<ItemResource[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;

    getWebsiteItems(1, 12).then((result) => {
      if (!active) return;
      if (result.success) {
        setItems(result.data.data);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, []);

  const title =
    typeof content?.title === "string"
      ? content.title
      : content?.title?.[locale] || content?.title?.["en"] || t("shop.products", { defaultValue: "Products" });

  const description =
    typeof content?.description === "string"
      ? content.description
      : content?.description?.[locale] || content?.description?.["en"] || "";

  if (!loading && items.length === 0) return null;

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 border-b bg-background/50">
      <div className="max-w-7xl mx-auto space-y-12">
        <div className="flex flex-col sm:flex-row items-center sm:items-end justify-between gap-4 max-w-6xl mx-auto text-center sm:text-start">
          <div className="space-y-2">
            {title && (
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-lg text-muted-foreground leading-relaxed">
                {description}
              </p>
            )}
          </div>
          <Button variant="outline">
            <a href={`/${locale}/products`}>
              {t("shop.view_all_products", { defaultValue: "View all products" })}
            </a>
          </Button>
        </div>

        {items.length > 0 && (
          <div className="px-12 relative max-w-6xl mx-auto">
            <UiCarousel opts={{ align: "start", loop: items.length > 3 }} className="w-full">
              <CarouselContent>
                {items.map((item) => (
                  <CarouselItem
                    key={item.id}
                    className="basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
                  >
                    <div className="p-1">
                      <ProductCard item={item} />
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>
              <CarouselPrevious />
              <CarouselNext />
            </UiCarousel>
          </div>
        )}
      </div>
    </section>
  );
}

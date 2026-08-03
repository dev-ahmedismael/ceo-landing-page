"use client";

import React from "react";
import { useLocale } from "next-intl";
import { SectionResource } from "@/actions/website/customiztion.actions";
import Image from "next/image";
import {
  Carousel as UiCarousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

interface CarouselProps {
  section: SectionResource;
}

export interface CarouselSlide {
  image: string;
  caption?: string;
}

export default function Carousel({ section }: CarouselProps) {
  const locale = useLocale();
  const content = section.content;

  if (!content) return null;

  const title =
    typeof content.title === "string"
      ? content.title
      : content.title?.[locale] || content.title?.["en"] || "";

  const description =
    typeof content.description === "string"
      ? content.description
      : content.description?.[locale] || content.description?.["en"] || "";

  const items: CarouselSlide[] = content.items || [];

  const getBasisClass = () => {
    const tabletVal = Number(content.slides_per_view_tablet) || 1;
    const desktopVal = Number(content.slides_per_view_desktop) || 1;

    let md = "md:basis-full";
    if (tabletVal === 2) md = "md:basis-1/2";
    if (tabletVal === 3) md = "md:basis-1/3";

    let lg = "lg:basis-full";
    if (desktopVal === 2) lg = "lg:basis-1/2";
    if (desktopVal === 3) lg = "lg:basis-1/3";
    if (desktopVal === 4) lg = "lg:basis-1/4";

    return `basis-full ${md} ${lg}`;
  };

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 border-b bg-background/50">
      <div className="max-w-7xl mx-auto space-y-12">
        {/* Section Header */}
        {(title || description) && (
          <div className="text-center max-w-3xl mx-auto space-y-4">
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
        )}

        {/* Carousel Slider */}
        {items.length > 0 && (
          <div className="px-12 relative max-w-6xl mx-auto">
            <UiCarousel
              opts={{ align: "start", loop: true }}
              className="w-full"
            >
              <CarouselContent>
                {items.map((item, idx) => (
                  <CarouselItem key={idx} className={getBasisClass()}>
                    <div className="p-1">
                      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm hover:shadow-md transition-shadow duration-300">
                        {item.image && (
                          <div className="relative aspect-video w-full overflow-hidden bg-muted">
                            <Image
                              src={item.image}
                              alt={item.caption || `Slide ${idx + 1}`}
                              className="w-full h-full object-contain"
                              width={600}
                              height={400}
                            />
                          </div>
                        )}
                        {item.caption && (
                          <div className="p-4 text-center">
                            <p className="text-sm font-medium text-foreground">
                              {item.caption}
                            </p>
                          </div>
                        )}
                      </div>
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

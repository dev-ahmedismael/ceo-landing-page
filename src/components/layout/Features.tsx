"use client";

import React from "react";
import { useLocale } from "next-intl";
import { SectionResource } from "@/actions/website/customiztion.actions";
import Image from "next/image";
import Link from "next/link";
import { FeatureItem, getFeatureSlug } from "@/lib/features";

export type { FeatureItem };
export { slugifyFeature, getFeatureSlug } from "@/lib/features";

interface FeaturesProps {
  section: SectionResource;
}

export default function Features({ section }: FeaturesProps) {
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

  const items: FeatureItem[] = Array.isArray(content.items) ? content.items : [];

  if (!title && !description && items.length === 0) return null;

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 border-b bg-card">
      <div className="max-w-7xl mx-auto space-y-12">
        {(title || description) && (
          <div className="text-center max-w-2xl mx-auto space-y-4">
            {title && (
              <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                {title}
              </h2>
            )}
            {description && (
              <p className="text-muted-foreground text-sm sm:text-base whitespace-pre-line leading-relaxed">
                {description}
              </p>
            )}
          </div>
        )}

        {items.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-8">
            {items.map((item, index) => {
              const itemSlug = getFeatureSlug(item);
              const Card = itemSlug ? Link : "div";
              const cardProps = itemSlug
                ? { href: `/${locale}/features/${itemSlug}` }
                : {};

              return (
              <Card
                key={index}
                {...(cardProps as any)}
                className={`flex flex-col items-center text-center p-6 border rounded-2xl bg-background shadow-xs${itemSlug ? " transition-shadow hover:shadow-md" : ""}`}
              >
                {item.image && (
                  <div className="w-16 h-16 rounded-full overflow-hidden mb-4 border bg-muted flex items-center justify-center">
                    <Image
                      src={item.image}
                      alt={item.title || `Feature ${index + 1}`}
                      width={64}
                      height={64}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                {item.title && (
                  <h4 className="font-semibold text-lg mb-2">{item.title}</h4>
                )}
                {item.description && (
                  <p className="text-muted-foreground text-sm leading-relaxed line-clamp-4">
                    {item.description}
                  </p>
                )}
              </Card>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

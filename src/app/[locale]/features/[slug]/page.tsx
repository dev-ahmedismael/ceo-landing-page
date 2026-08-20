import React, { cache } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

import { getWebsiteData } from "@/actions/website/data.actions";
import { SectionResource } from "@/actions/website/customiztion.actions";
import { FeatureItem, getFeatureSlug } from "@/lib/features";

type Props = {
  params: Promise<{ locale: string; slug: string }>;
};

// Deduped per request so generateMetadata and the page share one API call
const loadWebsiteData = cache(async () => {
  const res = await getWebsiteData();
  return res.success ? res.data?.data : undefined;
});

// Resolve a localized field that the API may return as a string or a map
const localized = (value: any, locale: string): string => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return value[locale] || value["en"] || "";
};

// Find the feature card matching the slug across every features section
const findFeature = (sections: SectionResource[] | undefined, slug: string) => {
  for (const section of sections ?? []) {
    if (section.type !== "features") continue;
    const items: FeatureItem[] = Array.isArray(section.content?.items)
      ? section.content.items
      : [];
    const item = items.find((i) => getFeatureSlug(i) === slug);
    if (item) return item;
  }
  return undefined;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);

  const data = await loadWebsiteData();
  const item = findFeature(data?.sections, slug);

  if (!item) {
    return { title: "Feature not found" };
  }

  const siteTitle = localized(data?.settings?.[0]?.title, locale) || "CEO App";
  const title = item.title || slug;
  // Meta descriptions are single line and capped by search engines anyway
  const description = (item.description || "").replace(/\s+/g, " ").trim().slice(0, 200);

  return {
    title: `${title} | ${siteTitle}`,
    description,
    openGraph: {
      type: "article",
      title,
      description,
      siteName: siteTitle,
      locale,
      ...(item.image ? { images: [{ url: item.image, alt: title }] } : {}),
    },
    twitter: {
      card: item.image ? "summary_large_image" : "summary",
      title,
      description,
      ...(item.image ? { images: [item.image] } : {}),
    },
  };
}

export default async function FeaturePage({ params }: Props) {
  const { locale, slug: rawSlug } = await params;
  const slug = decodeURIComponent(rawSlug);

  const data = await loadWebsiteData();
  const item = findFeature(data?.sections, slug);
  const siteTitle = localized(data?.settings?.[0]?.title, locale) || "CEO App";

  if (!item) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-4xl font-extrabold tracking-tight">404</h1>
        <p className="mt-2 text-lg text-muted-foreground">Feature not found</p>
        <Link
          href={`/${locale}`}
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
          Back to Home
        </Link>
      </div>
    );
  }

  return (
    <article className="min-h-[80vh] bg-background py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        {/* Navigation Breadcrumb */}
        <div className="border-b pb-4 flex items-center justify-between">
          <Link
            href={`/${locale}`}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" />
            <span>{siteTitle}</span>
          </Link>
        </div>

        <header className="space-y-6">
          {item.image && (
            <div className="w-20 h-20 rounded-2xl overflow-hidden border bg-muted flex items-center justify-center">
              <Image
                src={item.image}
                alt={item.title || slug}
                width={80}
                height={80}
                className="w-full h-full object-cover"
              />
            </div>
          )}
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
            {item.title || slug}
          </h1>
        </header>

        {item.description ? (
          <p className="text-base sm:text-lg text-foreground/80 leading-relaxed whitespace-pre-line">
            {item.description}
          </p>
        ) : (
          <p className="text-muted-foreground italic">No content available.</p>
        )}
      </div>
    </article>
  );
}

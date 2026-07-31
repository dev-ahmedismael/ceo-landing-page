"use client";

import React from "react";
import { useParams } from "next/navigation";
import { useLocale } from "next-intl";
import { useAppStore } from "@/providers/StoreProvider";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";

export default function CustomPage() {
  const locale = useLocale();
  const params = useParams();
  const slug = params?.slug as string;

  const pages = useAppStore((state) => state.pages);
  const siteTitle = useAppStore((state) => state.settings?.[0]?.title?.[locale] || "CEO App");

  const page = pages.find((p) => p.slug === slug);

  if (!page) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-4xl font-extrabold tracking-tight">404</h1>
        <p className="mt-2 text-lg text-muted-foreground">Page not found</p>
        <Link
          href={`/${locale}`}
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </div>
    );
  }

  const title = page.title?.[locale] || page.title?.["en"] || page.slug;
  const description = page.description?.[locale] || page.description?.["en"] || "";

  return (
    <article className="min-h-[80vh] bg-background py-16 px-4 sm:px-6 lg:px-8">
      <div className="px-5 space-y-8">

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

        {/* Page Title */}
        <header className="space-y-4">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-foreground leading-tight">
            {title}
          </h1>
        </header>

        {/* Localized WYSIWYG Description HTML */}
        {description ? (
          <div
            className="prose dark:prose-invert no-scrollbar   text-base sm:text-lg text-foreground/80 leading-relaxed space-y-6 break-words overflow-x-auto"
            dangerouslySetInnerHTML={{ __html: description }}
          />
        ) : (
          <p className="text-muted-foreground italic">No content available.</p>
        )}

      </div>
    </article>
  );
}

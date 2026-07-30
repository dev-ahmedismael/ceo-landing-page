"use client";

import React from "react";
import { useLocale } from "next-intl";
import { useAppStore } from "@/providers/StoreProvider";

export default function Header() {
    const locale = useLocale();
    const sections = useAppStore((state) => state.sections);

    // Find the header section
    const headerSection = sections.find((s) => s.type === "header");
    const content = headerSection?.content;

    if (!headerSection) {
        return null;
    }

    const title = typeof content?.title === "string" 
      ? content.title 
      : (content?.title?.[locale] || content?.title?.["en"] || "");

    const description = typeof content?.description === "string" 
      ? content.description 
      : (content?.description?.[locale] || content?.description?.["en"] || "");

    const imageUrl = content?.image;

    return (
        <div className="relative overflow-hidden bg-primary/5 border-b py-24 px-4 sm:px-6 lg:px-8 min-h-[calc(100vh-64px)] flex items-center justify-center">
            <div className="max-w-4xl mx-auto flex flex-col items-center text-center space-y-8">

                {/* Image above the text, centered */}
                {imageUrl && (
                    <div className="w-full max-w-2xl  ">
                        <img
                            src={imageUrl}
                            alt={title}
                            className="w-full h-64 sm:h-80 md:h-96 object-fill"
                        />
                    </div>
                )}

                {/* Localized Title */}
                {title && (
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-foreground max-w-3xl leading-tight">
                        {title}
                    </h1>
                )}

                {/* Localized Description */}
                {description && (
                    <p className="max-w-2xl text-lg sm:text-xl text-muted-foreground leading-relaxed">
                        {description}
                    </p>
                )}

            </div>
        </div>
    );
}
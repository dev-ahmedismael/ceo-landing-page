"use client";

import React from "react";
import { useLocale } from "next-intl";
import { SectionResource } from "@/actions/website/customiztion.actions";

interface SectionProps {
  section: SectionResource;
}

export default function Section({ section }: SectionProps) {
  const locale = useLocale();
  const content = section.content;

  if (!content) return null;

  const title = typeof content.title === "string"
    ? content.title
    : (content.title?.[locale] || content.title?.["en"] || "");

  const description = typeof content.description === "string"
    ? content.description
    : (content.description?.[locale] || content.description?.["en"] || "");

  const imageUrl = content.image;
  const alignment = content.text_alignment || "left";
  const layout = content.layout || "text-left-image-right";

  const getAlignmentClass = () => {
    if (alignment === "center") return "text-center items-center justify-center";
    if (alignment === "right") return "text-right items-end justify-end";
    return "text-left items-start justify-start";
  };

  const renderTextContent = () => (
    <div className={`flex flex-col space-y-4 flex-1 ${getAlignmentClass()}`}>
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
  );

  const renderImageContent = () => {
    if (!imageUrl) return null;
    return (
      <div className="flex-1 w-full max-w-xl overflow-hidden rounded-2xl shadow-lg border">
        <img
          src={imageUrl}
          alt={title || "Section image"}
          className="w-full h-auto object-cover max-h-[400px] hover:scale-102 transition-transform duration-300"
        />
      </div>
    );
  };

  // Determine layout class/wrapper
  const getLayoutClasses = () => {
    switch (layout) {
      case "text-right-image-left":
        return "flex-col lg:flex-row-reverse";
      case "text-top-image-bottom":
        return "flex-col items-center text-center";
      case "text-bottom-image-top":
        return "flex-col-reverse items-center text-center";
      case "text-left-image-right":
      default:
        return "flex-col lg:flex-row";
    }
  };

  return (
    <section className="py-16 px-4 sm:px-6 lg:px-8 border-b bg-background">
      <div className="max-w-7xl mx-auto">
        <div className={`flex gap-12 items-center ${getLayoutClasses()}`}>
          {/* Top/Left positioning handles image first if layout demands it */}
          {layout === "text-bottom-image-top" && renderImageContent()}
          {layout === "text-right-image-left" && renderImageContent()}
          
          {renderTextContent()}

          {layout === "text-left-image-right" && renderImageContent()}
          {layout === "text-top-image-bottom" && renderImageContent()}
        </div>
      </div>
    </section>
  );
}
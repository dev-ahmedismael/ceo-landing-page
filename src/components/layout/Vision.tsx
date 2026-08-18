"use client";

import React, { useEffect, useState } from "react";
import { useLocale } from "next-intl";
import { useAppStore } from "@/providers/StoreProvider";
import { getVision, VisionResource } from "@/actions/company-spirit/vision.actions";
import { Loader2 } from "lucide-react";
import Image from "next/image";
import CountdownTimer from "./CountdownTimer";

export default function Vision() {
    const locale = useLocale();
    const tenantId = useAppStore((state) => state.tenant_id);

    const [vision, setVision] = useState<VisionResource | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchVision = async () => {
            try {
                setLoading(true);
                const res = await getVision(tenantId);
                if (res.success && res.data?.data) {
                    setVision(res.data.data);
                }
            } catch (error) {
                console.error("Failed to load vision:", error);
            } finally {
                setLoading(false);
            }
        };

        if (tenantId) {
            fetchVision();
        } else {
            setLoading(false);
        }
    }, [tenantId]);

    if (loading) {
        return (
            <div className="py-20 flex justify-center items-center w-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!vision) return null;

    // Resolve localized text
    const title = vision.title_localized || vision.title?.[locale as "ar" | "en"] || vision.title?.["en"] || "";
    const description = vision.description_localized || vision.description?.[locale as "ar" | "en"] || vision.description?.["en"] || "";
    const imageUrl = vision.media_url;

    return (
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-b bg-background">
            <div className="max-w-4xl mx-auto flex flex-col items-center text-center space-y-8">

                {/* Image centered */}
                {imageUrl && (
                    <div className="w-full max-w-2xl overflow-hidden flex justify-center items-center ">
                        <Image
                            src={imageUrl}
                            alt={title || "Company Vision"}
                            className="w-30 h-auto object-fill"
                            width={500}
                            height={500}
                        />
                    </div>
                )}

                {/* Title */}
                {title && (
                    <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
                        {title}
                    </h2>
                )}

                {/* Description rendered as HTML (Rich Text/WYSIWYG editor output) */}
                {description && (
                    <div
                        className="prose max-w-2xl text-lg text-muted-foreground leading-relaxed mx-auto"
                        dangerouslySetInnerHTML={{ __html: description }}
                    />
                )}

                {vision.end_date && <CountdownTimer endDate={vision.end_date} />}

            </div>
        </section>
    );
}

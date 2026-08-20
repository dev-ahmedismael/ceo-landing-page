"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import {
    getSubscribers,
    SubscriberResource,
} from "@/actions/common/subscribers.actions";
import {
    Carousel as UiCarousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";

const PLACEHOLDER_LOGO = "/images/subscriber-placeholder.svg";

function nameOf(subscriber: SubscriberResource, locale: string): string {
    if (subscriber.name_localized) return subscriber.name_localized;

    const { name } = subscriber;
    if (typeof name === "string") return name;
    if (name && typeof name === "object") {
        return name[locale] ?? Object.values(name).find(Boolean) ?? "";
    }

    return "";
}

export default function Subscribers() {
    const t = useTranslations("sections");
    const locale = useLocale();

    const [subscribers, setSubscribers] = useState<SubscriberResource[]>([]);
    const [loading, setLoading] = useState(true);
    // Subscribers whose logo URL failed to load, so they fall back to the
    // placeholder just like the ones that never uploaded a logo.
    const [brokenLogos, setBrokenLogos] = useState<Record<string, boolean>>({});

    // Unmount-only cancellation via a ref, matching Team: an effect-cleanup
    // guard would discard the in-flight response on a re-render and leave the
    // section permanently empty.
    const mounted = useRef(true);
    useEffect(() => {
        mounted.current = true;

        return () => {
            mounted.current = false;
        };
    }, []);

    // `loading` already starts true, so nothing is set synchronously in the
    // effect body (which the React compiler flags as a cascading render).
    useEffect(() => {
        (async () => {
            try {
                const res = await getSubscribers();
                if (!mounted.current) return;

                if (res.success && res.data?.data) {
                    setSubscribers(res.data.data);
                }
            } catch (error) {
                console.error("Failed to load subscribers:", error);
            } finally {
                if (mounted.current) setLoading(false);
            }
        })();
    }, []);

    if (loading) {
        return (
            <div className="py-20 flex justify-center items-center w-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!subscribers.length) return null;

    return (
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-b bg-background/50">
            <div className="max-w-7xl mx-auto space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-4">
                    <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                        {t("subscribers")}
                    </h2>
                </div>

                <div className="px-12 relative max-w-6xl mx-auto">
                    <UiCarousel
                        opts={{ align: "start", loop: subscribers.length > 4 }}
                        className="w-full"
                    >
                        <CarouselContent>
                            {subscribers.map((subscriber) => {
                                const name = nameOf(subscriber, locale);
                                const logo =
                                    subscriber.logo_url && !brokenLogos[subscriber.id]
                                        ? subscriber.logo_url
                                        : PLACEHOLDER_LOGO;

                                return (
                                    <CarouselItem
                                        key={subscriber.id}
                                        className="basis-1/2 sm:basis-1/3 md:basis-1/4 lg:basis-1/5"
                                    >
                                        <div className="flex flex-col items-center text-center gap-4 px-4 py-6">
                                            <Image
                                                src={logo}
                                                alt={name}
                                                width={120}
                                                height={80}
                                                unoptimized={logo === PLACEHOLDER_LOGO}
                                                onError={() =>
                                                    setBrokenLogos((prev) => ({
                                                        ...prev,
                                                        [subscriber.id]: true,
                                                    }))
                                                }
                                                className="h-20 w-auto max-w-[120px] object-contain"
                                            />
                                            {name && (
                                                <p className="text-sm font-medium text-muted-foreground line-clamp-1">
                                                    {name}
                                                </p>
                                            )}
                                        </div>
                                    </CarouselItem>
                                );
                            })}
                        </CarouselContent>
                        <CarouselPrevious />
                        <CarouselNext />
                    </UiCarousel>
                </div>
            </div>
        </section>
    );
}

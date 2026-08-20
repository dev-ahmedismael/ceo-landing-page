"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Loader2 } from "lucide-react";

import { useAppStore } from "@/providers/StoreProvider";
import {
    getPublicTeam,
    TeamMemberResource,
} from "@/actions/workspace/user.actions";
import {
    Carousel as UiCarousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";

function initialsOf(name: string): string {
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();
}

export default function Team() {
    const t = useTranslations("sections");
    const tenantId = useAppStore((state) => state.tenant_id);

    const [members, setMembers] = useState<TeamMemberResource[]>([]);
    const [loading, setLoading] = useState(true);

    // Cancellation is deliberately tied to unmount only, via a ref, rather
    // than to the effect's cleanup. The store's tenant_id arrives populated on
    // the first render and then briefly flips to undefined while the client
    // store hydrates; an effect-cleanup guard keyed on [tenantId] fires on
    // that flip and discards the in-flight response, leaving the section
    // permanently empty. Sibling sections survive it by not cancelling at all.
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
        if (!tenantId) return;

        (async () => {
            try {
                const res = await getPublicTeam(tenantId);
                if (!mounted.current) return;

                if (res.success && res.data?.data) {
                    setMembers(res.data.data);
                }
            } catch (error) {
                console.error("Failed to load team:", error);
            } finally {
                if (mounted.current) setLoading(false);
            }
        })();
    }, [tenantId]);

    // Gated on tenantId too: when the store's tenant_id flips to undefined
    // mid-hydration there is no fetch in flight to wait for, and a spinner
    // keyed on `loading` alone would never clear.
    if (loading && tenantId) {
        return (
            <div className="py-20 flex justify-center items-center w-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    // The API returns leaders first (owner / super-admin), employees after.
    const leaders = members.filter((member) => member.is_leader);
    const employees = members.filter((member) => !member.is_leader);

    if (!members.length) return null;

    return (
        <section className="py-16 px-4 sm:px-6 lg:px-8 border-b bg-background/50">
            <div className="max-w-7xl mx-auto space-y-12">
                <div className="text-center max-w-3xl mx-auto space-y-4">
                    <h2 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                        {t("team")}
                    </h2>
                </div>

                {leaders.length > 0 && (
                    <div className="flex flex-wrap justify-center gap-8 max-w-6xl mx-auto">
                        {leaders.map((leader) => (
                            <div
                                key={leader.id}
                                className="flex flex-col items-center text-center gap-4 p-8 rounded-2xl border bg-card w-full max-w-sm"
                            >
                                {leader.avatar ? (
                                    <Image
                                        src={leader.avatar}
                                        alt={leader.full_name}
                                        width={112}
                                        height={112}
                                        className="w-28 h-28 rounded-full object-cover ring-4 ring-primary/20"
                                    />
                                ) : (
                                    <div className="w-28 h-28 rounded-full bg-primary/10 text-primary flex items-center justify-center text-3xl font-extrabold ring-4 ring-primary/20">
                                        {initialsOf(leader.full_name)}
                                    </div>
                                )}
                                <div className="space-y-1">
                                    <h3 className="text-xl font-bold text-foreground">
                                        {leader.full_name}
                                    </h3>
                                    {leader.position && (
                                        <p className="text-sm text-muted-foreground">
                                            {leader.position}
                                        </p>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {employees.length > 0 && (
                    <div className="px-12 relative max-w-6xl mx-auto">
                        <UiCarousel
                            opts={{ align: "start", loop: employees.length > 3 }}
                            className="w-full"
                        >
                            <CarouselContent>
                                {employees.map((member) => (
                                    <CarouselItem
                                        key={member.id}
                                        className="basis-full sm:basis-1/2 md:basis-1/3 lg:basis-1/4"
                                    >
                                        <div className="p-1">
                                            <div className="flex flex-col items-center text-center gap-4 p-6 rounded-xl border bg-card">
                                                {member.avatar ? (
                                                    <Image
                                                        src={member.avatar}
                                                        alt={member.full_name}
                                                        width={80}
                                                        height={80}
                                                        className="w-20 h-20 rounded-full object-cover shrink-0"
                                                    />
                                                ) : (
                                                    <div className="w-20 h-20 rounded-full bg-primary/5 text-primary flex items-center justify-center text-xl font-bold shrink-0">
                                                        {initialsOf(member.full_name)}
                                                    </div>
                                                )}
                                                <div className="space-y-1">
                                                    <h3 className="text-base font-semibold text-foreground">
                                                        {member.full_name}
                                                    </h3>
                                                    {member.position && (
                                                        <p className="text-sm text-muted-foreground">
                                                            {member.position}
                                                        </p>
                                                    )}
                                                </div>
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

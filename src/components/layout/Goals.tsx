"use client";

import React, { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { useAppStore } from "@/providers/StoreProvider";
import { getGoals, GoalResource } from "@/actions/company-spirit/goal.actions";
import { Loader2, Target } from "lucide-react";
import Image from "next/image";
import CountdownTimer from "./CountdownTimer";

export default function Goals() {
    const locale = useLocale();
    const t = useTranslations("sections");
    const tenantId = useAppStore((state) => state.tenant_id);

    const [goals, setGoals] = useState<GoalResource[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchGoals = async () => {
            try {
                setLoading(true);
                const res = await getGoals(tenantId);
                if (res.success && res.data?.data) {
                    setGoals(res.data.data);
                }
            } catch (error) {
                console.error("Failed to load goals:", error);
            } finally {
                setLoading(false);
            }
        };

        if (tenantId) {
            fetchGoals();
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

    if (!goals.length) return null;

    return (
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-b bg-background">
            <div className="max-w-6xl mx-auto flex flex-col items-center text-center space-y-12">
                <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
                    {t("goals")}
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full">
                    {goals.map((goal) => {
                        const title = goal.title_localized || goal.title?.[locale as "ar" | "en"] || goal.title?.["en"] || "";
                        const description = goal.description_localized || goal.description?.[locale as "ar" | "en"] || goal.description?.["en"] || "";

                        return (
                            <div key={goal.id} className="flex flex-col items-center text-center space-y-4 p-6 rounded-lg border bg-card">
                                {goal.media_url ? (
                                    <div className="w-16 h-16 flex items-center justify-center">
                                        <Image
                                            src={goal.media_url}
                                            alt={title}
                                            width={64}
                                            height={64}
                                            className="w-16 h-16 object-contain"
                                        />
                                    </div>
                                ) : (
                                    <div className="w-16 h-16 rounded-full bg-primary/5 text-primary flex items-center justify-center">
                                        <Target className="w-8 h-8" />
                                    </div>
                                )}

                                {title && (
                                    <h3 className="text-lg font-semibold text-foreground">
                                        {title}
                                    </h3>
                                )}

                                {description && (
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        {description}
                                    </p>
                                )}

                                {goal.end_date && <CountdownTimer endDate={goal.end_date} />}
                            </div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

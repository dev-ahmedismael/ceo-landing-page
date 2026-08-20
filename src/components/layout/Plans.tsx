"use client";

import React, { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getPlans, PlanResource } from "@/actions/common/plans.actions";
import { Loader2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Plans() {
  const locale = useLocale();
  const t = useTranslations();

  const [plans, setPlans] = useState<PlanResource[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        setLoading(true);
        const res = await getPlans();
        console.log("Plans API Response:", res);
        if (res.success && res.data?.data) {
          setPlans(res.data.data);
        } else {
          console.error("Failed to load plans res:", res);
        }
      } catch (error) {
        console.error("Failed to load plans:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  if (loading) {
    return (
      <div className="py-20 flex justify-center items-center w-full">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (plans.length === 0) return null;

  const subscriptionUrl = process.env.NEXT_PUBLIC_SUBSCRIPTIONS_URL || "http://localhost:3002";

  const getCurrencySymbol = (currency: any) => {
    if (typeof currency === "object" && currency?.symbol) {
      return currency.symbol;
    }
    const code = typeof currency === "object" && currency ? currency.code : String(currency || "SAR");
    const symbols: Record<string, string> = {
      SAR: locale === "ar" ? "ر.س" : "SR",
      USD: "$",
      EUR: "€",
      GBP: "£",
      AED: locale === "ar" ? "د.إ" : "AED",
      KWD: locale === "ar" ? "د.ك" : "KWD",
    };
    return symbols[code.toUpperCase()] || code;
  };

  return (
    <section className="py-24 px-4 sm:px-6 lg:px-8 border-b bg-background relative overflow-hidden">
      {/* Background Decorative Gradients */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-primary/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto space-y-16 relative z-10">
        
        {/* Title */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            {t("sections.plans") || "Pricing Plans"}
          </h2>
          <p className="text-lg text-muted-foreground">
            {t("plans.description") || "Choose the perfect plan for your business operations and grow scale-ready."}
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto items-stretch">
          {plans.map((plan) => {
            const isFeatured = plan.slug === "premium" || plan.slug === "pro";
            return (
              <div
                key={plan.id}
                className={`relative flex flex-col p-8 bg-card border rounded-3xl transition-all duration-300 hover:-translate-y-1 ${
                  isFeatured
                    ? "ring-2 ring-primary bg-gradient-to-b from-primary/[0.03] to-primary/[0.08] shadow-md hover:shadow-xl"
                    : "shadow-sm hover:shadow-md"
                }`}
              >
                {/* Featured Badge */}
                {isFeatured && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-primary text-primary-foreground text-xs font-semibold rounded-full tracking-wider uppercase">
                    {locale === "ar" ? "الأكثر شعبية" : "Most Popular"}
                  </span>
                )}

                {/* Plan Header */}
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-foreground capitalize">
                    {plan.name}
                  </h3>
                  {plan.description && (
                    <p className="mt-2 text-sm text-muted-foreground min-h-[40px]">
                      {plan.description}
                    </p>
                  )}
                  <div className="mt-6 flex items-baseline gap-1">
                    {plan.is_free ? (
                      <span className="text-4xl font-extrabold tracking-tight text-foreground">
                        {t("plans.free") || "Free"}
                      </span>
                    ) : (
                      <>
                        {plan.price_before_discount != null && plan.price_before_discount > plan.price && (
                          <span className="text-lg font-semibold text-muted-foreground/70 line-through self-start mt-1">
                            {getCurrencySymbol(plan.currency)}
                            {plan.price_before_discount}
                          </span>
                        )}
                        <span className="text-2xl font-bold text-foreground/80 self-start mt-1">
                          {getCurrencySymbol(plan.currency)}
                        </span>
                        <span className="text-4xl font-extrabold tracking-tight text-foreground">
                          {plan.price}
                        </span>
                        <span className="text-sm font-semibold text-muted-foreground">
                          {t("plans.month") || "/ month"}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                {/* Features List */}
                <ul className="space-y-4 mb-8 flex-1 border-t pt-6">
                  {plan.features?.map((feature) => (
                    <li key={feature.id} className="flex items-start gap-3">
                      <div className="mt-0.5 rounded-full bg-primary/10 p-0.5 text-primary">
                        <Check className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <span className="text-sm font-medium text-foreground">
                          {feature.type !== "toggle"
                            ? locale === "ar"
                              ? `حتى ${feature.value} ${feature.name}`
                              : `Up to ${feature.value} ${feature.name}`
                            : feature.name}
                        </span>
                        {feature.description && (
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {feature.description}
                          </p>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>

                {/* CTA Button */}
                <Button className="w-full rounded-2xl py-6 font-semibold" variant={isFeatured ? "default" : "outline"}>
                  <a href={`${subscriptionUrl}/${locale}?plan=${plan.slug}`} className="w-full text-center">
                    {plan.is_free ? (t("plans.get_started") || "Get Started") : (t("plans.choose_plan") || "Choose Plan")}
                  </a>
                </Button>

              </div>
            );
          })}
        </div>

      </div>
    </section>
  );
}

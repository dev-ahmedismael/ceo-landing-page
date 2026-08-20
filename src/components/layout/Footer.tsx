"use client";

import React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useAppStore } from "@/providers/StoreProvider";
import { Smartphone, Play, Apple, BadgeCheck } from "lucide-react";

export default function Footer() {
    const t = useTranslations();
    const locale = useLocale();

    const settings = useAppStore((state) => state.settings);
    const pages = useAppStore((state) => state.pages);
    const isVerified = useAppStore((state) => state.isVerified);

    const setting = settings?.[0];
    const logoUrl = setting?.logo_url;
    const siteTitle = setting?.title?.[locale] || setting?.title?.["en"] || "CEO App";
    const siteDescription = setting?.description?.[locale] || setting?.description?.["en"] || "";

    const authUrl = process.env.NEXT_PUBLIC_AUTH_URL || "http://localhost:3001";

    const showAppsSection = !!(setting?.appstore_link || setting?.playstore_link);

    return (
        <footer className="w-full   bg-primary/5 text-card-foreground">
            <div className="max-w-7xl mx-auto px-4 py-12 md:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">

                    {/* Column 1: Logo and Name */}
                    <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            {logoUrl ? (
                                <img
                                    src={logoUrl}
                                    alt={siteTitle}
                                    className="h-8 w-8 object-contain rounded"
                                />
                            ) : (
                                <div className="h-8 w-8 rounded bg-primary flex items-center justify-center text-primary-foreground font-bold text-sm">
                                    C
                                </div>
                            )}
                            <span className="font-bold text-lg tracking-tight">{siteTitle}</span>
                        </div>
                        {siteDescription && (
                            <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">
                                {siteDescription}
                            </p>
                        )}
                    </div>

                    {/* Column 2: Pages */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm tracking-wider uppercase text-muted-foreground">
                            {t("routes.pages") || "Pages"}
                        </h3>
                        <ul className="space-y-2">
                            {pages.map((page) => {
                                const pageTitle = page.title?.[locale] || page.title?.[Object.keys(page.title)[0]] || page.slug;
                                return (
                                    <li key={page.id}>
                                        <a
                                            href={`/${locale}/${page.slug}`}
                                            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                                        >
                                            {pageTitle}
                                        </a>
                                    </li>
                                );
                            })}
                            {pages.length === 0 && (
                                <li className="text-sm text-muted-foreground italic">
                                    {t("pages.no_pages") || "No pages available"}
                                </li>
                            )}
                        </ul>
                    </div>

                    {/* Column 3: Auth Links */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm tracking-wider uppercase text-muted-foreground">
                            {t("common.account") || "Account"}
                        </h3>
                        <ul className="space-y-2">
                            <li>
                                <a
                                    href={`${process.env.NEXT_PUBLIC_AUTH_URL}/${locale}/login`}
                                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    {t("common.login") || "Login"}
                                </a>
                            </li>
                            <li>
                                <a
                                    href={`${process.env.NEXT_PUBLIC_AUTH_URL}/${locale}/register`}
                                    className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                                >
                                    {t("common.register") || "Register"}
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Column 4: App Stores */}
                    <div className="space-y-4">
                        <h3 className="font-semibold text-sm tracking-wider uppercase text-muted-foreground">
                            {t("common.download_app") || "Download App"}
                        </h3>
                        {showAppsSection ? (
                            <div className="flex flex-col gap-2">
                                {setting?.playstore_link && (
                                    <a
                                        href={setting.playstore_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-block transition-transform hover:scale-102"
                                    >
                                        <img
                                            src="https://upload.wikimedia.org/wikipedia/commons/7/78/Google_Play_Store_badge_EN.svg"
                                            alt="Get it on Google Play"
                                            className="h-10 w-auto"
                                        />
                                    </a>
                                )}
                                {setting?.appstore_link && (
                                    <a
                                        href={setting.appstore_link}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-block transition-transform hover:scale-102"
                                    >
                                        <img
                                            src="https://upload.wikimedia.org/wikipedia/commons/3/3c/Download_on_the_App_Store_Badge.svg"
                                            alt="Download on the App Store"
                                            className="h-10 w-auto"
                                        />
                                    </a>
                                )}
                            </div>
                        ) : (
                            <p className="text-sm text-muted-foreground italic">
                                {t("common.coming_soon") || "Coming soon"}
                            </p>
                        )}
                    </div>

                </div>

                {/* Footer Bottom: verified badge, then copyright */}
                <div className="mt-12 pt-8 border-t flex flex-col items-center justify-center gap-2">
                    {isVerified && (
                        <span className="flex items-center gap-1.5 text-xs font-medium text-primary">
                            <BadgeCheck className="h-4 w-4" />
                            {t("common.verified_badge") || "Verified by CEO APP"}
                        </span>
                    )}
                    <p className="text-xs text-muted-foreground text-center">
                        &copy; {new Date().getFullYear()} {siteTitle}. {t("common.all_rights_reserved") || "All rights reserved."}
                    </p>
                </div>
            </div>
        </footer>
    );
}
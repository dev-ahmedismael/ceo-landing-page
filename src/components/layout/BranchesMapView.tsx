"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
    MapContainer,
    TileLayer,
    Marker,
    Popup,
    useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Loader2, MapPin } from "lucide-react";
import {
    getPublicBranches,
    BranchResource,
} from "@/actions/company-spirit/branch.actions";

const DEFAULT_CENTER: [number, number] = [24.7136, 46.6753];

const branchIcon = L.divIcon({
    className: "",
    html: `<div style="width:28px;height:28px;border-radius:9999px;background:var(--primary,#2563eb);border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.35);"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -28],
});

function branchName(branch: BranchResource, locale: string) {
    return (
        branch.name_localized ||
        branch.name?.[locale] ||
        Object.values(branch.name ?? {})[0] ||
        branch.code ||
        `#${branch.id}`
    );
}

/** Fits the viewport to every branch once, the first time they arrive. */
function FitBounds({ positions }: { positions: [number, number][] }) {
    const map = useMap();
    const hasFitRef = useRef(false);

    useEffect(() => {
        if (hasFitRef.current || positions.length === 0) return;
        hasFitRef.current = true;
        if (positions.length === 1) {
            map.setView(positions[0], 13);
            return;
        }
        map.fitBounds(positions, { padding: [32, 32] });
    }, [map, positions]);

    return null;
}

export default function BranchesMapView() {
    const locale = useLocale();
    const t = useTranslations("sections");

    const [branches, setBranches] = useState<BranchResource[]>([]);
    const [loading, setLoading] = useState(true);

    // The tenant is resolved server-side from the visited domain by the api
    // interceptor, so no tenant id is needed here. (The store's tenant_id is
    // not usable: this section is loaded lazily and mounts after the website
    // store has already been reset.)
    useEffect(() => {
        let cancelled = false;

        (async () => {
            try {
                const res = await getPublicBranches();
                if (cancelled) return;
                if (res.success && res.data?.data) {
                    // Only branches with coordinates can be placed on the map.
                    setBranches(
                        res.data.data.filter(
                            (branch) => branch.latitude && branch.longitude
                        )
                    );
                }
            } catch (error) {
                console.error("Failed to load branches:", error);
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, []);

    const positions = useMemo<[number, number][]>(
        () =>
            branches.map((branch) => [
                Number(branch.latitude),
                Number(branch.longitude),
            ]),
        [branches]
    );

    if (loading) {
        return (
            <div className="py-20 flex justify-center items-center w-full">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!branches.length) return null;

    return (
        <section className="py-20 px-4 sm:px-6 lg:px-8 border-b bg-background">
            <div className="max-w-6xl mx-auto flex flex-col items-center text-center space-y-12">
                <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
                    {t("branches_map")}
                </h2>

                <MapContainer
                    center={positions[0] ?? DEFAULT_CENTER}
                    zoom={10}
                    scrollWheelZoom={false}
                    className="h-96 w-full rounded-xl z-0"
                >
                    <TileLayer
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        attribution="CEO"
                    />
                    <FitBounds positions={positions} />
                    {branches.map((branch) => (
                        <Marker
                            key={branch.id}
                            position={[Number(branch.latitude), Number(branch.longitude)]}
                            icon={branchIcon}
                        >
                            <Popup>
                                <p className="font-medium">{branchName(branch, locale)}</p>
                                {branch.full_address && (
                                    <p className="text-sm">{branch.full_address}</p>
                                )}
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                    {branches.map((branch) => (
                        <div
                            key={branch.id}
                            className="flex items-start gap-3 p-6 rounded-lg border bg-card text-start"
                        >
                            <MapPin className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                            <div>
                                <h3 className="text-base font-semibold text-foreground">
                                    {branchName(branch, locale)}
                                </h3>
                                {branch.full_address && (
                                    <p className="text-sm text-muted-foreground leading-relaxed">
                                        {branch.full_address}
                                    </p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

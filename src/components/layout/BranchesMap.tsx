"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

// Leaflet touches `window` on import, so the map is client-only.
const BranchesMapView = dynamic(() => import("./BranchesMapView"), {
    ssr: false,
    loading: () => (
        <div className="py-20 flex justify-center items-center w-full">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
    ),
});

export default function BranchesMap() {
    return <BranchesMapView />;
}

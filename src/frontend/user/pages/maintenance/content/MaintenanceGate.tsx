"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isMaintenanceBypassed, useMaintenanceStatus } from "../hook/useMaintenance";

const MAINTENANCE_PATH = "/maintenance";

export default function MaintenanceGate({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const router = useRouter();
    const { isUnderMaintenance, isFetched } = useMaintenanceStatus();

    // MaintenanceGate lives in the root layout and never remounts on
    // client-side navigation, so the bypass flag can't be cached in state
    // from a one-time effect — read localStorage directly on every render.
    // Deferring this to a useEffect created a race: unlocking on /maintenance
    // and calling router.replace("/") re-renders this component with the
    // OLD isBypassed value still in state, and the redirect effect below
    // fires off that stale value in the same commit before a state-updating
    // effect could ever catch up — bouncing straight back to /maintenance.
    const isBypassed = isMaintenanceBypassed();

    const isOnMaintenancePage = pathname === MAINTENANCE_PATH;
    const shouldBlock = isFetched && isUnderMaintenance && !isOnMaintenancePage && !isBypassed;

    useEffect(() => {
        if (shouldBlock) {
            router.replace(MAINTENANCE_PATH);
        }
    }, [shouldBlock, router]);

    if (shouldBlock) {
        return null;
    }

    return <>{children}</>;
}

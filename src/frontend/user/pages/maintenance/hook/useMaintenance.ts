import { useEffect, useState } from "react";
import { useApiQuery } from "@/frontend/both/api/hook/UseApiQuery";
import Maintenance from "../service/Maintenance";
import { MaintenanceCountdown } from "../type/Maintenance";
import { MAINTENANCE_BYPASS_PASSWORD, MAINTENANCE_BYPASS_STORAGE_KEY } from "../constant/Maintenance";

const getTimeLeft = (target: string | null): MaintenanceCountdown => {
    if (!target) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: false };
    }

    const diff = new Date(target).getTime() - Date.now();

    if (diff <= 0) {
        return { days: 0, hours: 0, minutes: 0, seconds: 0, isComplete: true };
    }

    return {
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        isComplete: false,
    };
};

export const useMaintenanceCountdown = (estimatedEndTime: string | null) => {
    const [countdown, setCountdown] = useState<MaintenanceCountdown>(() =>
        getTimeLeft(estimatedEndTime)
    );

    useEffect(() => {
        setCountdown(getTimeLeft(estimatedEndTime));
        const interval = setInterval(() => {
            setCountdown(getTimeLeft(estimatedEndTime));
        }, 1000);

        return () => clearInterval(interval);
    }, [estimatedEndTime]);

    return countdown;
};

export const isMaintenanceBypassed = () => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem(MAINTENANCE_BYPASS_STORAGE_KEY) === "true";
};

export const useMaintenanceBypass = () => {
    const [isBypassed, setIsBypassed] = useState(false);
    const [error, setError] = useState(false);

    useEffect(() => {
        setIsBypassed(isMaintenanceBypassed());
    }, []);

    const unlock = (password: string) => {
        if (password === MAINTENANCE_BYPASS_PASSWORD) {
            window.localStorage.setItem(MAINTENANCE_BYPASS_STORAGE_KEY, "true");
            setIsBypassed(true);
            setError(false);
            return true;
        }
        setError(true);
        return false;
    };

    return { isBypassed, unlock, error };
};

export const useMaintenanceStatus = () => {
    const query = useApiQuery(["maintenance-status"], Maintenance.getStatus, {
        refetchInterval: 30000,
        refetchOnWindowFocus: true,
        retry: false,
    });
    console.log(query,'query')

    const control = query.data?.data;

    return {
        ...query,
        isUnderMaintenance: control?.CTLTEXT === "Y",
        estimatedEndTime: control?.UPTIME ?? null,
    };
};

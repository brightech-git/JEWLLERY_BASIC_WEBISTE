"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { NavItem } from "../types";

interface UseBottomNavigationOptions {
    items: NavItem[];
    onNavigate?: (item: NavItem) => void;
}

interface UseBottomNavigationReturn {
    activeId: string | null;
    isItemActive: (item: NavItem) => boolean;
    navigate: (item: NavItem) => void;
}

function matchesPath(pathname: string, href: string): boolean {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
}

export function useBottomNavigation({
    items,
    onNavigate,
}: UseBottomNavigationOptions): UseBottomNavigationReturn {
    const pathname = usePathname();
    const router = useRouter();

    const isItemActive = useCallback(
        (item: NavItem) => matchesPath(pathname, item.href),
        [pathname]
    );

    const activeId = useMemo(() => {
        const active = items.find(isItemActive);
        return active?.id ?? null;
    }, [items, isItemActive]);

    const navigate = useCallback(
        (item: NavItem) => {
            if (item.disabled) return;
            router.push(item.href);
            onNavigate?.(item);
        },
        [router, onNavigate]
    );

    return { activeId, isItemActive, navigate };
}

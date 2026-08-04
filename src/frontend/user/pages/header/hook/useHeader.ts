import { useMemo } from "react"
import { useApiQuery } from "@/frontend/both/api/hook/UseApiQuery"
import HeaderService from "../service/Header"
import { NAV_QUERY_KEY } from "../constant/Header"
import type { NavItem } from "../type/Header"

export const useHeaderNav = () => {
    const query = useApiQuery(NAV_QUERY_KEY, HeaderService.getNavItems, {
        // Nav items change rarely — keep them for the entire session.
        // staleTime: Infinity → never background-refetch.
        // gcTime: Infinity   → never evict from the in-memory cache.
        staleTime: Infinity,
        gcTime: Infinity,
    })

    const navItems = useMemo<NavItem[]>(() => {
        const data = query.data?.data ?? query.data ?? []
        return Array.isArray(data) ? data : []
    }, [query.data])

    return {
        navItems,
        isLoading: query.isLoading,
        isError: query.isError,
    }
}

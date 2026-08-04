import { useApiQuery } from "@/frontend/both/api/hook/UseApiQuery";
import Home from "../service/Home";
import { BANNER_QUERY_KEY } from "../constant/Home";
import { StoreBanner } from "../type/Home";
import { useMemo } from "react";

export const useActiveBanners = () => {
  const query = useApiQuery(BANNER_QUERY_KEY, Home.getActiveBanners);

  const banners = useMemo<StoreBanner[]>(() => {
    const data = query.data?.data ?? query.data ?? [];
    const rows = (Array.isArray(data) ? data : []) as StoreBanner[];
    return rows.slice().sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
  }, [query.data]);

  return { banners, isLoading: query.isLoading, isError: query.isError };
};

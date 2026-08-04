import { keepPreviousData } from "@tanstack/react-query";
import { useApiQuery } from "@/frontend/both/api/hook/UseApiQuery";
import Product from "../service/Products";
import type { ProductFilterParams, FilterQueryParams } from "../type/Products";

export const useGetFilteredProducts = (params?: ProductFilterParams) =>
    useApiQuery(
        ["products", params] as const,
        () => Product.getFilteredProducts(params),
        { placeholderData: keepPreviousData }
    );

export const useGetFilters = (params?: FilterQueryParams) =>
    useApiQuery(
        ["product-filters", params] as const,
        () => Product.getFilters(params)
    );

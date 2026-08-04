import { useApiQuery } from "@/frontend/admin/hooks/query/UseApiQuery";
import { productService } from "../service/productService";
import { ItemTagFilters, ItemTagResponse, PagedResponse } from "../type/Product";

export const useGetAllProducts = (filters: ItemTagFilters) =>
    useApiQuery<PagedResponse<ItemTagResponse>>(
        ["itemtag", filters],
        () => productService.getAll(filters),
    );

export const useGetProductByTagNo = (tagNo: string) =>
    useApiQuery<ItemTagResponse>(
        ["itemtag", tagNo],
        () => productService.getByTagNo(tagNo),
        { enabled: !!tagNo },
    );

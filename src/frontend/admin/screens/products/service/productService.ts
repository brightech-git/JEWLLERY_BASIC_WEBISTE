import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";
import { ApiResponse } from "@/frontend/admin/Response/ApiResponse";
import { ItemTagResponse, ItemTagFilters, PagedResponse } from "../type/Product";

const BASE = "/itemtag";

export const productService = {
    getAll: (filters: ItemTagFilters): Promise<ApiResponse<PagedResponse<ItemTagResponse>>> => {
        // Strip undefined values so axios doesn't send empty params
        const params: Record<string, unknown> = {};
        Object.entries(filters).forEach(([k, v]) => {
            if (v !== undefined && v !== "" && v !== null) params[k] = v;
        });
        return ApiRequest(() => globalApi.get(BASE, { params }));
    },

    getByTagNo: (tagNo: string): Promise<ApiResponse<ItemTagResponse>> =>
        ApiRequest(() => globalApi.get(`${BASE}/${tagNo}`)),
};

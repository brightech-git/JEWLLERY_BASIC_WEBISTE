import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";
import { ApiResponse } from "@/frontend/admin/Response/ApiResponse";
import { FilterRequest, FilterResponse } from "../type/Filter";

const BASE = "/filters";

export const filterService = {
    create: (payload: FilterRequest): Promise<ApiResponse<FilterResponse>> =>
        ApiRequest(() => globalApi.post(BASE, payload)),

    getAll: (): Promise<ApiResponse<FilterResponse[]>> =>
        ApiRequest(() => globalApi.get(BASE)),

    getById: (id: string): Promise<ApiResponse<FilterResponse>> =>
        ApiRequest(() => globalApi.get(`${BASE}/${id}`)),

    update: (id: string, payload: FilterRequest): Promise<ApiResponse<FilterResponse>> =>
        ApiRequest(() => globalApi.put(`${BASE}/${id}`, payload)),

    remove: (id: string): Promise<ApiResponse<void>> =>
        ApiRequest(() => globalApi.delete(`${BASE}/${id}`)),
};

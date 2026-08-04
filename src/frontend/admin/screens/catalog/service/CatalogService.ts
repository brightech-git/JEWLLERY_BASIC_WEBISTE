import { globalApi } from "@/frontend/admin/api/AdminAxios";
import { ApiRequest } from "@/frontend/admin/service/ApiService";
import { ApiResponse } from "@/frontend/admin/Response/ApiResponse";
import {
    ItemMasterRow,
    SubItemMasterRow,
    RateMastRow,
    TagPricingRequest,
    ItemTagPricingResult,
} from "../type/Catalog";

export const ItemMasterService = {
    getAll: (): Promise<ApiResponse<ItemMasterRow[]>> =>
        ApiRequest(() => globalApi.get("/item/full")),

    create: (payload: Partial<ItemMasterRow>): Promise<ApiResponse<ItemMasterRow>> =>
        ApiRequest(() => globalApi.post("/item", payload)),

    update: (itemId: number, payload: Partial<ItemMasterRow>): Promise<ApiResponse<ItemMasterRow>> =>
        ApiRequest(() => globalApi.put(`/item/${itemId}`, payload)),
};

export const SubItemMasterService = {
    getAll: (itemId?: number): Promise<ApiResponse<SubItemMasterRow[]>> =>
        ApiRequest(() => globalApi.get("/subitemmast", { params: itemId ? { itemId } : {} })),

    create: (payload: Partial<SubItemMasterRow>): Promise<ApiResponse<SubItemMasterRow>> =>
        ApiRequest(() => globalApi.post("/subitemmast", payload)),

    update: (subItemId: number, payload: Partial<SubItemMasterRow>): Promise<ApiResponse<SubItemMasterRow>> =>
        ApiRequest(() => globalApi.put(`/subitemmast/${subItemId}`, payload)),
};

export const RateMastApi = {
    getAll: (): Promise<ApiResponse<RateMastRow[]>> =>
        ApiRequest(() => globalApi.get("/ratemast")),

    save: (payload: Partial<RateMastRow>): Promise<ApiResponse<RateMastRow>> =>
        ApiRequest(() => globalApi.post("/ratemast", payload)),
};

export const TagPricingService = {
    create: (payload: TagPricingRequest): Promise<ApiResponse<ItemTagPricingResult>> =>
        ApiRequest(() => globalApi.post("/itemtag", payload)),

    updatePricing: (tagNo: string, payload: TagPricingRequest): Promise<ApiResponse<ItemTagPricingResult>> =>
        ApiRequest(() => globalApi.put(`/itemtag/${tagNo}/pricing`, payload)),
};

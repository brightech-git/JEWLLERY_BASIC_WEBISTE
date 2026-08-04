import { useApiQuery } from "@/frontend/admin/hooks/query/UseApiQuery";
import { useApiMutation } from "@/frontend/admin/hooks/query/UseMutationQuery";
import {
    ItemMasterService,
    SubItemMasterService,
    RateMastApi,
    TagPricingService,
} from "../service/CatalogService";
import {
    ItemMasterRow,
    SubItemMasterRow,
    RateMastRow,
    TagPricingRequest,
    ItemTagPricingResult,
} from "../type/Catalog";

const KEYS = {
    items: ["catalog", "items"] as const,
    subItems: (itemId?: number) => ["catalog", "subitems", itemId ?? "all"] as const,
    rates: ["catalog", "rates"] as const,
};

// ─── Item Master ──────────────────────────────────────────────────────────────
export const useGetAllItems = () => useApiQuery(KEYS.items, ItemMasterService.getAll);

export const useCreateItem = () =>
    useApiMutation<ItemMasterRow, Partial<ItemMasterRow>>(ItemMasterService.create, {
        invalidateKeys: [KEYS.items],
    });

export const useUpdateItem = () =>
    useApiMutation<ItemMasterRow, { itemId: number; payload: Partial<ItemMasterRow> }>(
        ({ itemId, payload }) => ItemMasterService.update(itemId, payload),
        { invalidateKeys: [KEYS.items] },
    );

// ─── SubItem Master ───────────────────────────────────────────────────────────
export const useGetAllSubItems = (itemId?: number) =>
    useApiQuery(KEYS.subItems(itemId), () => SubItemMasterService.getAll(itemId));

export const useCreateSubItem = () =>
    useApiMutation<SubItemMasterRow, Partial<SubItemMasterRow>>(SubItemMasterService.create, {
        invalidateKeys: [KEYS.subItems()],
    });

export const useUpdateSubItem = () =>
    useApiMutation<SubItemMasterRow, { subItemId: number; payload: Partial<SubItemMasterRow> }>(
        ({ subItemId, payload }) => SubItemMasterService.update(subItemId, payload),
        { invalidateKeys: [KEYS.subItems()] },
    );

// ─── Metal Rate ───────────────────────────────────────────────────────────────
export const useGetAllRates = () => useApiQuery(KEYS.rates, RateMastApi.getAll);

export const useSaveRate = () =>
    useApiMutation<RateMastRow, Partial<RateMastRow>>(RateMastApi.save, {
        invalidateKeys: [KEYS.rates],
    });

// ─── Tag pricing (create / edit) ──────────────────────────────────────────────
export const useCreateTag = () =>
    useApiMutation<ItemTagPricingResult, TagPricingRequest>(TagPricingService.create);

export const useUpdateTagPricing = () =>
    useApiMutation<ItemTagPricingResult, { tagNo: string; payload: TagPricingRequest }>(
        ({ tagNo, payload }) => TagPricingService.updatePricing(tagNo, payload),
    );

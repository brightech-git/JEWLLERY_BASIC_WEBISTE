export interface ItemMasterRow {
    itemId: number;
    itemName: string;
    shortName?: string | null;
    metalId?: string | null; // "G" | "S"
    active?: string | null;  // "Y" | "N"
}

export interface SubItemMasterRow {
    itemId: number;
    subItemId: number;
    subItemName: string;
    shortName?: string | null;
    active?: string | null;
}

export interface RateMastRow {
    sno?: number;
    metalId: string;   // "G" | "S"
    purity: number;    // 91.60 | 99.90
    rate: number;
    rDate?: string;
    costId?: string;
}

export type RateMode = "FIXED" | "METAL";
export type WastageMode = "PERCENT" | "GRAM";
export type McMode = "AMOUNT" | "PERCENT";
export type MetalType = "GOLD" | "SILVER";

export interface TagPricingRequest {
    itemId: number;
    subItemId: number;
    metalType?: MetalType;
    purity?: number;
    weight: number;
    rateMode: RateMode;
    fixedRate?: number;
    wastageMode?: WastageMode;
    wastageValue?: number;
    mcMode?: McMode;
    mcValue?: number;
}

export interface ItemTagPricingResult {
    sno: string;
    sku: string;
    itemId: number;
    subItemId: number;
    tagNo: string;
    itemName: string;
    subItemName: string;
    rate: number;
    discount: number;
    finalAmount: number;
}

// Purity presets shown in the UI — maps the "916"/"999" label jewellers use
// day-to-day to the actual PURITY decimal value RATEMAST/ITEMTAG store.
export const PURITY_PRESETS = [
    { label: "916 (22K)", value: 91.6 },
    { label: "999 (24K)", value: 99.9 },
];

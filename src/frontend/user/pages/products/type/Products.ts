// ─── API response types ───────────────────────────────────
export interface ProductImage {
    id: number;
    displayOrder: string;
    imgPath: string;
    tagNo: string;
    type: "image" | "video";
}

export interface ProductItem {
    sno: string;
    itemId: number;
    subItemId: number;
    tagNo: string;
    itemName: string;        // top-level category e.g. "BRIDAL COLLECTIONS"
    subItemName: string;     // sub-category/name e.g. "BRIDAL EARRINGS"
    rate: number;            // legacy/original price (MRP) — kept as a fallback
    discount: number;        // discount percentage e.g. 10 → "10% OFF"
    // Live-computed showcase price (weight × rate + wastage + making charge).
    // Prefer this over rate/discount wherever it's present.
    finalAmount?: number;
    images?: ProductImage[];
    badge?: string;
}

export interface ProductListResponse {
    content: ProductItem[];
    totalElements?: number;
    totalPages?: number;
    page?: number;
    size?: number;
}

// ─── Filter / query param types ───────────────────────────
export type ProductSortBy =
    | "LATEST"
    | "DISCOUNT"
    | "FEATURED"
    | "PRICE_ASC"
    | "PRICE_DESC"
    | "RATING";

export interface ProductFilterParams {
    itemId?: number;
    subItemId?: number;
    filterIds?: number[];
    minRate?: number;
    maxRate?: number;
    sortBy?: ProductSortBy;
    page?: number;
    size?: number;
}

// ─── Filters API (GET /filters) ───────────────────────────
export interface FilterSubItem {
    id: number;
    name: string;
    min: string | null;
    max: string | null;
    displayOrder: number;
}

export interface FilterGroup {
    id: number;
    filter: string;
    active: boolean;
    slider: boolean;
    tagShow: boolean;
    min?: string;
    max?: string;
    displayOrder: number;
    subFilter: FilterSubItem[];
}

export type FilterListResponse = FilterGroup[];

export interface FilterQueryParams {
    itemId?: number;
}

// ─── Image ────────────────────────────────────────────────────────────────────

export interface ItemImage {
    id:           number;
    imgPath:      string;
    tagNo:        string;
    displayOrder: string;
    type:         "image" | "video";
}

// ─── Item Tag ─────────────────────────────────────────────────────────────────

export interface ItemTagResponse {
    subItemId:        number;
    itemId:           number;
    itemName:         string;
    subItemName:      string;
    tagNo:            string;
    sno:              string;
    rate:             number;
    discount:         number;
    images:           ItemImage[];
    description:      string | null;
    shortDescription: string | null;
    // JSON-encoded string array, e.g. "[\"PARTY\",\"WOMEN\"]"
    tags:             string | null;
    // Comma-separated filter ids, e.g. "22,19,20"
    filterIds:        string | null;
}

// ─── Pagination ───────────────────────────────────────────────────────────────

export interface PagedResponse<T> {
    content:    T[];
    page:       number;   // 0-indexed current page
    size:       number;
    totalPages: number;
    totalCount: number;
    search:     Record<string, unknown>;
}

// ─── Filter / query params ────────────────────────────────────────────────────

export interface ItemTagFilters {
    page:         number;
    size:         number;
    itemId?:      number;
    itemName?:    string;
    subItemId?:   number;
    subItemName?: string;
    minRate?:     number;
    maxRate?:     number;
}

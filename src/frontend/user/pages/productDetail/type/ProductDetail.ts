export interface ProductDetailImage {
    displayOrder: string;
    path: string;
    type: "image" | "video";
}

export interface ProductDetail {
    sno: string;
    sku: string;
    itemId: number;
    subItemId: number;
    tagNo: string;
    itemName: string;
    subItemName: string;
    rate: number;
    discount: number;
    // Live-computed showcase price (weight × rate + wastage + making charge).
    // Prefer this over rate/discount wherever it's present.
    finalAmount?: number;
    description: string | null;
    shortDescription: string | null;
    tags: string[];
    images: ProductDetailImage[];
    // Not yet returned by the API — kept optional so the UI can render it
    // read-only once the backend starts sending it.
    weight?: number;
}

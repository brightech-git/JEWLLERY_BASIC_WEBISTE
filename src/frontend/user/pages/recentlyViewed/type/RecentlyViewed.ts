export interface TagImage {
    id: number;
    displayOrder: string;
    path: string;
    tagNo: string;
    type: "image" | "video";
}

export interface TagDetails {
    sno: string;
    sku: string;
    itemId: number;
    subItemId: number;
    tagNo: string;
    itemName: string;
    subItemName: string;
    rate: number;
    discount: number;
    description: string | null;
    shortDescription: string | null;
    tags: string[];
    images: TagImage[];
}

export interface RecentlyViewedItem {
    id: number;
    tagNo: string;
    tagDetails: TagDetails;
    userId: number;
    createdTime: string;
    updatedTime: string;
}

// GET /v1/user/recently-viewed returns data: RecentlyViewedItem[]
export type RecentlyViewedResponse = RecentlyViewedItem[];

export interface CreateRecentlyViewed {
    tagNo: number;
}

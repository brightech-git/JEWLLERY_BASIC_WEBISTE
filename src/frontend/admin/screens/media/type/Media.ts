// ─── Media (FormData-based) ───────────────────────────────────────────────────

export interface MediaFileDTO {
    file:         File;
    type:         "image" | "video";
    displayOrder: number;
}

// ─── Item Tag Update ──────────────────────────────────────────────────────────

export interface ItemTagUpdateRequest {
    media:            MediaFileDTO[];
    filterIds:        string[];
    tags:             string[];
    shortDescription: string;
    longDescription:  string;
}

export interface ItemTagUpdateResponse {
    success: boolean;
    message: string;
}

// ─── Sub Filter ───────────────────────────────────────────────────────────────

export interface SubFilterRequest {
    name: string;
    displayOrder?: number;
    active: boolean;
    min?: number;
    max?: number;
}

export interface SubFilterResponse {
    id: number;
    name: string;
    displayOrder?: number;
    active: boolean;
    min?: number;
    max?: number;
}

// ─── Filter (Tier 1) ──────────────────────────────────────────────────────────

export interface FilterRequest {
    filter: string;
    active: boolean;
    slider: boolean;
    tagShow: boolean;
    displayOrder?: number;
    min?: number;
    max?: number;
    subFilter: SubFilterRequest[];
}

export interface FilterResponse {
    id: string;
    filter: string;
    active: boolean;
    slider: boolean;
    tagShow: boolean;
    displayOrder?: number;
    min?: number;
    max?: number;
    subFilter: SubFilterResponse[];
    createdAt?: string;
    updatedAt?: string;
}

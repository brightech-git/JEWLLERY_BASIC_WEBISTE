import type { ProductSortBy } from "../type/Products";

// ─── Sort options ──────────────────────────────────────────
export interface SortOption {
    label: string;
    value: ProductSortBy;
}

export const SORT_OPTIONS: SortOption[] = [
    { label: "Latest",              value: "LATEST"     },
    { label: "Discount",            value: "DISCOUNT"   },
    { label: "Featured",            value: "FEATURED"   },
    { label: "Price: Low to High",  value: "PRICE_ASC"  },
    { label: "Price: High to Low",  value: "PRICE_DESC" },
    { label: "Customer Rating",     value: "RATING"     },
];

export const DEFAULT_SORT: SortOption = SORT_OPTIONS[0];

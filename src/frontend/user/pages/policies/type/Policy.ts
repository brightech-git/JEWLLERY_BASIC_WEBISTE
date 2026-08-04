export interface PolicySection {
    id: string;
    heading: string;
    paragraphs?: string[];
    bullets?: string[];
    subsections?: { label: string; items: string[] }[];
    afterNote?: string;
}

export interface PolicyTocItem {
    id: string;
    label: string;
}

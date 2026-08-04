export interface PrivacySection {
    id: string;
    heading: string;
    paragraphs?: string[];
    bullets?: string[];
    subsections?: { label: string; items: string[] }[];
}

export interface PrivacyTocItem {
    id: string;
    label: string;
}

// Shape returned by /footer API
export interface FooterResponse {
    id:            number;
    label:         string;
    link:          string;
    layer:         number;
    displayOrder?: number;
    active?:       boolean;
    subLayers:     FooterResponse[];
}

export interface FooterItem {
    id:        number;
    name:      string;
    url:       string;
    logo:      string;
    subItems?: FooterItem[];
}

export interface FooterSection {
    id:           number;
    title:        string;
    displayOrder: number;
    items:        FooterItem[];
}

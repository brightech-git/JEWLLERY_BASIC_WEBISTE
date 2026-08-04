export type SectionType = "DIRECT_LINKS" | "CATEGORIES" | "SOCIAL_MEDIA";

export type ActiveStatus = "Y" | "N";

// Unified item — name/url semantics change per section type:
//   DIRECT_LINKS  → name = link name,     url = link URL
//   CATEGORIES    → name = category name,  url = category URL
//   SOCIAL_MEDIA  → name = platform name,  url = profile URL
export interface FooterItem {
  itemId: number;
  name: string;
  url: string;
  iconUrl?: string;
  openNewTab: boolean;
  displayOrder: number;
  active: ActiveStatus;
}

export interface FooterItemDto {
  itemId?: number;
  name: string;
  url: string;
  iconUrl?: string;
  openNewTab: boolean;
  displayOrder: number;
  active: ActiveStatus;
}

export interface FooterSection {
  sectionId: number;
  sectionTitle: string;
  sectionType: SectionType;
  displayOrder: number;
  description?: string;
  showIcon: boolean;
  active: ActiveStatus;
  items: FooterItem[];
  createdAt?: string;
  updatedAt?: string;
}

export interface FooterSectionDto {
  sectionTitle: string;
  sectionType: SectionType;
  displayOrder: number;
  description?: string;
  showIcon: boolean;
  active: ActiveStatus;
  items: FooterItemDto[];
}

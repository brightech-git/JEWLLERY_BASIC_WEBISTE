export interface HeaderNode {
  label: string;
  link: string;
  layer?: number;
  displayOrder: number;
  active: boolean;
  subLayers: HeaderNode[];
}

export interface HeaderResponse {
  id: number;
  label: string;
  link: string;
  layer: number;
  displayOrder?: number; 
  active?: boolean;
  subLayers: HeaderResponse[];
}

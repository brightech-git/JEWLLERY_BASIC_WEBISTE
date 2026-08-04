export interface NavItem {
    id: number
    label: string
    link: string
    layer: number
    imgPath?: string | null
    subLayers: NavItem[]
}

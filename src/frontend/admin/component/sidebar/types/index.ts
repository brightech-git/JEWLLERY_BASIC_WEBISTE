export type { MenuItem, MenuGroup, MenuLeaf, BreadcrumbItem } from '@/frontend/admin/types/menu.types';
export { isMenuGroup } from '@/frontend/admin/types/menu.types';

export type SidebarProps = {
  isOpen: boolean;
  toggleSidebar: () => void;
};

export type MenuItemProps = {
  item: import('@/frontend/admin/types/menu.types').MenuItem;
  depth?: number;
  isOpen: boolean;
  expandedMap: Record<string, boolean>;
  onToggle: (id: string) => void;
  onLinkClick?: () => void;
};

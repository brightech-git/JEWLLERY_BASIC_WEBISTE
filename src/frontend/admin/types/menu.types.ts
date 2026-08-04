import type { LucideIcon } from 'lucide-react';

export type MenuLeaf = {
  id: string;
  title: string;
  path: string;
  badge?: number;
  icon?: LucideIcon;
};

export type MenuGroup = {
  id: string;
  title: string;
  icon?: LucideIcon;
  path?: string;
  children: MenuItem[];
};

export type MenuItem = MenuLeaf | MenuGroup;

export type BreadcrumbItem = {
  id: string;
  title: string;
  path?: string;
};

export function isMenuGroup(item: MenuItem): item is MenuGroup {
  return 'children' in item && Array.isArray((item as MenuGroup).children);
}

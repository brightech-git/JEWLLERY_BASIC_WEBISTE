import { ReactNode } from "react";
import {
  LayoutDashboard, Image, Tag,
  MapPin, Shield, Bell, Settings, Gem,
} from "lucide-react";

export interface MenuNode {
  id: string;
  title: string;
  icon?: ReactNode;
  path?: string;
  badge?: number;
  children?: MenuNode[];
}

export const MENU_CONFIG: MenuNode[] = [
  {
    id: "dashboard",
    title: "Dashboard",
    icon: <LayoutDashboard size={16} />,
    path: "/admin/dashboard",
  },
  {
    id: "catalog",
    title: "Catalog & Pricing",
    icon: <Gem size={16} />,
    children: [
      { id: "catalog-items",    title: "Item Master",       path: "/admin/dashboard/catalog/items" },
      { id: "catalog-subitems", title: "SubItem Master",    path: "/admin/dashboard/catalog/subitems" },
      { id: "catalog-rates",    title: "Metal Rate",        path: "/admin/dashboard/catalog/rates" },
      { id: "catalog-tags",     title: "Create Tag / Rate", path: "/admin/dashboard/catalog/tags" },
    ],
  },
  {
    id: "images",
    title: "Images",
    icon: <Image size={16} />,
    children: [
      { id: "image-add",    title: "Tag Image Updater", path: "/admin/dashboard/media" },
      { id: "image-manage", title: "Tag Image View",    path: "/admin/dashboard/product" },
    ],
  },
  {
    id: "banner",
    title: "Banner",
    icon: <Image size={16} />,
    children: [
      { id: "banner-add",          title: "Add Banners",         path: "/admin/dashboard/banner/create" },
      { id: "banner-manage",       title: "Manage Banners",      path: "/admin/dashboard/banner" },
      { id: "breadcrumb-add",      title: "Add BreadCrumb",      path: "/admin/dashboard/breadcrumbbanner/add" },
      { id: "breadcrumb-manage",   title: "Manage BreadCrumb",   path: "/admin/dashboard/breadcrumbbanner/manage" },
    ],
  },
  {
    id: "category",
    title: "Category",
    icon: <Tag size={16} />,
    children: [
      { id: "header-add",      title: "Manage Header",     path: "/admin/dashboard/header" },
      // { id: "header-manage",   title: "Manage Header",  path: "/admin/dashboard/header/manage" },
      { id: "footer-add",      title: "Manage Footer",     path: "/admin/dashboard/footer" },
      //{ id: "footer-manage",   title: "Manage Footer",  path: "/admin/dashboard/category/footer/manage" },
    ],
  },
  {
    id: "settings",
    title: "Settings",
    icon: <Settings size={16} />,
    children: [
      // {
      //   id: "settings-banner",
      //   title: "Banner Settings",
      //   children: [
      //     { id: "banner-setting-add",    title: "Add Banner Setting",      path: "/admin/dashboard/banner/setting/add" },
      //     { id: "banner-setting-manage", title: "Manage Banner Settings",  path: "/admin/dashboard/banner/setting/manage" },
      //   ],
      // },
      { id: "filter-setting-add", title: "Manage Filter Setting", path: "/admin/dashboard/filter" },
      // {
      //   id: "settings-filter",
      //   title: "Filter Settings",
      //   children: [
         
      //     { id: "filter-setting-manage", title: "Manage Filter Settings",  path: "/admin/dashboard/filter/setting/manage" },
      //   ],
      // },
      // {
      //   id: "settings-header",
      //   title: "Header Key",
      //   children: [
      //     { id: "header-key-add",    title: "Add Header Key",    path: "/admin/dashboard/header" },
      //     { id: "header-key-manage", title: "Manage Header Keys",path: "/admin/dashboard/header/manage" },
      //   ],
      // },
    ],
  },
  {
    id: "notification",
    title: "Notification",
    icon: <Bell size={16} />,
    children: [
      { id: "notification-send", title: "Send Notification", path: "/admin/dashboard/notification" },
    ],
  },
  {
    id: "company",
    title: "Company",
    icon: <MapPin size={16} />,
    children: [
      { id: "address-manage", title: "Company", path: "/admin/dashboard/company" },
    ],
  },
  // {
  //   id: "filter",
  //   title: "Filter",
  //   icon: <Filter size={16} />,
  //   children: [
  //     { id: "filter-manage", title: "Manage Filter Content", path: "/admin/dashboard/filter/manage" },
  //     { id: "filter-add",    title: "Add Filter Content",    path: "/admin/dashboard/filter/add" },
  //   ],
  // },
  {
    id: "role-master",
    title: "Role Master",
    icon: <Shield size={16} />,
    children: [
      { id: "user-master",      title: "User Master",      path: "/admin/dashboard/master/user" },
      { id: "role-master-item", title: "Role Master",      path: "/admin/dashboard/master/role" },
      { id: "role-mapping",     title: "Role Mapping",     path: "/admin/dashboard/role/mapping" },
      { id: "role-permission",  title: "Role Permission",  path: "/admin/dashboard/role/permission" },
      { id: "role-transaction", title: "Role Transaction", path: "/admin/dashboard/role/transaction" },
    ],
  },
];

// ─── Utilities ────────────────────────────────────────────────────────────────

interface Crumb { id: string; title: string; path?: string }

export function flattenMenu(items: MenuNode[] = MENU_CONFIG, ancestors: Crumb[] = []) {
  const flat: { id: string; title: string; path: string; ancestors: Crumb[] }[] = [];
  for (const item of items) {
    const crumb: Crumb = { id: item.id, title: item.title, path: item.path };
    if (item.children?.length) {
      flat.push(...flattenMenu(item.children, [...ancestors, crumb]));
      if (item.path) flat.push({ id: item.id, title: item.title, path: item.path, ancestors });
    } else if (item.path) {
      flat.push({ id: item.id, title: item.title, path: item.path, ancestors });
    }
  }
  return flat;
}

export function getPageTitle(pathname: string): string {
  return flattenMenu().find(i => i.path === pathname)?.title ?? "admin Panel";
}

export function getBreadcrumbs(pathname: string) {
  const entry = flattenMenu().find(i => i.path === pathname);
  if (!entry) return [];
  return [...entry.ancestors, { id: entry.id, title: entry.title, path: entry.path }];
}

export function filterMenuByIds(userIds: string[] = [], items: MenuNode[] = MENU_CONFIG): MenuNode[] {
  const ids = userIds.includes("dashboard") ? userIds : ["dashboard", ...userIds];
  return items
    .map(item => {
      // Node's own ID is explicitly allowed → include it entirely (with all descendants)
      if (ids.includes(item.id)) return item;
      // Group node: keep it if any children survive the filter
      if (item.children) {
        const children = filterMenuByIds(ids, item.children);
        return children.length ? { ...item, children } : null;
      }
      return null;
    })
    .filter(Boolean) as MenuNode[];
}

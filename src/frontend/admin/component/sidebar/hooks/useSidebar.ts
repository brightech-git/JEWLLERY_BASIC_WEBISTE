'use client';

import { useState, useEffect, useCallback } from 'react';
import { usePathname } from 'next/navigation';
import { useSelector } from 'react-redux';

import type { RootState } from '@/frontend/admin/store/store';
import { MENU_CONFIG, filterMenuByIds, getPageTitle, MenuNode } from '../../admin/sidebar/menuConfig';

import { MOBILE_BREAKPOINT } from '../constants';

function findAncestorIds(
  nodes: MenuNode[],
  targetPath: string,
  trail: string[] = [],
): string[] | null {
  for (const node of nodes) {
    if (node.children?.length) {
      const result = findAncestorIds(node.children, targetPath, [...trail, node.id]);
      if (result) return result;
    } else if (node.path === targetPath) {
      return trail;
    }
  }
  return null;
}

export function useSidebar() {
  const pathname      = usePathname();
  const user          = useSelector((state: RootState) => state.auth.user);
  const allowedMenuIds = useSelector((state: RootState) => state.auth.allowedMenuIds);

  const [isMobile,    setIsMobile]    = useState(false);
  const [expandedMap, setExpandedMap] = useState<Record<string, boolean>>({});
  const [pageTitle,   setPageTitle]   = useState('Admin Panel');

  // SSR-safe mobile detection
  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= MOBILE_BREAKPOINT);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  // When allowedMenuIds is empty the full tree is shown (super-admin default).
  // Once the server returns a permission set the list will be non-empty and filtering kicks in.
  const visibleMenu = allowedMenuIds.length > 0
    ? filterMenuByIds(allowedMenuIds)
    : MENU_CONFIG;

  // Auto-expand every ancestor group of the currently active route
  useEffect(() => {
    const ancestors = findAncestorIds(visibleMenu, pathname) ?? [];
    if (ancestors.length === 0) return;

    setExpandedMap((prev) => {
      const next = { ...prev };
      ancestors.forEach((id) => { next[id] = true; });
      return next;
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, allowedMenuIds]);

  // Keep page title in sync with current route
  useEffect(() => {
    setPageTitle(getPageTitle(pathname));
  }, [pathname]);

  const toggleNode = useCallback((id: string) => {
    setExpandedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  return { isMobile, expandedMap, pageTitle, toggleNode, visibleMenu, user };
}

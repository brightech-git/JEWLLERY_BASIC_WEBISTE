'use client';

import { useSidebar } from './hooks/useSidebar';
import { SidebarHeader } from './components/SidebarHeader';
import { SidebarFooter } from './components/SidebarFooter';
import { SidebarMenuItem } from './components/MenuItem';
import {
  SIDEBAR_WIDTH_OPEN,
  SIDEBAR_WIDTH_CLOSED,
  SIDEBAR_WIDTH_MOBILE,
  SIDEBAR_TRANSITION,
  MOBILE_TRANSITION,
} from './constants';
import type { SidebarProps } from './types';
import type { MenuItem } from '@/frontend/admin/types/menu.types';

export default function Sidebar({ isOpen, toggleSidebar }: SidebarProps) {
  const { isMobile, expandedMap, pageTitle, toggleNode, visibleMenu: rawMenu, user } = useSidebar();
  const visibleMenu = rawMenu as MenuItem[];

  const handleLinkClick = () => {
    if (isMobile) toggleSidebar();
  };

  // ── Mobile: slide-in overlay ─────────────────────────────────────────────
  if (isMobile) {
    return (
      <>
        <aside
          style={{
            width: SIDEBAR_WIDTH_MOBILE,
            transform: isOpen ? 'translateX(0)' : `translateX(-${SIDEBAR_WIDTH_MOBILE}px)`,
            transition: MOBILE_TRANSITION,
          }}
          className="fixed left-0 top-0 h-screen z-40 flex flex-col bg-white border-r border-gray-200 overflow-hidden"
          role="navigation"
          aria-label="Admin Navigation"
          aria-hidden={!isOpen}
        >
          <SidebarHeader isOpen pageTitle={pageTitle} />

          <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-0.5">
            <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
              Main Menu
            </p>
            {visibleMenu.map((item) => (
              <SidebarMenuItem
                key={item.id}
                item={item}
                depth={0}
                isOpen
                expandedMap={expandedMap}
                onToggle={toggleNode}
                onLinkClick={handleLinkClick}
              />
            ))}
          </div>

          <SidebarFooter isOpen user={user} />
        </aside>

        {/* Backdrop */}
        {isOpen && (
          <div
            className="fixed inset-0 z-30 bg-black/40"
            onClick={toggleSidebar}
            aria-hidden="true"
          />
        )}
      </>
    );
  }

  // ── Desktop: collapsible inline sidebar ─────────────────────────────────
  return (
    <aside
      style={{
        width: isOpen ? SIDEBAR_WIDTH_OPEN : SIDEBAR_WIDTH_CLOSED,
        transition: SIDEBAR_TRANSITION,
      }}
      className="shrink-0 h-screen sticky top-0 flex flex-col bg-white border-r border-gray-200 overflow-hidden z-40"
      onMouseEnter={() => { if (!isOpen) toggleSidebar(); }}
      onMouseLeave={() => { if (isOpen) toggleSidebar(); }}
      role="navigation"
      aria-label="Admin Navigation"
    >
      <SidebarHeader isOpen={isOpen} pageTitle={pageTitle} />

      <div className="flex-1 overflow-y-auto overflow-x-hidden p-2 space-y-0.5">
        {isOpen && (
          <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
            Main Menu
          </p>
        )}
        {visibleMenu.map((item) => (
          <SidebarMenuItem
            key={item.id}
            item={item}
            depth={0}
            isOpen={isOpen}
            expandedMap={expandedMap}
            onToggle={toggleNode}
            onLinkClick={handleLinkClick}
          />
        ))}
      </div>

      <SidebarFooter isOpen={isOpen} user={user} />
    </aside>
  );
}

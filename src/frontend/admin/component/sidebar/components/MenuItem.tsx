'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useMemo } from 'react';
import { ChevronRight } from 'lucide-react';

import type { MenuItem as MenuItemType, MenuGroup } from '@/frontend/admin/types/menu.types';
import { isMenuGroup } from '@/frontend/admin/types/menu.types';
import type { MenuItemProps } from '../types';

export function SidebarMenuItem({
  item,
  depth = 0,
  isOpen,
  expandedMap,
  onToggle,
  onLinkClick,
}: MenuItemProps) {
  const pathname    = usePathname();
  const hasChildren = isMenuGroup(item);
  const isExpanded  = !!expandedMap[item.id];
  const Icon        = item.icon ?? null;
  const indent      = isOpen ? depth * 12 : 0;

  // True when this group contains the active route at any depth
  const isAncestorActive = useMemo(() => {
    if (!hasChildren) return false;

    const checkActive = (nodes: MenuItemType[]): boolean =>
      nodes.some((n) =>
        isMenuGroup(n)
          ? checkActive(n.children)
          : n.path === pathname,
      );

    return checkActive((item as MenuGroup).children);
  }, [pathname, hasChildren, item]);

  // ── Group / parent node ─────────────────────────────────────────────────────
  if (hasChildren) {
    const group = item as MenuGroup;

    return (
      <div>
        <button
          onClick={() => onToggle(item.id)}
          style={{ paddingLeft: `${12 + indent}px` }}
          className={[
            'w-full flex items-center gap-3 py-2.5 pr-3 rounded-lg text-left',
            'transition-colors duration-150',
            isAncestorActive
              ? 'bg-orange-50 text-orange-600'
              : 'text-gray-600 hover:bg-gray-100',
          ].join(' ')}
          aria-expanded={isExpanded}
        >
          {/* Icon — Tier 1 only */}
          {depth === 0 && Icon && (
            <span className={`shrink-0 ${isAncestorActive ? 'text-orange-500' : 'text-gray-400'}`}>
              <Icon size={18} strokeWidth={1.75} />
            </span>
          )}

          {/* Dot indicator — Tier 2+ */}
          {depth > 0 && (
            <span
              className={`shrink-0 w-1.5 h-1.5 rounded-full ${
                isAncestorActive ? 'bg-orange-500' : 'bg-gray-300'
              }`}
            />
          )}

          {isOpen && (
            <span className="flex-1 text-sm font-semibold truncate text-gray-700">
              {item.title}
            </span>
          )}

          {isOpen && (
            <ChevronRight
              size={14}
              className={`shrink-0 text-gray-400 transition-transform duration-200 ${
                isExpanded ? 'rotate-90' : ''
              }`}
            />
          )}
        </button>

        {/* Children — animated collapse */}
        {isExpanded && isOpen && (
          <div
            className={
              depth === 0
                ? 'ml-5 pl-3 border-l border-gray-200'
                : 'ml-3'
            }
          >
            {group.children.map((child) => (
              <SidebarMenuItem
                key={child.id}
                item={child}
                depth={depth + 1}
                isOpen={isOpen}
                expandedMap={expandedMap}
                onToggle={onToggle}
                onLinkClick={onLinkClick}
              />
            ))}
          </div>
        )}
      </div>
    );
  }

  // ── Leaf / direct link ──────────────────────────────────────────────────────
  const isActive = pathname === item.path;

  return (
    <Link
      href={item.path}
      onClick={onLinkClick}
      style={{ paddingLeft: `${12 + indent}px` }}
      className={[
        'flex items-center gap-3 py-2.5 pr-3 rounded-lg',
        'transition-colors duration-150 no-underline',
        isActive
          ? 'bg-orange-500 text-white shadow-sm shadow-orange-200'
          : 'text-gray-600 hover:bg-gray-100',
      ].join(' ')}
    >
      {depth === 0 && Icon ? (
        <span className="shrink-0"><Icon size={18} strokeWidth={1.75} /></span>
      ) : (
        <span className="shrink-0 w-1.5 h-1.5 rounded-full bg-current opacity-60" />
      )}

      {isOpen && (
        <span className="flex-1 text-sm font-semibold truncate">{item.title}</span>
      )}

      {isOpen && 'badge' in item && item.badge != null && (
        <span className="shrink-0 text-xs bg-orange-100 text-orange-600 rounded-full px-1.5 py-0.5 font-semibold">
          {item.badge}
        </span>
      )}
    </Link>
  );
}

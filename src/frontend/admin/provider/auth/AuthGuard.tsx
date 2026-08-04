"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSelector } from "react-redux";
import { RootState } from "@/frontend/admin/store/store";
import { flattenMenu } from "@/frontend/admin/component/admin/sidebar/menuConfig";

// Built once at module load — not on every render
const PATH_TO_ID: Record<string, string> = Object.fromEntries(
  flattenMenu().map(item => [item.path, item.id])
);

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, allowedMenuIds } = useSelector(
    (state: RootState) => state.auth ?? { isAuthenticated: false, allowedMenuIds: [] }
  );

  const safeAllowedIds = Array.isArray(allowedMenuIds) ? allowedMenuIds : [];
  const effectiveIds = safeAllowedIds.includes("dashboard")
    ? safeAllowedIds
    : ["dashboard", ...safeAllowedIds];

  // `trailingSlash: true` means the browser path can be `/admin/dashboard/`.
  // Menu configuration intentionally stores canonical paths without that slash.
  const normalizedPathname = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const menuId = PATH_TO_ID[normalizedPathname] ?? null;

  // /dashboard root is always reachable for authenticated users
  const routeAllowed =
    normalizedPathname === "/admin/dashboard" ||
    (menuId !== null && effectiveIds.includes(menuId));

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/admin/login");
      return;
    }
    if (!routeAllowed) {
      router.replace("/admin/dashboard");
    }
  }, [isAuthenticated, routeAllowed, router]);

  // Render nothing until we know the user is authenticated and allowed in
  if (!isAuthenticated || !routeAllowed) return null;

  return <>{children}</>;
}

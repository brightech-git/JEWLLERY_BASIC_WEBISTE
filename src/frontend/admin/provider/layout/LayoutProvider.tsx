"use client";

import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";
import { Box, Drawer } from "@chakra-ui/react";
import { useRouter } from "next/navigation";
import { useSelector, useDispatch } from "react-redux";
import { RootState } from "@/frontend/admin/store/store";
import { clearCredentials } from "@/frontend/admin/store/slices/authSlice";
import { clearAdminTokenCookie } from "@/frontend/admin/utils/adminTokenCookie";
import { AdminHeader } from "@/frontend/admin/component/admin/header/AdminHeader";
import { AdminSidebar, SidebarContent } from "@/frontend/admin/component/admin/sidebar/AdminSidebar";
import { Toaster } from "@/frontend/admin/components/ui/toaster";

const MOBILE_BREAKPOINT = 768;

export default function MainLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const dispatch = useDispatch();
  const pathname = usePathname();

  const { user, allowedMenuIds } = useSelector(
    (state: RootState) => state.auth ?? { user: null, allowedMenuIds: [] as string[] }
  );

  // ── Responsive detection ──────────────────────────────────────────────────
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  // ── Desktop: hamburger pins the sidebar open permanently ──────────────────
  const [pinnedOpen, setPinnedOpen] = useState(false);

  // ── Mobile: hamburger opens / closes the Drawer ───────────────────────────
  const [mobileOpen, setMobileOpen] = useState(false);

  // Close mobile drawer whenever the user navigates
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // ── Hamburger handler (context-aware) ─────────────────────────────────────
  const handleToggle = () => {
    if (isMobile) setMobileOpen(p => !p);
    else setPinnedOpen(p => !p);
  };

  const handleLogout = () => {
    dispatch(clearCredentials());
    clearAdminTokenCookie();
    router.push("/admin/login");
  };

  // isOpen for the header drives: brand text animation + hamburger → X morph
  const headerOpen = isMobile ? mobileOpen : pinnedOpen;

  return (
    <Box bg="bg.canvas">

      {/* ── Top header ───────────────────────────────────────────────────── */}
      <AdminHeader isOpen={headerOpen} onToggle={handleToggle} user={user} />

      {/* ── Desktop sidebar (hover + pin) ────────────────────────────────── */}
      {!isMobile && (
        <AdminSidebar
          pinned={pinnedOpen}
          allowedIds={allowedMenuIds}
          user={user}
          onLogout={handleLogout}
        />
      )}

      {/* ── Mobile drawer ────────────────────────────────────────────────── */}
      {isMobile && (
        <Drawer.Root
          open={mobileOpen}
          onOpenChange={e => setMobileOpen(e.open)}
          placement="start"
        >
          {/* Semi-transparent backdrop */}
          <Drawer.Backdrop
            style={{
              background: "rgba(15,23,42,0.55)",
              backdropFilter: "blur(3px)",
              WebkitBackdropFilter: "blur(3px)",
            }}
          />

          <Drawer.Positioner style={{ width: 260 }}>
            <Drawer.Content
              style={{
                width: 260,
                maxWidth: "80vw",
                background: "transparent",
                boxShadow: "8px 0 40px rgba(0,0,0,0.45)",
                border: "none",
                padding: 0,
              }}
            >
              {/* Sidebar content fills the drawer — isOpen always true so labels show */}
              <SidebarContent
                isOpen={true}
                allowedIds={allowedMenuIds}
                user={user}
                onLogout={handleLogout}
              />
            </Drawer.Content>
          </Drawer.Positioner>
        </Drawer.Root>
      )}

      <Toaster />

      {/* ── Main content ─────────────────────────────────────────────────── */}
      <Box
        as="main"
        ml={isMobile ? 0  : "70px"}
        mt="65px"
        transition="margin-left 0.25s cubic-bezier(0.4,0,0.2,1)"
        minH="calc(100vh - 70px)"
        bg="bg.brandSubtle"
      >
        {children}
      </Box>
    </Box>
  );
}

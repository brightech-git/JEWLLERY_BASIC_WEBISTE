"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Bell, Search, ChevronRight, Sparkles, Command } from "lucide-react";
import { Box, Flex } from "@chakra-ui/react";
import { getBreadcrumbs, getPageTitle } from "../sidebar/menuConfig";
import { AuthUser } from "@/frontend/admin/store/slices/authSlice";

// ─── Semantic token CSS-variable aliases ──────────────────────────────────────
// All colour values come from semanticColors.ts via Chakra CSS vars.
const T = {
  brandGrad:     "linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)",
  brandGradSoft: "linear-gradient(135deg, rgba(124,58,237,0.09) 0%, rgba(91,33,182,0.13) 100%)",
  brandGlow:     "0 4px 18px rgba(124,58,237,0.32)",
  brandSoft:     "var(--chakra-colors-bg-brandSubtle)",
  brandBorder:   "var(--chakra-colors-border-focus)",
  brandText:     "var(--chakra-colors-text-brand)",
  brandDark:     "var(--chakra-colors-bg-darkBrand)",
  bgCard:        "var(--chakra-colors-bg-card)",
  bgSubtle:      "var(--chakra-colors-bg-subtle)",
  borderDefault: "var(--chakra-colors-border-default)",
  textPrimary:   "var(--chakra-colors-text-primary)",
  textSecondary: "var(--chakra-colors-text-secondary)",
  textMuted:     "var(--chakra-colors-text-muted)",
  textDisabled:  "var(--chakra-colors-text-disabled)",
  success:       "var(--chakra-colors-state-success)",
  error:         "var(--chakra-colors-state-error)",
  headerHeight:  60,
} as const;

// ─── Animated hamburger ───────────────────────────────────────────────────────
function HamburgerButton({ isOpen, onClick }: { isOpen: boolean; onClick(): void }) {
  const [hov, setHov] = useState(false);
  const bar: React.CSSProperties = {
    display: "block", width: 18, height: 2, borderRadius: 2,
    background: hov ? T.brandText : T.textMuted,
    transformOrigin: "center", position: "absolute", left: 0,
    transition: "transform 0.28s cubic-bezier(0.4,0,0.2,1), opacity 0.18s, background 0.15s",
  };
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      aria-label={isOpen ? "Close sidebar" : "Open sidebar"}
      style={{
        width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
        background: hov ? T.brandSoft : "transparent",
        border: `1px solid ${hov ? T.brandBorder : "transparent"}`,
        borderRadius: 10, cursor: "pointer", transition: "all 0.15s", flexShrink: 0,
      }}
    >
      <div style={{ width: 18, height: 12, position: "relative" }}>
        <span style={{ ...bar, top: 0,  transform: isOpen ? "translateY(5px) rotate(45deg)"  : "none" }} />
        <span style={{ ...bar, top: 5,  opacity: isOpen ? 0 : 1, transform: isOpen ? "scaleX(0)" : "none" }} />
        <span style={{ ...bar, top: 10, transform: isOpen ? "translateY(-5px) rotate(-45deg)" : "none" }} />
      </div>
    </button>
  );
}

// ─── Search bar ───────────────────────────────────────────────────────────────
function SearchBar() {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      padding: "0 12px", height: 36,
      background: focused ? T.bgCard : T.bgSubtle,
      border: `1px solid ${focused ? "var(--chakra-colors-border-focus)" : T.borderDefault}`,
      borderRadius: 10,
      boxShadow: focused ? "0 0 0 3px rgba(124,58,237,0.1)" : "none",
      transition: "all 0.2s",
      width: focused ? 210 : 170,
    }}>
      <Search size={13} color={focused ? T.brandText : T.textMuted} style={{ flexShrink: 0 }} />
      <input
        placeholder="Search…"
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={{
          border: "none", outline: "none", background: "transparent",
          fontSize: 12, color: T.textPrimary, width: "100%",
          fontFamily: "var(--font-geist-sans, system-ui)",
        }}
      />
      <div style={{
        display: "flex", alignItems: "center", gap: 2, flexShrink: 0,
        opacity: focused ? 0 : 1, transition: "opacity 0.15s",
      }}>
        <Command size={10} color={T.textDisabled} />
        <span style={{ fontSize: 10, color: T.textDisabled, fontFamily: "var(--font-geist-mono, monospace)" }}>K</span>
      </div>
    </div>
  );
}

// ─── Notification bell ────────────────────────────────────────────────────────
function BellButton() {
  const [hov, setHov] = useState(false);
  return (
    <button
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      aria-label="Notifications"
      style={{
        width: 36, height: 36, display: "flex", alignItems: "center", justifyContent: "center",
        background: hov ? T.brandSoft : T.bgSubtle,
        border: `1px solid ${hov ? T.brandBorder : T.borderDefault}`,
        borderRadius: 10, cursor: "pointer", position: "relative",
        transition: "all 0.15s",
      }}
    >
      <Bell size={15} color={hov ? T.brandText : T.textSecondary} />
      <span style={{
        position: "absolute", top: 7, right: 7,
        width: 7, height: 7, borderRadius: "50%",
        background: T.error, border: `2px solid ${T.bgCard}`,
        boxShadow: "0 0 0 2px rgba(239,68,68,0.25)",
      }} />
    </button>
  );
}

// ─── Breadcrumb ───────────────────────────────────────────────────────────────
function Breadcrumb({ breadcrumbs, pageTitle }: {
  breadcrumbs: { id: string; title: string }[];
  pageTitle: string;
}) {
  if (breadcrumbs.length <= 1) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 6, height: 6, borderRadius: "50%", background: T.brandGrad, flexShrink: 0 }} />
        <span style={{ fontSize: 13, fontWeight: 700, color: T.textPrimary, fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>
          {pageTitle}
        </span>
      </div>
    );
  }
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 4, overflow: "hidden" }}>
      {breadcrumbs.map((crumb, idx) => {
        const isLast = idx === breadcrumbs.length - 1;
        return (
          <div key={crumb.id} style={{ display: "flex", alignItems: "center", gap: 4, flexShrink: isLast ? 1 : 0, minWidth: 0 }}>
            {idx > 0 && <ChevronRight size={11} color={T.textDisabled} />}
            <span style={{
              fontSize: 12,
              fontWeight: isLast ? 700 : 400,
              color: isLast ? T.brandText : T.textMuted,
              fontFamily: "var(--font-plus-jakarta-sans, system-ui)",
              whiteSpace: "nowrap",
              overflow: isLast ? "hidden" : undefined,
              textOverflow: isLast ? "ellipsis" : undefined,
              ...(isLast && {
                padding: "2px 8px",
                background: T.brandGradSoft,
                borderRadius: 6,
                border: `1px solid ${T.brandBorder}`,
              }),
            }}>
              {crumb.title}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// ─── Avatar only (mobile) ─────────────────────────────────────────────────────
function UserAvatar({ initials }: { initials: string }) {
  return (
    <div style={{
      width: 32, height: 32, borderRadius: "50%",
      background: T.brandGrad, flexShrink: 0,
      display: "flex", alignItems: "center", justifyContent: "center",
      boxShadow: "0 2px 8px rgba(124,58,237,0.35)", cursor: "pointer",
      position: "relative",
    }}>
      <span style={{ fontSize: 11, fontWeight: 800, color: "#fff", fontFamily: "var(--font-plus-jakarta-sans, system-ui)" }}>
        {initials}
      </span>
      <span style={{
        position: "absolute", bottom: 0, right: 0,
        width: 7, height: 7, borderRadius: "50%",
        background: T.success, border: `1.5px solid ${T.bgCard}`,
      }} />
    </div>
  );
}

// ─── Full user pill (tablet / desktop) ────────────────────────────────────────
function UserPill({ user, initials }: { user: AuthUser | null; initials: string }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        display: "flex", alignItems: "center", gap: 9,
        padding: "4px 12px 4px 4px",
        background: hov ? T.brandSoft : T.bgSubtle,
        border: `1px solid ${hov ? T.brandBorder : T.borderDefault}`,
        borderRadius: 12, cursor: "pointer",
        transition: "all 0.15s",
        boxShadow: hov ? T.brandGlow : "none",
      }}
    >
      <UserAvatar initials={initials} />
      <div style={{ lineHeight: 1.35 }}>
        <p style={{ margin: 0, fontSize: 12, fontWeight: 700, color: hov ? T.brandDark : T.textPrimary, fontFamily: "var(--font-plus-jakarta-sans, system-ui)", transition: "color 0.15s" }}>
          {user?.name ?? "Admin"}
        </p>
        <p style={{ margin: 0, fontSize: 10, color: T.textMuted, fontFamily: "var(--font-geist-sans, system-ui)" }}>
          {(user as any)?.email ?? "Administrator"}
        </p>
      </div>
    </div>
  );
}

// ─── Props ────────────────────────────────────────────────────────────────────
interface AdminHeaderProps {
  isOpen: boolean;
  onToggle: () => void;
  user: AuthUser | null;
}

// ─── AdminHeader ──────────────────────────────────────────────────────────────
export function AdminHeader({ isOpen, onToggle, user }: AdminHeaderProps) {
  const pathname    = usePathname();
  const pageTitle   = getPageTitle(pathname);
  const breadcrumbs = getBreadcrumbs(pathname);

  const initials = user?.name
    ? user.name.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2)
    : "A";

  return (
    <Flex
      as="header"
      position="fixed" top={0} left={0} right={0}
      h={`${T.headerHeight}px`}
      zIndex={50}
      align="center"
      px={{ base: 3, md: 4, lg: 5 }}
      gap={{ base: 2, md: 3 }}
      style={{
        background: "rgba(var(--chakra-colors-bg-card-rgb, 255,255,255), 0.97)",
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderBottom: `1px solid ${T.borderDefault}`,
        boxShadow: "0 1px 0 rgba(0,0,0,0.03), 0 4px 20px rgba(0,0,0,0.04)",
      }}
      bg="bg.card"
      borderBottom="1px solid"
      borderColor="border.default"
    >
      {/* ── Brand mark ───────────────────────────────────────────────── */}
      <Flex align="center" gap={2} flexShrink={0}>
        <div style={{
          width: 32, height: 32, background: T.brandGrad, borderRadius: 10,
          display: "flex", alignItems: "center", justifyContent: "center",
          boxShadow: T.brandGlow, flexShrink: 0,
        }}>
          <Sparkles size={15} color="#fff" />
        </div>
        {/* Brand name — shown only when sidebar is open AND on md+ */}
        <Box
          as="span"
          overflow="hidden"
          display={{ base: "none", md: "block" }}
          style={{
            maxWidth: isOpen ? 64 : 0,
            opacity: isOpen ? 1 : 0,
            transition: "max-width 0.25s ease, opacity 0.2s ease",
            whiteSpace: "nowrap",
          }}
        >
          <span style={{
            fontSize: 14, fontWeight: 800, color: T.textPrimary,
            fontFamily: "var(--font-geist-mono, monospace)", letterSpacing: "-0.4px",
          }}>
            Admin
          </span>
        </Box>
      </Flex>

      {/* ── Hamburger ────────────────────────────────────────────────── */}
      <HamburgerButton isOpen={isOpen} onClick={onToggle} />

      {/* ── Divider ──────────────────────────────────────────────────── */}
      <Box w="1px" h="20px" bg="border.default" flexShrink={0} display={{ base: "none", sm: "block" }} />

      {/* ── Breadcrumb ───────────────────────────────────────────────── */}
      <Box flex={1} minW={0} overflow="hidden">
        <Breadcrumb breadcrumbs={breadcrumbs} pageTitle={pageTitle} />
      </Box>

      {/* ── Right actions ────────────────────────────────────────────── */}
      <Flex align="center" gap={{ base: 1.5, md: 2 }} flexShrink={0}>

        {/* Search — desktop only */}
        <Box display={{ base: "none", lg: "block" }}>
          <SearchBar />
        </Box>

        <BellButton />

        {/* Divider — tablet+ */}
        <Box w="1px" h="20px" bg="border.default" display={{ base: "none", md: "block" }} />

        {/* Role badge — desktop only */}
        {user?.name && (
          <Box display={{ base: "none", lg: "block" }}>
            <div style={{
              padding: "3px 10px",
              background: T.brandGradSoft,
              border: `1px solid ${T.brandBorder}`,
              borderRadius: 20,
            }}>
              <span style={{
                fontSize: 9, fontWeight: 700, color: T.brandText,
                textTransform: "uppercase", letterSpacing: "0.1em",
                fontFamily: "var(--font-plus-jakarta-sans, system-ui)",
              }}>
                {user.name}
              </span>
            </div>
          </Box>
        )}

        {/* Avatar only — mobile */}
        <Box display={{ base: "flex", md: "none" }} alignItems="center">
          <UserAvatar initials={initials} />
        </Box>

        {/* Full user pill — tablet+ */}
        <Box display={{ base: "none", md: "block" }}>
          <UserPill user={user} initials={initials} />
        </Box>

      </Flex>
    </Flex>
  );
}

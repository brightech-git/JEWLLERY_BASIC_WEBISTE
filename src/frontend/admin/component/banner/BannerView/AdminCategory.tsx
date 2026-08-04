// ─── AdminCategory.tsx (BannerView) ──────────────────────────────────────────
"use client";

import { useState, useEffect, useRef } from "react";
import { Box, Flex, Text, Button, HStack, Spinner } from "@chakra-ui/react";
import { toaster } from "@/frontend/admin/components/ui/toaster";
import { CapitalizedInput } from "@/frontend/admin/components/ui/CapitalizedInput";
import { NativeSelectWrapper } from "@/frontend/admin/components/ui/NativeSelectWrapper";
import { Check, TriangleAlert, ChevronDown, ChevronRight } from "lucide-react";
import CategoryBanner, { Category } from "../BannerTemplates/CategoryBanner";

// ─── Primitives ───────────────────────────────────────────────────────────────

function ColorPick({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <HStack gap={1.5} flexShrink={0}>
      <Box as="label" w="20px" h="20px" borderRadius="4px" border="1px solid" borderColor="gray.300"
        cursor="pointer" position="relative" overflow="hidden">
        <input type="color" value={value}
          onChange={(e) => onChange(e.target.value)}
          style={{ position: "absolute", inset: 0, width: "200%", height: "200%", opacity: 0, cursor: "pointer" }} />
        <Box w="full" h="full" bg={value} />
      </Box>
      <CapitalizedInput field="color" value={value.toUpperCase()} onChange={(_, v) => onChange(v)}
        type="text" size="xs" maxWidth="62px" fontSize="10px" />
    </HStack>
  );
}

function OnOff({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <Flex as="button" align="center" h="22px" borderRadius="full" overflow="hidden"
      border="1px solid" borderColor={value ? "teal.400" : "gray.300"}
      bg={value ? "teal.50" : "gray.100"} cursor="pointer" flexShrink={0}
      onClick={() => onChange(!value)} _hover={{ borderColor: value ? "teal.500" : "gray.400" }}>
      <Box px={2} bg={value ? "teal.500" : "transparent"} color={value ? "white" : "gray.400"}
        fontSize="9px" fontWeight="700" gap="0.06em" h="full" display="flex" alignItems="center">ON</Box>
      <Box px={2} bg={!value ? "gray.400" : "transparent"} color={!value ? "white" : "gray.400"}
        fontSize="9px" fontWeight="700" gap="0.06em" h="full" display="flex" alignItems="center">OFF</Box>
    </Flex>
  );
}

function NumInput({ value, onChange, min = 0, max = 999 }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number;
}) {
  return (
    <CapitalizedInput field="num" value={String(value)}
      onChange={(_, v) => { const n = Number(v); if (!isNaN(n) && n >= min) onChange(n); }}
      type="number" max={max} size="xs" maxWidth="74px" allowDecimal={false} />
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <Flex align="center" justify="space-between" px={3} py="5px" gap={2}
      _hover={{ bg: "gray.50" }} borderBottom="0.5px solid" borderColor="gray.100">

      <Text fontSize="11px" color="gray.600" fontWeight="500" flex={1} lineClamp={1} truncate >{label}</Text>
      <span>
        {children}
      </span>

    </Flex>
  );
}

function Section({ title, children, defaultOpen = false }: {
  title: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <Box borderBottom="1px solid" borderColor="gray.100">
      <Flex align="center" justify="space-between" px={3} py={2} cursor="pointer"
        bg={open ? "gray.50" : "white"} _hover={{ bg: "gray.50" }} onClick={() => setOpen(!open)}>
        <Text fontSize="10px" fontWeight="800" color="gray.500"
          textTransform="uppercase" gap="0.08em">{title}</Text>
        {open
          ? <ChevronDown size={12} color="gray" />
          : <ChevronRight size={12} color="gray" />}
      </Flex>
      {open && <Box pb={1}>{children}</Box>}
    </Box>
  );
}

// ─── Types & Defaults ─────────────────────────────────────────────────────────

export interface AdminCategorySettings {
  textColor: string;
  header: string;
  showHeader: boolean;
  headerAlign: "left" | "center" | "right";
  headerFontSize: number;
  gradientEnabled: boolean;
  gradientColor1: string;
  gradientColor2: string;
  gradientAngle: number;
  buttonPosition: "top-right" | "bottom-center" | "left-right" | "none";
  autoScroll: boolean;
  draggable: boolean;
  gap: number;
  borderRadius: string;
  desktopHeight: number;
  tabletHeight: number;
  mobileHeight: number;
  infiniteLoop: boolean;
  paddingX: number;
  paddingY: number;
}

const DEFAULTS: AdminCategorySettings = {
  textColor: "#2d3748",
  header: "Shop by Category",
  showHeader: true,
  headerAlign: "center",
  headerFontSize: 30,
  gradientEnabled: false,
  gradientColor1: "#667eea",
  gradientColor2: "#764ba2",
  gradientAngle: 90,
  buttonPosition: "left-right",
  autoScroll: false,
  draggable: true,
  gap: 16,
  borderRadius: "12px",
  desktopHeight: 300,
  tabletHeight: 250,
  mobileHeight: 200,
  infiniteLoop: true,
  paddingX: 10,
  paddingY: 10,
};

const DEMO_CATEGORIES: Category[] = [
  { id: 1, title: "Electronics", image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=400&h=400&fit=crop" },
  { id: 2, title: "Fashion", image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=400&h=400&fit=crop" },
  { id: 3, title: "Home", image: "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=400&h=400&fit=crop" },
  { id: 4, title: "Sports", image: "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=400&h=400&fit=crop" },
  { id: 5, title: "Beauty", image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=400&fit=crop" },
  { id: 6, title: "Books", image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?w=400&h=400&fit=crop" },
];

// ─── Props ────────────────────────────────────────────────────────────────────

interface AdminCategoryProps {
  onSettingsChange?: (s: AdminCategorySettings) => void;
  previewCategories?: Category[];
  /**
   * When provided (e.g. navigating back from Step 3),
   * these settings are applied instead of loading from the DB/useBannerConfig.
   * This preserves all changes made during the current wizard session.
   */
  initialSettings?: AdminCategorySettings;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminCategory({
  onSettingsChange,
  previewCategories,
  initialSettings,
}: AdminCategoryProps) {
  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");

  const [s, setS] = useState<AdminCategorySettings>(initialSettings ?? DEFAULTS);
  const set = (k: keyof AdminCategorySettings, v: any) =>
    setS(prev => ({ ...prev, [k]: v }));

  // Divider drag
  const [panelW, setPanelW] = useState(300);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startW = useRef(300);

  const onDividerMouseDown = (e: React.MouseEvent) => {
    dragging.current = true;
    startX.current = e.clientX;
    startW.current = panelW;
    e.preventDefault();
  };

  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (!dragging.current) return;
      setPanelW(Math.max(220, Math.min(520, startW.current + (e.clientX - startX.current))));
    };
    const up = () => { dragging.current = false; };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
  }, []);

  // ── Notify parent whenever any setting changes ─────────────────────────────
  useEffect(() => { onSettingsChange?.(s); }, [s]);


  const handleAutoScroll = (v: boolean) => {
    setS(prev => ({ ...prev, autoScroll: v, buttonPosition: v ? "none" : prev.buttonPosition }));
  };

  const handleButtonPos = (v: string) => {
    setS(prev => ({
      ...prev,
      buttonPosition: v as AdminCategorySettings["buttonPosition"],
      autoScroll: v !== "none" ? false : prev.autoScroll,
    }));
  };

  const showButtons = s.buttonPosition !== "none" && !s.autoScroll;
  const displayCats = previewCategories?.length ? previewCategories : DEMO_CATEGORIES;
  const vpWidths: Record<string, string> = { desktop: "100%", tablet: "768px", mobile: "375px" };

  const getCurrentHeight = () => {
    if (viewport === "desktop") return s.desktopHeight;
    if (viewport === "tablet") return s.tabletHeight;
    return s.mobileHeight;
  };

  return (
    <Flex h="100%" overflow="hidden" bg="#f0f2f5">

      {/* ── Left Panel ── */}
      <Box flexShrink={0} bg="white" borderRight="1px solid" borderColor="gray.200"
        overflowY="auto" display="flex" flexDirection="column" style={{ width: panelW }}
        css={{
          "&::-webkit-scrollbar": { width: "3px" },
          "&::-webkit-scrollbar-thumb": { background: "#e2e8f0", borderRadius: "4px" },
        }}>

        {/* Sticky header */}
        <Flex align="center" justify="space-between" px={3} py={2.5}
          borderBottom="1px solid" borderColor="gray.100"
          position="sticky" top={0} bg="white" zIndex={10}>
          <Box>
            <Text fontSize="11px" fontWeight="800" color="gray.900"
              textTransform="uppercase" gap="0.08em">Category Banner</Text>
          </Box>
        </Flex>

        

        <Section title="Header" defaultOpen={true}>
          <Row label="Show header">
            <OnOff value={s.showHeader} onChange={v => set("showHeader", v)} />
          </Row>
          <Row label="Title (Mandatory)">
            <span>
              <CapitalizedInput field="header" value={s.header}
                onChange={(_, v) => set("header", v)}
                type="text" size="xs" maxWidth="118px" />
            </span>
            
          </Row>
          {s.showHeader && <>
            <Row label="Align">
              
              <NativeSelectWrapper value={s.headerAlign}
                onChange={e => set("headerAlign", e.target.value as any)}
                items={[
                  { label: "Left", value: "left" },
                  { label: "Center", value: "center" },
                  { label: "Right", value: "right" },
                ]}
                size="xs" maxWidth="90px" />
            </Row>
            <Row label="Font size (px)">
              <NumInput value={s.headerFontSize}
                onChange={v => set("headerFontSize", v)} min={12} max={72} />
            </Row>
          </>}
        </Section>

        <Section title="Typography">
          <Row label="Text color">
            <ColorPick value={s.textColor} onChange={v => set("textColor", v)} />
          </Row>
        </Section>

        <Section title="Background">
          <Row label="Gradient">
            <OnOff value={s.gradientEnabled} onChange={v => set("gradientEnabled", v)} />
          </Row>
          {s.gradientEnabled && <>
            <Row label="Color 1">
              <ColorPick value={s.gradientColor1} onChange={v => set("gradientColor1", v)} />
            </Row>
            <Row label="Color 2">
              <ColorPick value={s.gradientColor2} onChange={v => set("gradientColor2", v)} />
            </Row>
            <Row label={`Angle (${s.gradientAngle}°)`}>
              <Flex align="center" gap={1.5} w="120px">
                <input type="range" min={0} max={360} value={s.gradientAngle}
                  onChange={(e) => set("gradientAngle", Number(e.target.value))}
                  style={{ flex: 1, height: "4px", cursor: "pointer", accentColor: "teal" }} />
                <CapitalizedInput field="angle" value={String(s.gradientAngle)}
                  onChange={(_, v) => set("gradientAngle", isNaN(Number(v)) ? 90 : Number(v))}
                  type="number" max={360} size="xs" maxWidth="50px" allowDecimal={false} />
              </Flex>
            </Row>
            <Box mx={3} mb={2} h={4} borderRadius="md"
              style={{ background: `linear-gradient(${s.gradientAngle}deg, ${s.gradientColor1}, ${s.gradientColor2})` }} />
          </>}
        </Section>

        <Section title="Scroll & Behavior">
          <Row label="Infinite Loop">
            <OnOff value={s.infiniteLoop} onChange={v => set("infiniteLoop", v)} />
          </Row>
          <Row label="Auto‑scroll">
            <OnOff value={s.autoScroll} onChange={handleAutoScroll} />
          </Row>
          <Row label="Draggable">
            <OnOff value={s.draggable} onChange={v => set("draggable", v)} />
          </Row>
          <Row label="Buttons">
            <NativeSelectWrapper value={s.buttonPosition}
              onChange={e => handleButtonPos(e.target.value)}
              items={[
                { label: "None", value: "none" },
                { label: "Left & Right", value: "left-right" },
                { label: "Top Right", value: "top-right" },
                { label: "Bottom Center", value: "bottom-center" },
              ]}
              size="xs" maxWidth="110px" disabled={s.autoScroll} />
          </Row>
        </Section>

        <Section title="Card Settings">
          <Row label="Card Height (Desktop)">
              
            <NumInput value={s.desktopHeight}
              onChange={v => set("desktopHeight", v)} min={80} max={800} />
          </Row>
          <Row label="Card Height (Tablet)">
            <NumInput value={s.tabletHeight}
              onChange={v => set("tabletHeight", v)} min={80} max={800} />
          </Row>
          <Row label="Card Height (Mobile)">
            <NumInput value={s.mobileHeight}
              onChange={v => set("mobileHeight", v)} min={80} max={800} />
          </Row>
          <Row label="Gap between cards (px)">
            <NumInput value={s.gap} onChange={v => set("gap", v)} min={0} max={200} />
          </Row>
          <Row label="Border radius">
            <CapitalizedInput field="borderRadius" value={s.borderRadius}
              onChange={(_, v) => set("borderRadius", v)}
              type="text" size="xs" maxWidth="70px" />
          </Row>
        </Section>

        <Section title="Container Padding">
          <Row label="Padding X (Left & Right)">
            <NumInput value={s.paddingX} onChange={v => set("paddingX", v)} min={0} max={200} />
          </Row>
          <Row label="Padding Y (Top & Bottom)">
            <NumInput value={s.paddingY} onChange={v => set("paddingY", v)} min={0} max={200} />
          </Row>
        </Section>

        <Box h={4} />
      </Box>

      {/* ── Draggable Divider ── */}
      <Box w="4px" bg="gray.200" cursor="col-resize" flexShrink={0}
        onMouseDown={onDividerMouseDown} _hover={{ bg: "teal.300" }} transition="background 0.15s" />

      {/* ── Right: Preview ── */}
      <Flex flex={1} direction="column" overflow="hidden" minW={0}>
        {/* Toolbar */}
        <Flex align="center" justify="space-between" px={4} h="40px"
          bg="white" borderBottom="1px solid" borderColor="gray.200" flexShrink={0}>
          <HStack gap={1.5}>
            <Box w={2.5} h={2.5} borderRadius="full" bg="red.300" />
            <Box w={2.5} h={2.5} borderRadius="full" bg="yellow.300" />
            <Box w={2.5} h={2.5} borderRadius="full" bg="green.300" />
            <Box px={3} py={0.5} bg="gray.100" borderRadius="full"
              fontSize="10px" color="gray.400" fontFamily="mono">
              category-banner
            </Box>
          </HStack>
          <HStack gap={1}>
            {(["desktop", "tablet", "mobile"] as const).map(v => (
              <Box key={v} as="button" px={2.5} py={0.5} borderRadius="md" fontSize="10px"
                fontWeight={viewport === v ? "700" : "400"}
                bg={viewport === v ? "teal.50" : "transparent"}
                color={viewport === v ? "teal.700" : "gray.400"}
                border="1px solid" borderColor={viewport === v ? "teal.200" : "transparent"}
                cursor="pointer" onClick={() => setViewport(v)} _hover={{ color: "teal.600" }}>
                {v === "desktop" ? "🖥" : v === "tablet" ? "📱" : "📲"} {v}
              </Box>
            ))}
          </HStack>
        </Flex>

        {/* Canvas */}
        <Box flex={1} overflowY="auto" overflowX="auto" bg="#dde1e9"
          display="flex" justifyContent="center" pt={5} pb={8} px={4}>
          <Box w={vpWidths[viewport]} maxW="100%" transition="width 0.3s ease"
            bg="white" borderRadius="xl" boxShadow="0 4px 24px rgba(0,0,0,0.10)"
            overflow="hidden" minH="260px">
            <CategoryBanner
              categories={displayCats}
              header={s.header}
              showHeader={s.showHeader}
              headerAlign={s.headerAlign}
              headerFontSize={s.headerFontSize}
              textColor={s.textColor}
              backgroundGradient={s.gradientEnabled ? { colors: [s.gradientColor1, s.gradientColor2], angle: s.gradientAngle } : undefined}
              gap={s.gap}
              borderRadius={s.borderRadius}
              autoScroll={s.autoScroll}
              draggable={s.draggable}
              showButtons={showButtons}
              buttonPosition={showButtons ? s.buttonPosition as any : undefined}
              cardHeight={getCurrentHeight()}
              infiniteLoop={s.infiniteLoop}
              paddingX={s.paddingX}
              paddingY={s.paddingY}
            />
          </Box>
        </Box>
      </Flex>
    </Flex>
  );
}
// ─── AdminGrid.tsx (BannerView) ───────────────────────────────────────────────
"use client";

import { useState, useEffect, useRef } from "react";
import { Box, Flex, Text, Button, HStack, Spinner } from "@chakra-ui/react";
import { Check, TriangleAlert, ChevronDown, ChevronRight } from "lucide-react";
import { toaster } from "@/frontend/admin/components/ui/toaster";
import { CapitalizedInput } from "@/frontend/admin/components/ui/CapitalizedInput";
import { NativeSelectWrapper } from "@/frontend/admin/components/ui/NativeSelectWrapper";
import GridBanner, { GridBannerItem } from "../BannerTemplates/GridBanner";
import { LAYOUTS, GridLayoutType } from "../BannerTemplates/GridLayout";
import { useBreakpointValue } from "@chakra-ui/react";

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
      _hover={{ bg: "gray.50" }} transition="background 0.1s"
      borderBottom="0.5px solid" borderColor="gray.100">
      <Text fontSize="11px" color="gray.600" fontWeight="500" flex={1} lineClamp={1}>{label}</Text>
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

// ─── Layout Diagram ───────────────────────────────────────────────────────────

const CELL_COLOR = "#94a3b8";

function LayoutDiagram({ diagram, slots }: { diagram: string[][]; slots: number }) {
  const rows = diagram.length;
  const cols = diagram[0]?.length ?? 1;
  const cellW = Math.min(14, Math.floor(64 / cols));
  const cellH = Math.min(14, Math.floor(48 / rows));
  const g = 2;
  const rendered = new Set<string>();
  return (
    <svg width={cols * (cellW + g) - g} height={rows * (cellH + g) - g}
      viewBox={`0 0 ${cols * (cellW + g) - g} ${rows * (cellH + g) - g}`}>
      {diagram.map((row, ri) =>
        row.map((letter, ci) => {
          if (rendered.has(letter)) return null;
          let minR = ri, maxR = ri, minC = ci, maxC = ci;
          diagram.forEach((r2, r2i) =>
            r2.forEach((l2, c2i) => {
              if (l2 === letter) {
                minR = Math.min(minR, r2i); maxR = Math.max(maxR, r2i);
                minC = Math.min(minC, c2i); maxC = Math.max(maxC, c2i);
              }
            })
          );
          rendered.add(letter);
          const idx = "abcdef".indexOf(letter);
          return (
            <rect key={letter}
              x={minC * (cellW + g)} y={minR * (cellH + g)}
              width={(maxC - minC + 1) * (cellW + g) - g}
              height={(maxR - minR + 1) * (cellH + g) - g}
              rx={2} fill={CELL_COLOR} opacity={idx < slots ? 1 : 0.2} />
          );
        })
      )}
    </svg>
  );
}

function LayoutPicker({ value, onChange }: {
  value: GridLayoutType; onChange: (v: GridLayoutType) => void;
}) {
  return (
    <Flex gap={2} flexWrap="wrap" p={2}>
      {(Object.keys(LAYOUTS) as GridLayoutType[]).map((key) => {
        const def = LAYOUTS[key];
        const active = value === key;
        return (
          <Box key={key} as="button" px={1.5} py={1.5} borderRadius="6px" border="1.5px solid"
            borderColor={active ? "teal.400" : "gray.200"}
            bg={active ? "teal.50" : "white"}
            cursor="pointer" transition="all 0.15s" onClick={() => onChange(key)}
            _hover={{ borderColor: "teal.300", bg: "teal.50" }}
            display="flex" flexDirection="column" alignItems="center" gap={1}>
            <LayoutDiagram diagram={def.diagram} slots={def.slots} />
            <Text fontSize="9px" fontWeight={active ? "700" : "500"}
              color={active ? "teal.700" : "gray.500"} fontFamily="mono" lineHeight="1">
              {key} ({def.slots} img)
            </Text>
          </Box>
        );
      })}
    </Flex>
  );
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULTS: AdminGridSettings = {
  desktopLayout: "1:1:2" as GridLayoutType,
  mobileLayout: "1:1:2" as GridLayoutType,
  header: "Grid Banner",
  showHeader: true,
  headerAlign: "center",
  headerFontSize: 32,
  headerTextColor: "#2d3748",
  desktopHeight: 480,
  tabletHeight: 360,
  mobileHeight: 260,
  isAspectRatio: false,
  gap: 10,
  borderRadius: "12px",
  gradientEnabled: false,
  gradientColor1: "#667eea",
  gradientColor2: "#764ba2",
  gradientAngle: 135,
  paddingX: 10,
  paddingY: 10,
};

const DEMO_IMAGES = [
  "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1517649763962-0c623066013b?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&h=800&fit=crop",
  "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&h=800&fit=crop",
];

// ─── Props ────────────────────────────────────────────────────────────────────

export interface AdminGridSettings {
  desktopLayout: GridLayoutType;
  mobileLayout : GridLayoutType;
  header: string;
  showHeader: boolean;
  headerAlign: "left" | "center" | "right";
  headerFontSize: number;
  headerTextColor: string;
  desktopHeight: number;
  tabletHeight: number;
  mobileHeight: number;
  isAspectRatio: boolean | false;
  gap: number;
  borderRadius: string;
  gradientEnabled: boolean;
  gradientColor1: string;
  gradientColor2: string;
  gradientAngle: number;
  paddingX: number;
  paddingY: number;
}

interface AdminGridProps {
  onSettingsChange?: (s: AdminGridSettings) => void;
  previewImages?: string[];
  /**
   * When provided (e.g. navigating back from Step 3),
   * these settings are applied instead of loading from the DB/useBannerConfig.
   * This preserves all changes made during the current wizard session.
   */
  initialSettings?: AdminGridSettings;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminGrid({ onSettingsChange, previewImages, initialSettings }: AdminGridProps) {

  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");

  const init = initialSettings ?? DEFAULTS;
  const [desktopLayout, setDesktopLayout] = useState(init.desktopLayout);
  const [mobileLayout ,setMobileLayout] =useState(init.mobileLayout)
  const [header, setHeader] = useState(init.header);
  const [showHeader, setShowHeader] = useState(init.showHeader);
  const [headerAlign, setHeaderAlign] = useState(init.headerAlign);
  const [headerFontSize, setHeaderFontSize] = useState(init.headerFontSize);
  const [headerTextColor, setHeaderTextColor] = useState(init.headerTextColor);
  const [desktopHeight, setDesktopHeight] = useState(init.desktopHeight);
  const [tabletHeight, setTabletHeight] = useState(init.tabletHeight);
  const [mobileHeight, setMobileHeight] = useState(init.mobileHeight);
  const [isAspectRatio, setisAspectRatio] = useState(init.isAspectRatio);
  const [gap, setGap] = useState(init.gap);
  const [borderRadius, setBorderRadius] = useState(init.borderRadius);
  const [gradientEnabled, setGradientEnabled] = useState(init.gradientEnabled);
  const [gradientColor1, setGradientColor1] = useState(init.gradientColor1);
  const [gradientColor2, setGradientColor2] = useState(init.gradientColor2);
  const [gradientAngle, setGradientAngle] = useState(init.gradientAngle);
  const [paddingX, setPaddingX] = useState(init.paddingX);
  const [paddingY, setPaddingY] = useState(init.paddingY);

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

  // ── Apply a settings object to all local state atoms ──────────────────────
  const applySettings = (s: Record<string, any>) => {
    if (s.layout !== undefined) setDesktopLayout(s.layout);
    if (s.layout !== undefined) setDesktopLayout(s.layout);
    if (s.header !== undefined) setHeader(s.header);
    else if (s.headerTitle !== undefined) setHeader(s.headerTitle);
    if (s.showHeader !== undefined) setShowHeader(s.showHeader);
    if (s.headerAlign !== undefined) setHeaderAlign(s.headerAlign);
    if (s.headerFontSize !== undefined) setHeaderFontSize(s.headerFontSize);
    if (s.headerTextColor !== undefined) setHeaderTextColor(s.headerTextColor);
    if (s.desktopHeight !== undefined) setDesktopHeight(s.desktopHeight);
    if (s.tabletHeight !== undefined) setTabletHeight(s.tabletHeight);
    if (s.mobileHeight !== undefined) setMobileHeight(s.mobileHeight);
    if (s.isAspectRatio !== undefined) setisAspectRatio(s.isAspectRatio);
    if (s.gap !== undefined) setGap(s.gap);
    if (s.borderRadius !== undefined) setBorderRadius(s.borderRadius);
    if (s.gradientEnabled !== undefined) setGradientEnabled(s.gradientEnabled);
    if (s.gradientColor1 !== undefined) setGradientColor1(s.gradientColor1);
    if (s.gradientColor2 !== undefined) setGradientColor2(s.gradientColor2);
    if (s.gradientAngle !== undefined) setGradientAngle(s.gradientAngle);
    if (s.paddingX !== undefined) setPaddingX(s.paddingX);
    if (s.paddingY !== undefined) setPaddingY(s.paddingY);
  };

  const collectSettings = (): AdminGridSettings => ({
    desktopLayout,mobileLayout, header, showHeader, headerAlign, headerFontSize, headerTextColor,
    desktopHeight, tabletHeight, mobileHeight, isAspectRatio, gap, borderRadius,
    gradientEnabled, gradientColor1, gradientColor2, gradientAngle, paddingX, paddingY,
  });

  // ── Notify parent whenever any setting changes ─────────────────────────────
  useEffect(() => {
    onSettingsChange?.(collectSettings());
  }, [
    desktopLayout,mobileLayout, header, showHeader, headerAlign, headerFontSize, headerTextColor,
    desktopHeight, tabletHeight, mobileHeight, isAspectRatio, gap, borderRadius,
    gradientEnabled, gradientColor1, gradientColor2, gradientAngle, paddingX, paddingY,
  ]);



  const displayImages = previewImages?.length ? previewImages : DEMO_IMAGES;
  const demoItems: GridBannerItem[] = displayImages.map((img, i) => ({ id: i + 1, image: img }));
  const vpWidths: Record<string, string> = { desktop: "100%", tablet: "768px", mobile: "375px" };

  const getCurrentHeight = () => {
    if (viewport === "desktop") return desktopHeight;
    if (viewport === "tablet") return tabletHeight;
    return mobileHeight;
  };

  return (
    <Flex h="100%" overflow="hidden" bg="#f0f2f5">
      {/* ── Left Panel ── */}
      <Box
        flexShrink={0} bg="white" borderRight="1px solid" borderColor="gray.200"
        overflowY="auto" display="flex" flexDirection="column" style={{ width: panelW }}
        css={{
          "&::-webkit-scrollbar": { width: "3px" },
          "&::-webkit-scrollbar-thumb": { background: "#e2e8f0", borderRadius: "4px" },
        }}
      >
        {/* Sticky header */}
        <Flex align="center" justify="space-between" px={3} py={2.5}
          borderBottom="1px solid" borderColor="gray.100"
          position="sticky" top={0} bg="white" zIndex={10}>
          <Box>
            <Text fontSize="11px" fontWeight="800" color="gray.900"
              textTransform="uppercase" gap="0.08em">Grid Banner</Text>
          </Box>
    
        </Flex>


        <Section title="Header" defaultOpen={true}>
          <Row label="Show header">
            <OnOff value={showHeader} onChange={setShowHeader} />
          </Row>
          <Row label="Title (Mandatory)">
            <CapitalizedInput field="header" value={header}
              onChange={(_, v) => setHeader(v)}
              type="text" size="xs" maxWidth="118px" />
          </Row>
          {showHeader && <>
            <Row label="Align">
              <NativeSelectWrapper value={headerAlign}
                onChange={e => setHeaderAlign(e.target.value as any)}
                items={[
                  { label: "Left", value: "left" },
                  { label: "Center", value: "center" },
                  { label: "Right", value: "right" },
                ]}
                size="xs" maxWidth="90px" />
            </Row>
            <Row label="Font size (px)">
              <NumInput value={headerFontSize} onChange={setHeaderFontSize} min={12} max={72} />
            </Row>
            <Row label="Text color">
              <ColorPick value={headerTextColor} onChange={setHeaderTextColor} />
            </Row>
          </>}
        </Section>

        <Section title="Desktop Layout" defaultOpen={true}>
          <LayoutPicker value={desktopLayout} onChange={setDesktopLayout} />
        </Section>

        <Section title="Mobile Layout" defaultOpen={true}>
          <LayoutPicker value={mobileLayout} onChange={setMobileLayout} />
        </Section>

        <Section title="Height">
          <Row label="Ratio">
            <OnOff value={isAspectRatio} onChange={setisAspectRatio} />
          </Row>
          <Row label="🖥 Desktop">
            <NumInput value={desktopHeight} onChange={setDesktopHeight} min={10} max={900} />
          </Row>
          <Row label="📱 Tablet">
            <NumInput value={tabletHeight} onChange={setTabletHeight} min={10} max={900} />
          </Row>
          <Row label="📲 Mobile">
            <NumInput value={mobileHeight} onChange={setMobileHeight} min={10} max={900} />
          </Row>
        </Section>

        <Section title="Dimensions">

          <Row label="Gap (px)">
            <NumInput value={gap} onChange={setGap} min={0} max={60} />
          </Row>
          <Row label="Border radius">
            <CapitalizedInput field="borderRadius" value={borderRadius}
              onChange={(_, v) => setBorderRadius(v)}
              type="text" size="xs" maxWidth="70px" />
          </Row>
        </Section>

        <Section title="Container Padding">
          <Row label="Padding X (Left & Right)">
            <NumInput value={paddingX} onChange={setPaddingX} min={0} max={200} />
          </Row>
          <Row label="Padding Y (Top & Bottom)">
            <NumInput value={paddingY} onChange={setPaddingY} min={0} max={200} />
          </Row>
        </Section>

        <Section title="Background">
          <Row label="Gradient">
            <OnOff value={gradientEnabled} onChange={setGradientEnabled} />
          </Row>
          {gradientEnabled && <>
            <Row label="Color 1">
              <ColorPick value={gradientColor1} onChange={setGradientColor1} />
            </Row>
            <Row label="Color 2">
              <ColorPick value={gradientColor2} onChange={setGradientColor2} />
            </Row>
            <Row label={`Angle (${gradientAngle}°)`}>
              <Flex align="center" gap={1.5} w="120px">
                <input type="range" min={0} max={360} value={gradientAngle}
                  onChange={(e) => setGradientAngle(Number(e.target.value))}
                  style={{ flex: 1, height: "4px", cursor: "pointer", accentColor: "teal" }} />
                <CapitalizedInput field="angle" value={String(gradientAngle)}
                  onChange={(_, v) => setGradientAngle(isNaN(Number(v)) ? 135 : Number(v))}
                  type="number" max={360} size="xs" maxWidth="50px" allowDecimal={false} />
              </Flex>
            </Row>
            <Box mx={3} mb={2} h={4} borderRadius="md"
              style={{ background: `linear-gradient(${gradientAngle}deg, ${gradientColor1}, ${gradientColor2})` }} />
          </>}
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
              grid-banner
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
            <GridBanner
              items={demoItems}
              desktopLayout={desktopLayout}
              mobileLayout={mobileLayout}
              isMobile={viewport !== "desktop" }
              header={header}
              showHeader={showHeader}
              headerAlign={headerAlign}
              headerFontSize={headerFontSize}
              headerTextColor={headerTextColor}
              height={getCurrentHeight()}
              isAspectRatio={isAspectRatio}
              gap={gap}
              borderRadius={borderRadius}
              gradientEnabled={gradientEnabled}
              gradientColor1={gradientColor1}
              gradientColor2={gradientColor2}
              gradientAngle={gradientAngle}
              paddingX={paddingX}
              paddingY={paddingY}
            />
          </Box>
        </Box>
      </Flex>
    </Flex>
  );
}
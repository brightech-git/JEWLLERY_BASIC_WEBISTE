// ─── AdminSlider.tsx (BannerView) ─────────────────────────────────────────────
"use client";

import { useState, useEffect, useRef } from "react";
import { Box, Flex, Text, Button, HStack, Spinner } from "@chakra-ui/react";
import { Check, TriangleAlert, ChevronDown, ChevronRight } from "lucide-react";
import { toaster } from "@/frontend/admin/components/ui/toaster";
import { CapitalizedInput } from "@/frontend/admin/components/ui/CapitalizedInput";
import { NativeSelectWrapper } from "@/frontend/admin/components/ui/NativeSelectWrapper";
import SliderBanner, {
  SliderSlide, AspectRatioKey, TransitionType, ArrowStyle, NavPosition, ASPECT_RATIOS,
} from "../BannerTemplates/SliderBanner";

// ─── Primitives ───────────────────────────────────────────────────────────────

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

function NumInput({ value, onChange, min = 0, max = 9999 }: {
  value: number; onChange: (v: number) => void; min?: number; max?: number;
}) {
  return (
    <CapitalizedInput field="num" value={String(value)}
      onChange={(_, v) => { const n = Number(v); if (!isNaN(n) && n >= min) onChange(n); }}
      type="number" max={max} size="xs" maxWidth="80px" allowDecimal={false} />
  );
}

function Row({ label, children, required }: { label: string; children: React.ReactNode; required?: boolean }) {
  return (
    <Flex align="center" justify="space-between" px={3} py="5px" gap={2}
      _hover={{ bg: "gray.50" }} transition="background 0.1s"
      borderBottom="0.5px solid" borderColor="gray.100">
      <Text fontSize="11px" color="gray.600" fontWeight="500" flex={1} lineClamp={1}>
        {label}
        {required && <Text as="span" color="red.400" ml={0.5}>*</Text>}
      </Text>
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
        <Text fontSize="10px" fontWeight="800" color="gray.500" textTransform="uppercase" gap="0.08em">
          {title}
        </Text>
        {open
          ? <ChevronDown size={12} color="gray" />
          : <ChevronRight size={12} color="gray" />}
      </Flex>
      {open && <Box pb={1}>{children}</Box>}
    </Box>
  );
}

// ─── Ratio Picker ─────────────────────────────────────────────────────────────

const ALL_RATIOS: AspectRatioKey[] = ["16:9", "4:3", "3:2", "1:1", "2:1", "21:9", "9:16", "3:4"];

function RatioPill({ value, active, onClick }: {
  value: AspectRatioKey; active: boolean; onClick: () => void;
}) {
  const ratio = ASPECT_RATIOS[value];
  const W = 32;
  const H = Math.round(W / ratio);
  const displayH = Math.min(H, 32);
  const displayW = ratio >= 1 ? W : Math.round(displayH * ratio);

  return (
    <Box as="button" onClick={onClick} display="flex" flexDirection="column" alignItems="center"
      gap={0.5} px={1.5} py={1.5} borderRadius="6px" border="1.5px solid"
      borderColor={active ? "teal.400" : "gray.200"}
      bg={active ? "teal.50" : "white"} cursor="pointer"
      _hover={{ borderColor: "teal.300", bg: "teal.50" }} transition="all 0.15s">
      <Box style={{ width: displayW, height: displayH }} borderRadius="2px"
        bg={active ? "teal.400" : "gray.300"} flexShrink={0} />
      <Text fontSize="8px" fontFamily="mono" fontWeight={active ? "700" : "500"}
        color={active ? "teal.700" : "gray.500"} lineHeight="1" mt={0.5}>
        {value}
      </Text>
    </Box>
  );
}

function RatioPicker({ label, value, onChange }: {
  label: string; value: AspectRatioKey; onChange: (v: AspectRatioKey) => void;
}) {
  return (
    <Box px={3} pt={1} pb={2}>
      <Text fontSize="10px" color="gray.500" fontWeight="600" mb={1.5}>{label}</Text>
      <Box display="flex" flexWrap="wrap" gap={1.5}>
        {ALL_RATIOS.map(r => (
          <RatioPill key={r} value={r} active={value === r} onClick={() => onChange(r)} />
        ))}
      </Box>
    </Box>
  );
}

// ─── Settings Type ────────────────────────────────────────────────────────────

export interface AdminSliderSettings {
  header: string;
  showHeader: boolean;

  // Ratios
  desktopRatio: AspectRatioKey;
  tabletRatio: AspectRatioKey;
  mobileRatio: AspectRatioKey;

  // Transition
  transition: TransitionType;
  transitionDuration: number;

  // Autoplay — interval fixed at 5000ms, pauseOnHover always true
  autoPlay: boolean;

  // Loop
  loop: boolean;

  // Navigation — showDots always true (hidden from UI)
  dotsPosition: NavPosition;
  showArrows: boolean;
  arrowStyle: ArrowStyle;

  // Visual — objectFit fixed "cover", overlay removed
  borderRadius: string;
}

export const SLIDER_DEFAULTS: AdminSliderSettings = {
  header: "",
  showHeader: false,
  desktopRatio: "16:9",
  tabletRatio: "16:9",
  mobileRatio: "4:3",
  transition: "slide",
  transitionDuration: 500,
  autoPlay: false,
  loop: true,
  dotsPosition: "bottom-center",
  showArrows: true,
  arrowStyle: "circle",
  borderRadius: "12px",
};

// Demo slides
const DEMO_SLIDES: SliderSlide[] = [
  {
    id: 1,
    desktopImage: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200&h=675&fit=crop",
    mobileImage: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&h=800&fit=crop",
    alt: "Electronics",
  },
  {
    id: 2,
    desktopImage: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200&h=675&fit=crop",
    mobileImage: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&h=800&fit=crop",
    alt: "Fashion",
  },
  {
    id: 3,
    desktopImage: "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=1200&h=675&fit=crop",
    mobileImage: "https://images.unsplash.com/photo-1484101403633-562f891dc89a?w=600&h=800&fit=crop",
    alt: "Home & Living",
  },
];

// ─── Props ────────────────────────────────────────────────────────────────────

interface AdminSliderProps {
  onSettingsChange?: (s: AdminSliderSettings) => void;
  previewSlides?: SliderSlide[];
  // ✅ FIX: initialSettings is now actually used (was declared but ignored before)
  initialSettings?: AdminSliderSettings;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function AdminSlider({ onSettingsChange, previewSlides, initialSettings }: AdminSliderProps) {


  // ✅ FIX: seed state from initialSettings if provided, otherwise use DEFAULTS
  const [s, setS] = useState<AdminSliderSettings>(initialSettings ?? SLIDER_DEFAULTS);
  const set = <K extends keyof AdminSliderSettings>(k: K, v: AdminSliderSettings[K]) =>
    setS(prev => ({ ...prev, [k]: v }));

  const [viewport, setViewport] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const [headerError, setHeaderError] = useState(false);

  // Draggable divider
  const [panelW, setPanelW] = useState(300);
  const dragging = useRef(false);
  const startX = useRef(0);
  const startW = useRef(300);
  const onDividerMouseDown = (e: React.MouseEvent) => {
    dragging.current = true; startX.current = e.clientX; startW.current = panelW; e.preventDefault();
  };
  useEffect(() => {
    const move = (e: MouseEvent) => {
      if (!dragging.current) return;
      setPanelW(Math.max(240, Math.min(540, startW.current + (e.clientX - startX.current))));
    };
    const up = () => { dragging.current = false; };
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    return () => { window.removeEventListener("mousemove", move); window.removeEventListener("mouseup", up); };
  }, []);

  // Notify parent whenever settings change
  useEffect(() => { onSettingsChange?.(s); }, [s]);

  


  const displaySlides = previewSlides && previewSlides.length > 0 ? previewSlides : DEMO_SLIDES;
  const vpWidths: Record<string, string> = { desktop: "100%", tablet: "768px", mobile: "375px" };
  const forcedRatio: AspectRatioKey =
    viewport === "desktop" ? s.desktopRatio :
      viewport === "tablet" ? s.tabletRatio : s.mobileRatio;

  return (
    <Flex h="100%" overflow="hidden" bg="#f0f2f5">

      {/* ─── LEFT PANEL ─────────────────────────────────────────────────────── */}
      <Box flexShrink={0} bg="white" borderRight="1px solid" borderColor="gray.200"
        overflowY="auto" display="flex" flexDirection="column"
        style={{ width: panelW }}
        css={{
          "&::-webkit-scrollbar": { width: "3px" },
          "&::-webkit-scrollbar-thumb": { background: "#e2e8f0", borderRadius: "4px" },
        }}>

        {/* Sticky header */}
        <Flex align="center" justify="space-between" px={3} py={2.5}
          borderBottom="1px solid" borderColor="gray.100"
          position="sticky" top={0} bg="white" zIndex={10}>
          <Box>
            <Text fontSize="11px" fontWeight="800" color="gray.900" textTransform="uppercase" gap="0.08em">
              Slider Banner
            </Text>
         
          </Box>
        
        </Flex>

        {/* ── Header ── */}
        <Section title="Header" defaultOpen={true}>
          <Row label="Show header">
            <OnOff value={s.showHeader} onChange={v => set("showHeader", v)} />
          </Row>
        
            <Box px={3} py={2}>
              <Text fontSize="10px" fontWeight="600" color="gray.500" mb={1}>
                Header Text <Text as="span" color="red.400">*</Text>
              </Text>
              <CapitalizedInput field="header" value={s.header}
                onChange={(_, v) => { set("header", v); if (v.trim()) setHeaderError(false); }}
                placeholder="e.g. Featured Products" size="xs" />
              {headerError && (
                <Text fontSize="9px" color="red.400" mt={1}>Header text is required when header is enabled</Text>
              )}
            </Box>
        
        </Section>

        {/* ── Aspect Ratios ── */}
        <Section title="Aspect Ratio" defaultOpen={true}>
          <RatioPicker label="🖥 Desktop" value={s.desktopRatio} onChange={v => set("desktopRatio", v)} />
          <RatioPicker label="📱 Tablet" value={s.tabletRatio} onChange={v => set("tabletRatio", v)} />
          <RatioPicker label="📲 Mobile" value={s.mobileRatio} onChange={v => set("mobileRatio", v)} />
        </Section>

        {/* ── Transition ── */}
        <Section title="Transition">
          <Row label="Effect">
            <NativeSelectWrapper value={s.transition}
              onChange={e => set("transition", e.target.value as TransitionType)}
              items={[
                { label: "Slide", value: "slide" },
                { label: "Fade", value: "fade" },
                { label: "Zoom Fade", value: "zoom-fade" },
              ]}
              size="xs" maxWidth="110px" />
          </Row>
          <Row label="Duration (ms)">
            <NumInput value={s.transitionDuration} onChange={v => set("transitionDuration", v)} min={100} max={2000} />
          </Row>
        </Section>

        {/* ── Autoplay — interval fixed 5s, pauseOnHover always true ── */}
        <Section title="Autoplay">
          <Row label="Auto play">
            <OnOff value={s.autoPlay} onChange={v => set("autoPlay", v)} />
          </Row>
          {s.autoPlay && (
            <Box px={3} py={1}>
              <Text fontSize="9px" color="gray.400">
                Slides every 5 s · Pauses on hover
              </Text>
            </Box>
          )}
        </Section>

        {/* ── Loop ── */}
        <Section title="Loop">
          <Row label="Infinite loop">
            <OnOff value={s.loop} onChange={v => set("loop", v)} />
          </Row>
        </Section>

        {/* ── Navigation ── */}
        <Section title="Navigation">
          <Row label="Show arrows">
            <OnOff value={s.showArrows} onChange={v => set("showArrows", v)} />
          </Row>
          {s.showArrows && (
            <Row label="Arrow style">
              <NativeSelectWrapper value={s.arrowStyle}
                onChange={e => set("arrowStyle", e.target.value as ArrowStyle)}
                items={[
                  { label: "Circle", value: "circle" },
                  { label: "Pill", value: "pill" },
                  { label: "Minimal", value: "minimal" },
                ]}
                size="xs" maxWidth="100px" />
            </Row>
          )}
          {/* Dots position — dots are always shown, only position is configurable */}
          <Row label="Dots position">
            <NativeSelectWrapper value={s.dotsPosition}
              onChange={e => set("dotsPosition", e.target.value as NavPosition)}
              items={[
                { label: "Bottom Center", value: "bottom-center" },
                { label: "Bottom Left", value: "bottom-left" },
                { label: "Bottom Right", value: "bottom-right" },
              ]}
              size="xs" maxWidth="120px" />
          </Row>
        </Section>

        {/* ── Visual — objectFit fixed "cover", overlay removed ── */}
        <Section title="Visual">
          <Row label="Border radius">
            <CapitalizedInput field="borderRadius" value={s.borderRadius}
              onChange={(_, v) => set("borderRadius", v)}
              type="text" size="xs" maxWidth="72px" />
          </Row>
          <Box px={3} py={1}>
            <Text fontSize="9px" color="gray.400">Object fit: cover (fixed)</Text>
          </Box>
        </Section>

        <Box h={4} />
      </Box>

      {/* ── Draggable Divider ── */}
      <Box w="4px" bg="gray.200" cursor="col-resize" flexShrink={0}
        onMouseDown={onDividerMouseDown} _hover={{ bg: "teal.300" }} transition="background 0.15s" />

      {/* ─── RIGHT: PREVIEW ─────────────────────────────────────────────────── */}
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
              slider-banner
            </Box>
          </HStack>

          <Box px={2.5} py={0.5} borderRadius="full" bg="teal.50" border="1px solid" borderColor="teal.100">
            <Text fontSize="10px" fontWeight="700" color="teal.600" fontFamily="mono">
              {forcedRatio}
            </Text>
          </Box>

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
          display="flex" justifyContent="center" alignItems="flex-start"
          pt={5} pb={8} px={4}>
          <Box w={vpWidths[viewport]} maxW="100%" transition="width 0.3s ease"
            bg="white" borderRadius="xl" boxShadow="0 4px 24px rgba(0,0,0,0.10)" overflow="hidden">

            {/* Header preview */}
            {s.showHeader && s.header && (
              <Box px={4} pt={3} pb={1}>
                <Text fontSize="15px" fontWeight="700" color="gray.800">{s.header}</Text>
              </Box>
            )}

            <SliderBanner
              slides={displaySlides}
              // Force current viewport's ratio for accurate preview
              desktopRatio={viewport === "desktop" ? s.desktopRatio : viewport === "tablet" ? s.tabletRatio : s.mobileRatio}
              tabletRatio={s.tabletRatio}
              mobileRatio={s.mobileRatio}
              transition={s.transition}
              transitionDuration={s.transitionDuration}
              autoPlay={s.autoPlay}
              autoPlayInterval={5000}    // ✅ Fixed at 5 seconds
              pauseOnHover={true}        // ✅ Always true
              loop={s.loop}
              showDots={true}            // ✅ Always show dots
              dotsPosition={s.dotsPosition}
              showArrows={s.showArrows}
              arrowStyle={s.arrowStyle}
              borderRadius={s.borderRadius}
              objectFit="cover"          // ✅ Always cover
              overlayEnabled={false}     // ✅ Overlay removed
            />
          </Box>
        </Box>
      </Flex>
    </Flex>
  );
}
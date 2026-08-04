// ─── SliderBanner.tsx (BannerTemplates) ──────────────────────────────────────
"use client";

import { useEffect, useRef, useState, useCallback, useId } from "react";
import {
  Box,
  Flex,
  Button,
  Image,
  AspectRatio,
  useBreakpointValue,
} from "@chakra-ui/react";
// ─── Aspect Ratio Helpers ─────────────────────────────────────────────────────

export type AspectRatioKey =
  | "16:9" | "4:3" | "3:2" | "1:1" | "2:1" | "21:9" | "9:16" | "3:4";

export const ASPECT_RATIOS: Record<AspectRatioKey, number> = {
  "16:9": 16 / 9,
  "4:3":  4  / 3,
  "3:2":  3  / 2,
  "1:1":  1  / 1,
  "2:1":  2  / 1,
  "21:9": 21 / 9,
  "9:16": 9  / 16,
  "3:4":  3  / 4,
};

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SliderSlide {
  id: string | number;
  desktopImage: string;
  mobileImage?: string;
  tabletImage?: string;
  alt?: string;
  href?: string;
  onClick?: (slide: SliderSlide) => void;
}

export type TransitionType = "slide" | "fade" | "zoom-fade";
export type NavPosition    = "bottom-center" | "bottom-left" | "bottom-right" | "hidden";
export type ArrowStyle     = "circle" | "pill" | "minimal";

export interface SliderBannerProps {
  slides?: SliderSlide[];
  desktopRatio?: AspectRatioKey;
  tabletRatio?:  AspectRatioKey;
  mobileRatio?:  AspectRatioKey;
  transition?: TransitionType;
  transitionDuration?: number;
  autoPlay?: boolean;
  autoPlayInterval?: number;
  pauseOnHover?: boolean;
  loop?: boolean;
  showDots?: boolean;
  dotsPosition?: NavPosition;
  showArrows?: boolean;
  arrowStyle?: ArrowStyle;
  borderRadius?: string;
  objectFit?: "cover" | "contain";
  overlayColor?: string;
  overlayEnabled?: boolean;

  /**
   * FIX 1 — forceViewport
   * When set, overrides the internal window.innerWidth breakpoint detection.
   * Pass "mobile" or "desktop" from the Step-3 preview toggle so the preview
   * pane shows the correct ratio and image source regardless of actual screen size.
   */
  forceViewport?: "desktop" | "tablet" | "mobile";
}

// ─── Arrow SVGs ───────────────────────────────────────────────────────────────

function PrevIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2.5"
        strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}
function NextIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2.5"
        strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ─── Arrow Button ─────────────────────────────────────────────────────────────

function ArrowBtn({
  dir, style: arrowStyle, onClick,
}: { dir: "prev" | "next"; style: ArrowStyle; onClick: () => void }) {
  const baseStyles = {
    position: "absolute" as const,
    top: "50%",
    transform: "translateY(-50%)",
    zIndex: 10,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    transition: "all 0.18s",
    color: "white",
  };

  const styleMap: Record<ArrowStyle, any> = {
    circle: {
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      bg: "rgba(0,0,0,0.45)",
      backdropFilter: "blur(6px)",
      border: "1px solid rgba(255,255,255,0.25)",
    },
    pill: {
      width: "36px",
      height: "54px",
      borderRadius: "8px",
      bg: "rgba(0,0,0,0.45)",
      backdropFilter: "blur(6px)",
      border: "1px solid rgba(255,255,255,0.2)",
    },
    minimal: {
      width: "32px",
      height: "32px",
      borderRadius: "6px",
      bg: "rgba(255,255,255,0.15)",
      backdropFilter: "blur(4px)",
    },
  };

  const positionStyle = {
    [dir === "prev" ? "left" : "right"]: arrowStyle === "minimal" ? "8px" : "12px",
  };

  return (
    <Button
      css={{ ...baseStyles, ...styleMap[arrowStyle], ...positionStyle }}
      onClick={onClick}
      variant="outline"
      minW="auto"
      p={0}
    >
      {dir === "prev" ? <PrevIcon /> : <NextIcon />}
    </Button>
  );
}

// ─── Dots ─────────────────────────────────────────────────────────────────────

function Dots({
  count, active, position, onChange,
}: { count: number; active: number; position: NavPosition; onChange: (i: number) => void }) {
  if (position === "hidden") return null;
  
  const justify = position === "bottom-left" ? "flex-start"
    : position === "bottom-right" ? "flex-end" : "center";
    
  return (
    <Flex
      position="absolute"
      bottom="12px"
      left={0}
      right={0}
      justify={justify}
      gap="6px"
      px="16px"
      zIndex={10}
      pointerEvents="none"
    >
      {Array.from({ length: count }).map((_, i) => (
        <Box
          key={i}
          as="button"
          onClick={() => onChange(i)}
          w={i === active ? "22px" : "8px"}
          h="8px"
          borderRadius="4px"
          border="none"
          cursor="pointer"
          bg={i === active ? "white" : "rgba(255,255,255,0.45)"}
          transition="all 0.3s"
          p={0}
          pointerEvents="all"
        />
      ))}
    </Flex>
  );
}

// ─── Slide transitions ────────────────────────────────────────────────────────

function getSlideStyle(
  idx: number, active: number, total: number,
  transition: TransitionType, dur: number,
): React.CSSProperties {
  const base: React.CSSProperties = {
    position: "absolute", inset: 0, width: "100%", height: "100%",
    transition: `all ${dur}ms cubic-bezier(0.4,0,0.2,1)`,
  };

  if (transition === "fade" || transition === "zoom-fade") {
    return {
      ...base,
      opacity: idx === active ? 1 : 0,
      transform: transition === "zoom-fade"
        ? idx === active ? "scale(1)" : "scale(1.04)"
        : "none",
      pointerEvents: idx === active ? "auto" : "none" as const,
    };
  }

  const offset = idx - active;
  return {
    ...base,
    transform: `translateX(${offset * 100}%)`,
    pointerEvents: idx === active ? "auto" : "none" as const,
  };
}

// ─── Breakpoint hook (real window width) ─────────────────────────────────────
// Used only when forceViewport is NOT provided.

function useBreakpoint(): "mobile" | "tablet" | "desktop" {
  const [bp, setBp] = useState<"mobile" | "tablet" | "desktop">("desktop");
  useEffect(() => {
    const update = () => {
      const w = window.innerWidth;
      setBp(w < 640 ? "mobile" : w < 1024 ? "tablet" : "desktop");
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return bp;
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function SliderBanner({
  slides = [],
  desktopRatio = "16:9",
  tabletRatio  = "16:9",
  mobileRatio  = "4:3",
  transition = "slide",
  transitionDuration = 500,
  autoPlay = false,
  autoPlayInterval = 3500,
  pauseOnHover = true,
  loop = true,
  showDots = true,
  dotsPosition = "bottom-center",
  showArrows = true,
  arrowStyle = "circle",
  borderRadius = "12px",
  objectFit = "cover",
  overlayEnabled = false,
  overlayColor = "rgba(0,0,0,0.15)",
  // FIX 1: new prop — when set, bypasses window.innerWidth detection
  forceViewport,
}: SliderBannerProps) {
  const [active, setActive]   = useState(0);
  const [hovered, setHovered] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // FIX 2: stable uid via useId — never changes across re-renders or ratio changes
  // useId returns ":r0:" style strings; strip colons so it's a valid CSS id
  const rawId = useId();
  const uid = "sb" + rawId.replace(/:/g, "");

  // FIX 1: forceViewport overrides real breakpoint
  const detectedBp = useBreakpoint();
  const bp = forceViewport ?? detectedBp;

  const total = slides.length;

  // Ratio padding values
  const ratioPadding = {
    desktop: `${(1 / ASPECT_RATIOS[desktopRatio]) * 100}%`,
    tablet:  `${(1 / ASPECT_RATIOS[tabletRatio])  * 100}%`,
    mobile:  `${(1 / ASPECT_RATIOS[mobileRatio])  * 100}%`,
  };

  // FIX 3: clamp is now stable via useCallback so startTimer closure is correct
  const clamp = useCallback((i: number) => {
    if (loop) return (i + total) % total;
    return Math.max(0, Math.min(total - 1, i));
  }, [loop, total]);

  const goTo = useCallback((i: number) => {
    setActive(clamp(i));
  }, [clamp]);

  const next = useCallback(() => setActive(a => clamp(a + 1)), [clamp]);
  const prev = useCallback(() => setActive(a => clamp(a - 1)), [clamp]);

  // Autoplay
  const clearTimer = () => { if (timerRef.current) clearTimeout(timerRef.current); };

  const startTimer = useCallback(() => {
    clearTimer();
    if (!autoPlay) return;
    timerRef.current = setTimeout(() => {
      setActive(a => clamp(a + 1));
    }, autoPlayInterval);
  }, [autoPlay, autoPlayInterval, clamp]);

  useEffect(() => {
    if (autoPlay && !(pauseOnHover && hovered)) startTimer();
    return clearTimer;
  }, [active, autoPlay, hovered, pauseOnHover, startTimer]);

  // Touch swipe
  const touchStartX = useRef(0);
  const onTouchStart = (e: React.TouchEvent) => { touchStartX.current = e.touches[0].clientX; };
  const onTouchEnd   = (e: React.TouchEvent) => {
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) diff > 0 ? next() : prev();
  };

  // Keyboard
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") prev();
      if (e.key === "ArrowRight") next();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [next, prev]);

  // Image src resolver — uses resolved bp (forceViewport or real breakpoint)
  const getImage = (slide: SliderSlide) => {
    if (bp === "mobile" && slide.mobileImage) return slide.mobileImage;
    if (bp === "tablet" && slide.tabletImage) return slide.tabletImage;
    return slide.desktopImage;
  };

  if (total === 0) return null;

  return (
    <>
      {/*
        FIX 2: uid is stable (from useId), so this <style> is injected once
        and never causes a flash when ratio settings change.
        The responsive @media rules still work for real viewport usage;
        when forceViewport is set the correct ratio is already applied via
        the paddingtop inline style override below.
      */}
      <style>{`
        #${uid}-ratio { padding-top: ${ratioPadding.desktop}; }
        @media (max-width: 1023px) { #${uid}-ratio { padding-top: ${ratioPadding.tablet}; } }
        @media (max-width: 639px)  { #${uid}-ratio { padding-top: ${ratioPadding.mobile}; } }
      `}</style>

      <Box
        w="100%"
        position="relative"
        fontFamily="-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {/*
          FIX 1 (continued): when forceViewport is set, override padding-top
          via inline style so the ratio sizer immediately reflects the preview
          toggle — no dependency on @media queries or actual window width.
        */}
        <Box
          id={`${uid}-ratio`}
          w="100%"
          position="relative"
          css={{
            // Inline override takes priority over the injected <style> block
            ...(forceViewport
              ? { paddingTop: ratioPadding[forceViewport] }
              : {}),
          }}
        >
          {/* Slide track */}
          <Box
            position="absolute"
            inset={0}
            borderRadius={borderRadius}
            overflow="hidden"
          >
            {slides.map((slide, idx) => (
              <Box
                key={slide.id}
                css={getSlideStyle(idx, active, total, transition, transitionDuration)}
                cursor={slide.onClick ? "pointer" : "default"}
                onClick={() => slide.onClick?.(slide)}
              >
                <Image
                  src={getImage(slide) || "/file.svg"}
                 alt={slide.alt ||""}
                  draggable={false}
                  w="100%"
                  h="100%"
                  objectFit={objectFit}
                  display="block"
                  pointerEvents="none"
                  userSelect="none"
                />
                {overlayEnabled && (
                  <Box
                    position="absolute"
                    inset={0}
                    bg={overlayColor}
                    borderRadius={borderRadius}
                    pointerEvents="none"
                  />
                )}
              </Box>
            ))}

            {/* Arrows */}
            {showArrows && total > 1 && (
              <>
                {(loop || active > 0) && (
                  <ArrowBtn dir="prev" style={arrowStyle} onClick={prev} />
                )}
                {(loop || active < total - 1) && (
                  <ArrowBtn dir="next" style={arrowStyle} onClick={next} />
                )}
              </>
            )}

            {/* Dots */}
            {showDots && total > 1 && (
              <Dots count={total} active={active} position={dotsPosition} onChange={goTo} />
            )}
          </Box>
        </Box>
      </Box>
    </>
  );
}

// ─── CategoryBanner.tsx ───────────────────────────────────────────────────────
"use client";

import { Box, Heading, Text, IconButton, HStack, Flex } from "@chakra-ui/react";
import Image from "next/image";
import { useEffect, useRef, useState, useCallback } from "react";


const ChevronLeftIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);
const ChevronRightIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
    <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

export interface Category {
  id: string | number;
  title: string;
  image: string;
  onClick?: () => void;
}

export interface CategoryBannerProps {
  categories: Category[];
  header?: string;
  headerTitle?: string;
  showHeader?: boolean;
  headerAlign?: "left" | "center" | "right";
  textColor?: string;
  headerFontSize?: number;
  backgroundGradient?: { colors: string[]; angle?: number };
  gap?: number;
  borderRadius?: string;
  autoScroll?: boolean;
  draggable?: boolean;
  showButtons?: boolean;
  buttonPosition?: "top-right" | "bottom-center" | "left-right";
  cardHeight?: number;
  infiniteLoop?: boolean;
  paddingX?: number;
  paddingY?: number;
}

export default function CategoryBanner({
  categories = [],
  header = "",
  headerTitle,
  showHeader = true,
  headerAlign = "center",
  textColor = "#2d3748",
  headerFontSize = 30,
  backgroundGradient,
  gap = 16,
  borderRadius = "12px",
  autoScroll = false,
  draggable = true,
  showButtons = false,
  buttonPosition = "left-right",
  cardHeight = 300,
  infiniteLoop = true,
  paddingX = 10,
  paddingY = 10,
}: CategoryBannerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const pausedRef = useRef(false);
  const isDraggingRef = useRef(false);
  const dragStartX = useRef(0);
  const dragScrollLeft = useRef(0);
  const [isDragging, setIsDragging] = useState(false);
  const SPEED = 0.8;
  const title = header ?? headerTitle ?? "";
  // Card width equals height for 1:1 ratio
  const cardWidth = cardHeight;
  const STEP = cardWidth + gap;
  const categoryFontSize = Math.round(headerFontSize * 0.8);

  // Prepare items based on infinite loop setting
  const displayItems = infiniteLoop ? [...categories, ...categories, ...categories] : categories;
  const loopOrigin = infiniteLoop ? categories.length * STEP : 0;

  // Init scroll position
  useEffect(() => {
    const el = containerRef.current;
    if (!el || !categories.length) return;
    if (infiniteLoop) {
      el.scrollLeft = loopOrigin;
    } else {
      el.scrollLeft = 0;
    }
  }, [categories.length, loopOrigin, infiniteLoop]);

  // Seamless loop correction on manual scroll (only when infinite loop is on)
  const handleScroll = useCallback(() => {
    if (!infiniteLoop) return;
    const el = containerRef.current;
    if (!el || !categories.length) return;
    const totalWidth = categories.length * STEP;
    if (el.scrollLeft >= totalWidth * 2) {
      el.scrollLeft -= totalWidth;
    } else if (el.scrollLeft < totalWidth) {
      el.scrollLeft += totalWidth;
    }
  }, [categories.length, STEP, infiniteLoop]);

  // RAF autoscroll
  const stopRaf = () => {
    if (rafRef.current !== null) { cancelAnimationFrame(rafRef.current); rafRef.current = null; }
  };

  const startRaf = useCallback(() => {
    if (!autoScroll || !infiniteLoop) return;
    stopRaf();
    const tick = () => {
      const el = containerRef.current;
      if (el && !pausedRef.current && !isDraggingRef.current) {
        el.scrollLeft += SPEED;
        const totalWidth = categories.length * STEP;
        if (el.scrollLeft >= totalWidth * 2) el.scrollLeft -= totalWidth;
        if (el.scrollLeft < totalWidth) el.scrollLeft += totalWidth;
      }
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [autoScroll, infiniteLoop, categories.length, STEP]);

  useEffect(() => {
    if (!autoScroll || !infiniteLoop) { stopRaf(); return; }
    startRaf();
    return stopRaf;
  }, [autoScroll, startRaf, infiniteLoop]);

  // Drag
  const onMouseDown = (e: React.MouseEvent) => {
    if (!draggable || !containerRef.current) return;
    isDraggingRef.current = true;
    setIsDragging(true);
    dragStartX.current = e.pageX - containerRef.current.offsetLeft;
    dragScrollLeft.current = containerRef.current.scrollLeft;
    e.preventDefault();
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !containerRef.current) return;
    const x = e.pageX - containerRef.current.offsetLeft;
    containerRef.current.scrollLeft = dragScrollLeft.current - (x - dragStartX.current) * 1.5;
    handleScroll();
  };
  const endDrag = () => {
    if (isDraggingRef.current) { isDraggingRef.current = false; setIsDragging(false); }
  };
  const onMouseEnter = () => { if (autoScroll && infiniteLoop) pausedRef.current = true; };
  const onMouseLeave = () => {
    endDrag();
    if (autoScroll && infiniteLoop) pausedRef.current = false;
  };

  // Touch drag
  const touchStartX = useRef(0);
  const touchScrollLeft = useRef(0);
  const onTouchStart = (e: React.TouchEvent) => {
    if (!containerRef.current) return;
    touchStartX.current = e.touches[0].pageX;
    touchScrollLeft.current = containerRef.current.scrollLeft;
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!containerRef.current) return;
    const diff = touchStartX.current - e.touches[0].pageX;
    containerRef.current.scrollLeft = touchScrollLeft.current + diff;
    handleScroll();
  };

  // Button scroll — snaps to nearest card - FIXED VERSION
  const scrollByStep = useCallback((dir: "left" | "right") => {
    const el = containerRef.current;
    if (!el || !categories.length) return;
    
    // Pause auto-scroll temporarily while manually scrolling
    if (autoScroll && infiniteLoop) {
      pausedRef.current = true;
      setTimeout(() => {
        if (autoScroll && infiniteLoop && !isDraggingRef.current) {
          pausedRef.current = false;
        }
      }, 500);
    }
    
    const totalWidth = categories.length * STEP;
    let target;
    
    if (dir === "right") {
      target = Math.ceil(el.scrollLeft / STEP) * STEP + STEP;
    } else {
      target = Math.floor(el.scrollLeft / STEP) * STEP - STEP;
    }
    
    // Handle infinite loop boundaries
    if (infiniteLoop) {
      if (target >= totalWidth * 2) {
        target = totalWidth;
      } else if (target < totalWidth) {
        target = totalWidth;
      }
    }
    
    // Ensure target is within bounds
    target = Math.max(0, Math.min(target, el.scrollWidth - el.clientWidth));
    
    el.scrollTo({ left: target, behavior: "smooth" });
    
    // Apply seamless correction after animation completes
    const handleScrollEnd = () => {
      handleScroll();
      el.removeEventListener("scrollend", handleScrollEnd);
    };
    
    if ("scrollend" in window && el) {
      el.addEventListener("scrollend", handleScrollEnd, { once: true });
    } else {
      // Fallback for browsers without scrollend event
      setTimeout(() => {
        handleScroll();
      }, 400);
    }
  }, [categories.length, STEP, infiniteLoop, autoScroll]);

  const gradientStyle = backgroundGradient
    ? `linear-gradient(${backgroundGradient.angle ?? 90}deg, ${backgroundGradient.colors.join(", ")})`
    : undefined;

  const btnProps = {
    size: "sm" as const,
    color: "white",
    bg: "rgba(0,0,0,0.45)",
    backdropFilter: "blur(6px)",
    border: "1px solid rgba(255,255,255,0.25)",
    borderRadius: buttonPosition === "left-right" ? "full" : "8px",
    minW: "38px", 
    h: "38px",

    transition: "all 0.15s",
  };

  return (
    <Box 
      width="100%" 
      style={{ background: gradientStyle }} 
      py="3px" 
      position="relative" 
      overflow="hidden"
    >
      <Box 
        px={`${paddingX}px`}
        py={`${paddingY}px`}
      >
        {/* Header row */}
        {showHeader && (title || (showButtons && buttonPosition === "top-right")) && (
          <Flex align="center" justify="space-between" mb={4} gap={4}>
            {showHeader && title && (
              <Heading as="h2" 
                fontSize={{ base: `${headerFontSize - 8}px`, lg: `${headerFontSize}px` }}
            
                fontWeight="800" color={textColor} textAlign={headerAlign} flex={1}>
                {title}
              </Heading>
            )}
            {showButtons && buttonPosition === "top-right" && (
              <HStack gap={2}>
                <IconButton aria-label="prev" onClick={() => scrollByStep("left")}  {...btnProps} > <ChevronLeftIcon />  </IconButton>
                <IconButton aria-label="next" onClick={() => scrollByStep("right")} {...btnProps} > <ChevronRightIcon /> </IconButton>
              </HStack>
            )}
          </Flex>
        )}

        <Box position="relative" width="100%">
          <Box
            ref={containerRef}
            onMouseDown={onMouseDown}
            onMouseMove={onMouseMove}
            onMouseUp={endDrag}
            onMouseLeave={onMouseLeave}
            onMouseEnter={onMouseEnter}
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onScroll={handleScroll}
            overflowX="scroll"
            display="flex"
            gap={`${gap}px`}
            cursor={isDragging ? "grabbing" : draggable ? "grab" : "default"}
            userSelect="none"
            css={{
              scrollbarWidth: "none",
              "&::-webkit-scrollbar": { display: "none" },
              msOverflowStyle: "none",
            }}
          >
            {displayItems.map((cat, idx) => (
              <Box key={`${cat.id}-${idx}`} flexShrink={0} width={`${cardWidth}px`}
                display="flex" flexDirection="column" alignItems="center"
                cursor={cat.onClick ? "pointer" : "default"}
                onClick={() => cat.onClick?.()}
              >
                <Box 
                  borderRadius={borderRadius} 
                  overflow="hidden" 
                  width="100%"
                  height={`${cardHeight}px`} 
                  bg="gray.100" 
                  position="relative"
                  transition="transform 0.3s" 
                  // _hover={{ transform: cat.onClick ? "translateY(-3px)" : undefined }}
                >
                  {cat.image ? (
                    <Box>
                      <Image 
                          src={cat.image}
                          alt={cat.title}
                          fill
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            pointerEvents: "none",
                            userSelect: "none",
                            display: "block"
                          }}
                          loading="lazy"
                      />
                    </Box>
                  ) : (
                    <Flex width="100%" height="100%" align="center" justify="center"
                      style={{ fontSize: `${categoryFontSize}px` }} color={textColor} fontWeight="500" px={4} textAlign="center">
                      {cat.title}
                    </Flex>
                  )}
                </Box>
                <Text mt={3} textAlign="center" fontWeight="700"
                  style={{ fontSize: `${categoryFontSize}px` }} color={textColor} lineClamp={2} lineHeight="1.3">
                  {cat.title}
                </Text>
              </Box>
            ))}
          </Box>

          {/* Left/Right overlay buttons */}
          {showButtons && buttonPosition === "left-right" && (
            <>
              <Box position="absolute" left={2} top="50%" transform="translateY(-50%)" zIndex={10}>
                <IconButton aria-label="prev" onClick={() => scrollByStep("left")} {...btnProps} ><ChevronLeftIcon /> </IconButton>
              </Box>
              <Box position="absolute" right={2} top="50%" transform="translateY(-50%)" zIndex={10}>
                <IconButton aria-label="next" onClick={() => scrollByStep("right")}  {...btnProps} > <ChevronRightIcon /> </IconButton>
              </Box>
            </>
          )}
          {/* Bottom center buttons */}
          {showButtons && buttonPosition === "bottom-center" && (
            <Box position="absolute" bottom={2} left="50%" transform="translateX(-50%)" zIndex={10}>
              <HStack gap={2}>
                <IconButton aria-label="prev" onClick={() => scrollByStep("left")} {...btnProps} ><ChevronLeftIcon /></IconButton>
                <IconButton aria-label="next" onClick={() => scrollByStep("right")}  {...btnProps} ><ChevronRightIcon /> </IconButton>
              </HStack>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}
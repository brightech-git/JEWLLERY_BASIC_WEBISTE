// ─── GridBanner.tsx ───────────────────────────────────────────────────────────
"use client";

import { Box, Heading, Flex ,Select} from "@chakra-ui/react";
import { useState } from "react";
import { LAYOUTS, GridLayoutType } from "./GridLayout";
import Image from "next/image";
import { useBreakpointValue } from "@chakra-ui/react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface GridBannerItem {
  id: string | number;
  image: string;
  onClick?: (item: GridBannerItem) => void;
}

export interface GridBannerProps {
  items: GridBannerItem[];
  isMobile?: boolean;
  desktopLayout?: GridLayoutType;
  mobileLayout?: GridLayoutType;
  header?: string;
  /** @deprecated use header */
  headerTitle?: string;
  showHeader?: boolean;
  headerAlign?: "left" | "center" | "right";
  headerFontSize?: number;
  headerTextColor?: string;
  isAspectRatio:boolean;
  height?: number;
  gap?: number;
  borderRadius?: string;
  gradientEnabled?: boolean;
  gradientColor1?: string;
  gradientColor2?: string;
  gradientAngle?: number;
  paddingX?: number;
  paddingY?: number;
}

// ─── ImageCell ────────────────────────────────────────────────────────────────

interface ImageCellProps {
  item: GridBannerItem;
  area: string;
  borderRadius: string;
}

function ImageCell({ item, area, borderRadius }: ImageCellProps) {
  const [hovered, setHovered] = useState(false);

  return (
    <Box
      style={{ gridArea: area }}
      borderRadius={borderRadius}
      overflow="hidden"
      position="relative"
      cursor={item.onClick ? "pointer" : "default"}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => item.onClick?.(item)}
    >
      <Box>
      <Image 
          src={item.image}
          alt=""
          draggable={false}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            display: "block",
            transform: hovered && item.onClick ? "scale(1.06)" : "scale(1)",
            transition: "transform 0.45s cubic-bezier(0.25,0.46,0.45,0.94)",
            pointerEvents: "none",
            userSelect: "none",
          }}
          fill
          loading="lazy"
      />
      </Box>
      {item.onClick && (
        <Box
          position="absolute"
          inset={0}
          bg="blackAlpha.200"
          style={{
            opacity: hovered ? 1 : 0,
            transition: "opacity 0.25s ease",
            borderRadius,
            pointerEvents: "none",
          }}
        />
      )}
    </Box>
  );
}

// ─── GridBanner ───────────────────────────────────────────────────────────────

export default function GridBanner({
  items = [],
  isMobile,
  desktopLayout = "1:1:2",
  mobileLayout = "1:1",
  header = "Grid Banner",
  headerTitle,
  showHeader = true,
  headerAlign = "center",
  headerFontSize = 32,
  headerTextColor = "#2d3748",
  isAspectRatio=false,
  height = 480,
  gap = 8,
  borderRadius = "12px",
  gradientEnabled = false,
  gradientColor1 = "#667eea",
  gradientColor2 = "#764ba2",
  gradientAngle = 135,
  paddingX = 10,
  paddingY = 10,
}: GridBannerProps) {

  // const isMobile = useBreakpointValue({ base: true, md: false })

  const def = LAYOUTS[isMobile ? mobileLayout :  desktopLayout];

  console.log(def,'def')

  // Pad/slice to exact slot count
  const paddedItems: GridBannerItem[] = Array.from({ length: def.slots }, (_, i) =>
    items[i] ?? {
      id: `placeholder-${i}`,
      image: `https://images.unsplash.com/photo-${1500000000000 + i * 98765}?w=600&h=600&fit=crop&auto=format`,
    }
  );

  const backgroundStyle = gradientEnabled
    ? { background: `linear-gradient(${gradientAngle}deg, ${gradientColor1}, ${gradientColor2})` }
    : {};

  const heightVal= isAspectRatio?{}:height
  const title = header ?? headerTitle ?? "";

  return (
    <Box width="100%" style={backgroundStyle}>
      <Box px={`${paddingX}px`} py={`${paddingY}px`}>
        {/* Header */}
        {showHeader && title && (
          <Flex mb={4} justify={headerAlign === "center" ? "center" : headerAlign === "right" ? "flex-end" : "flex-start"}>
            <Heading 
              as="h2" 
              style={{ fontSize: `${headerFontSize}px` }}
              fontWeight="800" 
              color={headerTextColor}
              textAlign={headerAlign}
            >
              {title}
            </Heading>
          </Flex>
        )}
        
        {/* Grid */}
        <Box
          width={`100%`}
          height={`${heightVal}px`}
          aspectRatio={100/height}
          display="grid"
          style={{
            gridTemplateColumns: def.columns,
            gridTemplateRows: def.rows,
            gridTemplateAreas: def.areas,
            gap: `${gap}px`,
          }}
        >
          {paddedItems.map((item, idx) => (
            <ImageCell
              key={`${item.id}-${idx}`}
              item={item}
              area={def.cellAreas[idx]}
              borderRadius={borderRadius}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
"use client";
import { useCallback } from "react";
import { useRouter } from "next/navigation";
import { Box ,useBreakpointValue} from "@chakra-ui/react";

import SliderBanner from "@/frontend/both/component/Banner/SliderBanner/SliderBanner";
import GridBanner from "@/frontend/both/component/Banner/GridBanner/GridBanner";
import CategoryBanner from "@/frontend/both/component/Banner/CategoryBanner/CategoryBanner";

import { resolveImage } from "@/frontend/user/utils/image/ResolveImage";
import { resolveNavPath } from "@/frontend/user/utils/image/ResolvePath";
import { useActiveBanners } from "../hook/useHome";
import { BANNER_AUTOPLAY_INTERVAL } from "../constant/Home";
import {
  AdminSliderSettings,
  AdminCategorySettings,
  AdminGridSettings,
} from "../type/Home";
import HomeSkeleton from "./HomeSkeleton";
import HomeError from "./HomeError";
import RecentlyViewedCarousel from "@/frontend/user/pages/recentlyViewed/content/RecentlyViewedCarousel";

export default function Home() {
  const router = useRouter();
  const { banners, isLoading, isError } = useActiveBanners();

  const isMobileView = useBreakpointValue({ base: "mobile", lg: "desktop" });

  const navigate = useCallback(
    (value?: string) => {
      const path = resolveNavPath(value);
      if (path) router.push(path);
    },
    [router]
  );

  if (isLoading) return <HomeSkeleton />;
  if (isError) return <HomeError />;
  if (banners.length === 0) return null;

  return (
    <>
    <Box
      as="section"
      css={{
        width: "100%",
        bgcolor: "#fff",
        display: "flex",
        flexDirection: "column",
        gap: { xs: 0, md: 0 },
      }}
    >
      {banners.map((banner, index) => {
        const type = banner.bannerType?.toLowerCase();
        const images = (banner.images ?? [])
          .slice()
          .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));

        const isHero = type === "slider" && index === 0;
        const sectionSx = {
          width: "100%",
          ...(isHero ? { mb: 0 } : { mx: "auto" }),
        };

        if (type === "slider") {
          const s = banner.settings as AdminSliderSettings;
          return (
            <Box key={banner.id} css={sectionSx}>
              <SliderBanner
                slides={images.map((img) => ({
                  id: img.id,
                  desktopImage: resolveImage(img.desktopImage) ?? "",
                  mobileImage: img.mobileImage
                    ? (resolveImage(img.mobileImage) ?? undefined)
                    : undefined,
                  alt: img.label,
                  href: resolveNavPath(img.value),
                  onClick: img.value ? () => navigate(img.value) : undefined,
                }))}
                desktopRatio={s.desktopRatio}
                tabletRatio={s.tabletRatio}
                mobileRatio={s.mobileRatio}
                transition={s.transition}
                transitionDuration={s.transitionDuration}
                autoPlay={s.autoPlay}
                autoPlayInterval={BANNER_AUTOPLAY_INTERVAL}
                pauseOnHover
                loop={s.loop}
                showDots
                dotsPosition={s.dotsPosition}
                showArrows={s.showArrows}
                arrowStyle={s.arrowStyle}
                borderRadius={isHero ? "0" : s.borderRadius}
                objectFit="cover"
                overlayEnabled={false}
              />
            </Box>
          );
        }

        if (type === "category") {
          const c = banner.settings as AdminCategorySettings;

          const cartHeight = isMobileView === "desktop" ? c.desktopHeight  : isMobileView === "mobile" ? c.mobileHeight :c.tabletHeight;
          return (
            <Box key={banner.id} css={sectionSx}>
              <CategoryBanner
                categories={images.map((img) => ({
                  id: img.id,
                  title: img.label || "",
                  image: resolveImage(img.desktopImage) ?? "",
                  onClick: img.value ? () => navigate(img.value) : undefined,
                }))}
                header={c.header}
                showHeader={c.showHeader}
                headerAlign={c.headerAlign}
                headerFontSize={c.headerFontSize}
                textColor={c.textColor}
                backgroundGradient={
                  c.gradientEnabled
                    ? {
                        colors: [c.gradientColor1, c.gradientColor2],
                        angle: c.gradientAngle,
                      }
                    : undefined
                }
                gap={c.gap}
                borderRadius={c.borderRadius}
                autoScroll={c.autoScroll}
                draggable={c.draggable}
                showButtons={c.buttonPosition !== "none" && !c.autoScroll}
                buttonPosition={
                  (c.buttonPosition !== "none"
                    ? c.buttonPosition
                    : undefined) as
                    | "top-right"
                    | "bottom-center"
                    | "left-right"
                    | undefined
                }
                cardHeight={cartHeight}
                infiniteLoop={c.infiniteLoop}
                paddingX={c.paddingX}
                paddingY={c.paddingY}
              />
            </Box>
          );
        }

        if (type === "grid") {
          const g = banner.settings as AdminGridSettings;

          const layout = isMobileView === "mobile" ? g.mobileLayout : g.desktopLayout ;
          const height = isMobileView === "desktop" ? g.desktopHeight  : isMobileView === "mobile" ? g.mobileHeight :g.tabletHeight;
          return (
            <Box key={banner.id} css={sectionSx}>
              <GridBanner
                items={images.map((img) => ({
                  id: img.id,
                  image: resolveImage(img.desktopImage) ?? "",
                  onClick: img.value ? () => navigate(img.value) : undefined,
                }))}
                layout={layout}
                header={g.header}
                showHeader={g.showHeader}
                headerAlign={g.headerAlign}
                headerFontSize={g.headerFontSize}
                headerTextColor={g.headerTextColor}
                height={height}
                isAspectRatio={g.isAspectRatio}
                gap={g.gap}
                borderRadius={g.borderRadius}
                gradientEnabled={g.gradientEnabled}
                gradientColor1={g.gradientColor1}
                gradientColor2={g.gradientColor2}
                gradientAngle={g.gradientAngle}
                paddingX={g.paddingX}
                paddingY={g.paddingY}
                zoom={g.zoom ?? false}
              />
            </Box>
          );
        }

        return null;
      })}
    </Box>
    <RecentlyViewedCarousel />
    </>
  );
}

import { AspectRatioKey, ArrowStyle, TransitionType, NavPosition } from "@/frontend/both/component/Banner/SliderBanner/SliderBanner";
import { GridLayoutType } from "@/frontend/both/component/Banner/GridBanner/GridLayout";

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

export interface AdminGridSettings {
  layout: GridLayoutType;
  mobileLayout?:GridLayoutType; 
  desktopLayout?: GridLayoutType;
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
  zoom:boolean
}

export interface AdminSliderSettings {
  header: string;
  showHeader: boolean;
  desktopRatio: AspectRatioKey;
  tabletRatio: AspectRatioKey;
  mobileRatio: AspectRatioKey;
  transition: TransitionType;
  transitionDuration: number;
  autoPlay: boolean;
  loop: boolean;
  dotsPosition: NavPosition;
  showArrows: boolean;
  arrowStyle: ArrowStyle;
  borderRadius: string;
}

export interface BannerImage {
  id: number;
  desktopImage: string;
  mobileImage?: string;
  label?: string;
  value?: string;
  displayOrder?: number;
  mobileEnabled?: boolean;
}

export interface StoreBanner {
  id: number;
  bannerType: string;
  displayOrder: number;
  settings: AdminGridSettings | AdminCategorySettings | AdminSliderSettings;
  images: BannerImage[];
}

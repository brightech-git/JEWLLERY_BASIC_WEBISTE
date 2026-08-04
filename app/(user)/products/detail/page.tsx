import type { Metadata } from "next";
import ProductDetailPage from "@/frontend/user/pages/productDetail/content/ProductDetail";

export const metadata: Metadata = {
  title: "JAIGURU | Product Details",
  description: "View detailed information, specifications, and pricing for this JAIGURU JEWELLERS product.",
};

export default function ProductDetail() {
  return <ProductDetailPage />;
}

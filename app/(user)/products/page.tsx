import type { Metadata } from "next";
import { Suspense } from "react";
import ProductsPage from "@/frontend/user/pages/products/content/Products";

export const metadata: Metadata = {
  title: "JAIGURU | Shop Jewellery",
  description: "Browse our full collection of handcrafted gems and jewellery. Find rings, necklaces, earrings, bracelets, and more.",
};

export default function Products() {
  return (
    <Suspense fallback={null}>
      <ProductsPage />
    </Suspense>
  );
}

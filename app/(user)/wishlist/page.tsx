import type { Metadata } from "next";
import WishlistPage from "@/frontend/user/pages/wishlist/content/Wishlist";

export const metadata: Metadata = {
  title: "JAIGURU | My Wishlist",
  description: "View and manage your saved items on JAIGURU JEWELLERS.",
};

export default function Wishlist() {
  return <WishlistPage />;
}

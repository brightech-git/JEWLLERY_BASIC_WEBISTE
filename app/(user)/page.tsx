import type { Metadata } from "next";
import Home from "@/frontend/user/home/content/Home";

export const metadata: Metadata = {
  title: "JAIGURU |Home",
  description: "Welcome to JAIGURU JEWELLERS. Explore our stunning collection of rings, necklaces, earrings, and more.",
};

export default function HomePage() {
  return <Home />;
}

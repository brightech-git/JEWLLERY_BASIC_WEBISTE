"use client";
import NavigationMaster from "@/frontend/admin/screens/header/content/HeaderMaster";
import { FooterNavService } from "@/frontend/admin/screens/footer/service/FooterNavService";

export default function FooterPage() {
  return (
    <NavigationMaster
      title="Footer Management"
      description="Build and manage footer navigation links"
      queryKey={["footer-nav"]}
      service={FooterNavService}
    />
  );
}

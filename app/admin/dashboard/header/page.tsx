"use client";
import NavigationMaster from "@/frontend/admin/screens/header/content/HeaderMaster";
import { HeaderService } from "@/frontend/admin/screens/header/service/HeaderService";

export default function HeaderPage() {
  return (
    <NavigationMaster
      title="Header Management"
      description="Build and manage navigation header menus"
      queryKey={["header"]}
      service={HeaderService}
    />
  );
}

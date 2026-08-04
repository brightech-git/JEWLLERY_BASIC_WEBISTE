"use client";

import { redirect } from "next/navigation";

export default function TestBannerRedirect() {
  redirect("/AdminPanel/Pages/banners/create");
}

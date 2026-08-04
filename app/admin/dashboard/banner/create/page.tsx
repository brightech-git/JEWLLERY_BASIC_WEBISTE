"use client";

import BannerWizardPage from "@/frontend/admin/screens/banners/content/BannerWizard";
import { useSearchParams } from "next/navigation";

export default function CreateBannerPage() {
    const searchParams = useSearchParams();

    const bannerId = searchParams.get("id");
    const initialStep = (Number(searchParams.get("step")) || 1) as 1 | 2 | 3;

    console.log(bannerId, "paramchecking");

    return (
        <BannerWizardPage
            bannerId={bannerId ? Number(bannerId) : undefined}
            initialStep={initialStep}
        />
    );
}
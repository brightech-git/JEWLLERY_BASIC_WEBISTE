"use client";
import { Suspense } from "react";
import ItemMediaUpload from "@/frontend/admin/screens/media/content/ItemMediaUpload";

export default function ItemMediaPage() {
    return (
        <Suspense fallback={null}>
            <ItemMediaUpload />
        </Suspense>
    );
}

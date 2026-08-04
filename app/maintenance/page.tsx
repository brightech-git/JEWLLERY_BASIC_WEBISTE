import MaintenancePage from "@/frontend/user/pages/maintenance/content/Maintenance";

export const metadata = {
    title: "Under Maintenance",
    description:
        "JAIGURU JEWELLERS is currently undergoing scheduled maintenance. We'll be back shortly.",
    robots: { index: false, follow: false },
};

export default function Maintenance() {
    return <MaintenancePage />;
}

import { MaintenanceContent } from "../type/Maintenance";

// Bypass password for QA/dev to view the site while maintenance mode is on.
export const MAINTENANCE_BYPASS_PASSWORD = process.env.NEXT_PUBLIC_PASSWORD || "admin@123";
export const MAINTENANCE_BYPASS_STORAGE_KEY = "vra_maintenance_bypass";

export const MAINTENANCE_CONTENT: MaintenanceContent = {
    title: "We'll Be Right Back",
    tagline: "Scheduled Maintenance",
    message:
        "Our team is polishing things behind the scenes to bring you a better shopping experience. We're working hard to get everything back up and running as quickly as possible.",
    contactEmail: "support@JAIGURUgems.com",
    contactPhone: "+91 98765 43210",
    highlights: [
        { id: "performance", label: "Improving site performance" },
        { id: "security", label: "Strengthening account security" },
        { id: "catalogue", label: "Refreshing our jewellery catalogue" },
    ],
};

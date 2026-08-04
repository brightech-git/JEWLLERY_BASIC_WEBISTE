import { PolicySection, PolicyTocItem } from "../type/Policy";

export const SHIPPING_LAST_UPDATED = "June 2026";

export const SHIPPING_TOC: PolicyTocItem[] = [
    { id: "shipping", label: "Shipping Policy" },
    { id: "return", label: "Return, Exchange & Refund" },
    { id: "damaged", label: "Damaged or Incorrect Items" },
    { id: "contact", label: "Contact Us" },
];

export const SHIPPING_SECTIONS: PolicySection[] = [
    {
        id: "shipping",
        heading: "Shipping Policy",
        paragraphs: ["Thank you for shopping with us."],
        bullets: [
            "All orders are processed within 3-5 business days after payment confirmation.",
            "Orders are shipped through trusted courier partners.",
            "Delivery times may vary depending on the destination and courier service availability.",
            "Once your order has been shipped, you will receive a tracking number (if applicable) to monitor your shipment.",
            "We are not responsible for delays caused by courier services, weather conditions, customs procedures, or other circumstances beyond our control.",
            "Please ensure that the shipping address provided at checkout is accurate. We are not responsible for orders delivered to incorrect addresses provided by the customer.",
        ],
    },
    {
        id: "return",
        heading: "Return, Exchange & Refund Policy",
        paragraphs: [
            "Due to the nature of our jewelry products and hygiene considerations, all sales are final.",
        ],
        bullets: [
            "No returns will be accepted.",
            "No refunds will be issued.",
            "No exchanges will be provided.",
            "We do not offer cancellations once an order has been processed or shipped.",
        ],
    },
    {
        id: "damaged",
        heading: "Damaged or Incorrect Items",
        paragraphs: [
            "If you receive a damaged, defective, or incorrect item, please contact us within 48 hours of delivery with:",
        ],
        bullets: [
            "Your order number",
            "Clear photographs of the item and packaging",
        ],
        afterNote: "After review, we will determine an appropriate resolution at our sole discretion.",
    },
    {
        id: "contact",
        heading: "Contact Us",
        paragraphs: ["If you have any questions regarding your order, please contact us at:"],
        bullets: [
            "Email: JAIGURUgems@gmail.com",
            "Phone: 94873 71818",
            "Business Name: JAIGURU Jewellers",
        ],
        afterNote: "By placing an order, you acknowledge and agree to this Shipping & Return Policy.",
    },
];

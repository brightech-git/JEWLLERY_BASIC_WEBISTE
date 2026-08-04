import { PolicySection, PolicyTocItem } from "../type/Policy";

export const TC_LAST_UPDATED = "24 June 2026";

export const TC_TOC: PolicyTocItem[] = [
    { id: "welcome", label: "Welcome" },
    { id: "acceptance", label: "1. Acceptance of Terms" },
    { id: "products", label: "2. Products" },
    { id: "pricing", label: "3. Pricing & Payments" },
    { id: "order-confirmation", label: "4. Order Confirmation" },
    { id: "shipping", label: "5. Shipping & Delivery" },
    { id: "no-returns", label: "6. No Returns or Refunds" },
    { id: "damaged", label: "7. Damaged or Incorrect Items" },
    { id: "ip", label: "8. Intellectual Property" },
    { id: "liability", label: "9. Limitation of Liability" },
    { id: "responsibilities", label: "10. User Responsibilities" },
    { id: "privacy", label: "11. Privacy" },
    { id: "governing-law", label: "12. Governing Law" },
    { id: "changes", label: "13. Changes to Terms" },
    { id: "contact", label: "14. Contact Information" },
];

export const TC_SECTIONS: PolicySection[] = [
    {
        id: "welcome",
        heading: "Welcome",
        paragraphs: [
            "Welcome to JAIGURU Jewellers. By accessing our website and purchasing our products, you agree to be bound by these Terms and Conditions. Please read them carefully before using our website or placing an order.",
        ],
    },
    {
        id: "acceptance",
        heading: "1. Acceptance of Terms",
        paragraphs: [
            "By accessing, browsing, or using our website, you agree to comply with and be bound by these Terms and Conditions, our Privacy Policy, Shipping Policy, and any other policies posted on our website.",
            "If you do not agree with these Terms and Conditions, please do not use our website.",
        ],
    },
    {
        id: "products",
        heading: "2. Products",
        bullets: [
            "We specialize in the sale of jewelry and related accessories.",
            "All product descriptions, images, and prices are subject to change without prior notice.",
            "We make every effort to display product colors and details accurately; however, actual colors may vary depending on your device settings.",
            "Minor variations in color, size, texture, or finish may occur due to photography, screen settings, or the handmade nature of certain products.",
        ],
    },
    {
        id: "pricing",
        heading: "3. Pricing and Payments",
        bullets: [
            "All prices are listed in Rupees and are subject to change without notice.",
            "Full payment must be received before an order is processed and shipped.",
            "We reserve the right to refuse or cancel any order for any reason, including pricing errors, suspected fraud, or product unavailability.",
        ],
    },
    {
        id: "order-confirmation",
        heading: "4. Order Confirmation",
        bullets: [
            "Once an order is placed, you will receive an order confirmation via email or other available communication methods.",
            "Acceptance of your order occurs only after payment has been successfully processed.",
        ],
    },
    {
        id: "shipping",
        heading: "5. Shipping and Delivery",
        bullets: [
            "Orders are processed and shipped according to our Shipping Policy.",
            "Delivery times are estimates and are not guaranteed.",
            "We are not responsible for delays caused by shipping carriers, weather conditions, customs clearance, or other factors beyond our control.",
        ],
    },
    {
        id: "no-returns",
        heading: "6. No Returns, Refunds, or Exchanges",
        paragraphs: ["All sales are final."],
        bullets: [
            "No returns will be accepted.",
            "No refunds will be issued.",
            "No exchanges will be provided.",
        ],
        afterNote: "Customers are encouraged to review product details carefully before placing an order.",
    },
    {
        id: "damaged",
        heading: "7. Damaged or Incorrect Products",
        paragraphs: [
            "If you receive a damaged, defective, or incorrect item, you must notify us within 48 hours of delivery by providing:",
        ],
        bullets: [
            "Order number",
            "Clear photographs of the item and packaging",
        ],
        afterNote: "Failure to notify us within the specified timeframe may result in the claim being declined.",
    },
    {
        id: "ip",
        heading: "8. Intellectual Property",
        paragraphs: ["All content on this website, including but not limited to:"],
        bullets: [
            "Logos",
            "Product images",
            "Product descriptions",
            "Graphics",
            "Text",
            "Website design",
        ],
        afterNote: "is the property of JAIGURU Jewellers and may not be copied, reproduced, distributed, or used without prior written permission.",
    },
    {
        id: "liability",
        heading: "9. Limitation of Liability",
        paragraphs: [
            "To the fullest extent permitted by law, JAIGURU Jewellers shall not be liable for any indirect, incidental, special, or consequential damages arising from the use of our website, products, or services.",
            "Our maximum liability shall not exceed the amount paid by the customer for the relevant order.",
        ],
    },
    {
        id: "responsibilities",
        heading: "10. User Responsibilities",
        paragraphs: ["You agree:"],
        bullets: [
            "To provide accurate and complete information when placing orders.",
            "Not to use the website for unlawful purposes.",
            "Not to interfere with the website's security or operation.",
        ],
    },
    {
        id: "privacy",
        heading: "11. Privacy",
        paragraphs: [
            "Your use of our website is also governed by our Privacy Policy, which explains how we collect, use, and protect your information.",
        ],
    },
    {
        id: "governing-law",
        heading: "12. Governing Law",
        paragraphs: [
            "These Terms and Conditions shall be governed by and construed in accordance with the laws of India, and any disputes shall be subject to the exclusive jurisdiction of the courts located in Tamil Nadu.",
        ],
    },
    {
        id: "changes",
        heading: "13. Changes to Terms",
        paragraphs: [
            "We reserve the right to modify these Terms and Conditions at any time without prior notice. Updated versions will be posted on this page and become effective immediately upon publication.",
        ],
    },
    {
        id: "contact",
        heading: "14. Contact Information",
        paragraphs: ["For questions regarding these Terms and Conditions, please contact:"],
        bullets: [
            "Business Name: JAIGURU Jewellers",
            "Email: JAIGURUgems@gmail.com",
            "Phone: 94873 71818",
            "Address: 251, Cross Cut Road, Coimbatore, Tamil Nadu – 641012",
        ],
        afterNote: "By placing an order on our website, you acknowledge that you have read, understood, and agreed to these Terms and Conditions.",
    },
];

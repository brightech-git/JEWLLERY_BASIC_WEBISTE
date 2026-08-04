import { Cinzel, Playfair_Display, Poppins, Lora, Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";

// ── Logo — elegant serif display face for the brand mark
export const cinzel = Cinzel({
    variable: "--font-cinzel",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

// ── Headings — H1/H2 editorial serif
export const lora = Lora({
    variable: "--font-lora",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

// ── Body / UI — product names (semibold), descriptions (regular),
//    buttons & prices (medium)
export const poppins = Poppins({
    variable: "--font-poppins",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

// ── Login experience — editorial serif headings
export const cormorantGaramond = Cormorant_Garamond({
    variable: "--font-cormorant",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700"],
});

// ── Login experience — body / UI
export const plusJakartaSans = Plus_Jakarta_Sans({
    variable: "--font-jakarta",
    subsets: ["latin"],
    weight: ["400", "500", "600", "700", "800"],
});

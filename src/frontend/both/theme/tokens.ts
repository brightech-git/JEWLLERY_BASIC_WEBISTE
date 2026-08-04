// src/theme/tokens.ts

export const tokens = {
    radii: {
        xs: { value: "2px" },
        sm: { value: "4px" },
        md: { value: "6px" },
        lg: { value: "12px" },
        xl: { value: "16px" },
        full: { value: "999px" },
    },

    spacing: {
        0: { value: "0px" },
        1: { value: "4px" },
        2: { value: "8px" },
        3: { value: "12px" },
        4: { value: "16px" },
        5: { value: "20px" },
        6: { value: "24px" },
        8: { value: "32px" },
        10: { value: "40px" },
        12: { value: "48px" },
        14: { value: "56px" },
        16: { value: "64px" },
        20: { value: "80px" },
        24: { value: "102px" },
        26: { value: "110px" },
        28: { value: "120px" },
    },

    fonts: {
        // Logo — brand mark
        logo: {
            value: "var(--font-cinzel), Georgia, serif",
        },
        // Headings (h1, h2) — editorial serif
        heading: {
            value: "var(--font-lora), Georgia, serif",
        },
        // Display / Accent — same editorial serif as headings, for hero/pull-quotes
        display: {
            value: "var(--font-lora), Georgia, serif",
        },
        // Body — paragraphs, descriptions, inputs
        body: {
            value: "var(--font-poppins), system-ui, sans-serif",
        },
        // Product names — Poppins SemiBold
        productName: {
            value: "var(--font-poppins), system-ui, sans-serif",
        },
        // UI — nav, buttons, prices, labels, badges (Poppins Medium)
        ui: {
            value: "var(--font-poppins), system-ui, sans-serif",
        },
        // kept for backward compat (code blocks etc.)
        mono: {
            value: "var(--font-poppins), system-ui, sans-serif",
        },
    },

    fontSizes: {
        // Static scale
        xs: { value: "12px" },
        sm: { value: "14px" },
        md: { value: "16px" },
        lg: { value: "18px" },
        xl: { value: "20px" },
        "2xl": { value: "24px" },
        "3xl": { value: "30px" },
        "4xl": { value: "36px" },
        "5xl": { value: "48px" },

        // ─── Fluid / responsive scale ────────────────────────────────────────
        // clamp(min, preferred, max)
        // preferred uses vw so font scales smoothly between breakpoints.
        // Formula: preferred ≈ desired-size / viewport-width * 100
        // e.g. fluid-sm: 13px on 360px → 14px on 768px → 14px cap
        "fluid-xs": { value: "clamp(10px, 2.8vw, 12px)" },
        "fluid-sm": { value: "clamp(12px, 3.2vw, 14px)" },
        "fluid-md": { value: "clamp(13px, 3.8vw, 16px)" },
        "fluid-lg": { value: "clamp(15px, 4.2vw, 18px)" },
        "fluid-xl": { value: "clamp(17px, 4.8vw, 20px)" },
        "fluid-2xl": { value: "clamp(20px, 5.5vw, 24px)" },
        "fluid-3xl": { value: "clamp(22px, 6.5vw, 30px)" },
        "fluid-4xl": { value: "clamp(26px, 8vw,   36px)" },
        "fluid-5xl": { value: "clamp(30px, 10vw,  48px)" },
    },

    fontWeights: {
        light: { value: 300 },
        normal: { value: 400 },
        medium: { value: 500 },
        semibold: { value: 600 },
        bold: { value: 700 },
    },

    lineHeights: {
        none: { value: 1 },
        tight: { value: 1.1 },
        snug: { value: 1.25 },
        normal: { value: 1.5 },
        relaxed: { value: 1.75 },
    },

    letterSpacings: {
        tight: { value: "-0.02em" },
        normal: { value: "0em" },
        wide: { value: "0.02em" },
        wider: { value: "0.05em" },
        widest: { value: "0.1em" },
        // For uppercase labels
        label: { value: "0.15em" },
        display: { value: "0.25em" },
    },

    shadows: {
        xs: { value: "0 1px 1px rgba(0,0,0,0.04)" },
        sm: { value: "0 1px 2px rgba(0,0,0,0.06)" },
        md: { value: "0 4px 10px rgba(0,0,0,0.08)" },
        lg: { value: "0 10px 25px rgba(0,0,0,0.12)" },
        xl: { value: "0 20px 40px rgba(0,0,0,0.15)" },
        "2xl": { value: "0 30px 60px rgba(0,0,0,0.2)" },
        inner: { value: "inset 0 2px 4px rgba(0,0,0,0.06)" },
        none: { value: "none" },
        // Branded glow for focus rings / active states
        brand: { value: "0 0 0 3px rgba(212, 175, 55, 0.25)" },
    },

    zIndex: {
        hide: { value: -1 },
        base: { value: 0 },
        dropdown: { value: 1000 },
        sticky: { value: 1100 },
        banner: { value: 1200 },
        overlay: { value: 1300 },
        modal: { value: 1400 },
        popover: { value: 1500 },
        tooltip: { value: 1600 },
    },

    // ─── Breakpoints (reference only — use in CSS/components) ────────────────
    // sm: 480px  md: 768px  lg: 1024px  xl: 1280px
    sizes: {
        "card-sm": { value: "100%" },
        "card-md": { value: "440px" },
        container: { value: "1280px" },
    },
}
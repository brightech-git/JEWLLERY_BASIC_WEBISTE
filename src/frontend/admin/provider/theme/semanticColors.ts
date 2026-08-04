// src/theme/semanticColors.ts

export const semanticColors = {
    colors: {
        // ─── Backgrounds ─────────────────────────────────────────────────────
        bg: {
            page: {
                value: { base: "{colors.white}", _dark: "{colors.black}" },
            },
            surface: {
                value: { base: "#f7f5f1", _dark: "{colors.gray.900}" },
            },
            card: {
                value: { base: "{colors.white}", _dark: "{colors.gray.800}" },
            },
            overlay: {
                value: { base: "rgba(0,0,0,0.5)", _dark: "rgba(0,0,0,0.7)" },
            },
            // Subtle tinted surface for inputs, badges, pills
            subtle: {
                value: { base: "#f7f5f1", _dark: "{colors.gray.900}" },
            },
            // Brand-tinted surface (hover backgrounds, active states)
            brandSubtle: {
                value: { base: "{colors.violet.50}", _dark: "{colors.violet.900}" },
            },
            brand: {
                value: { base: "{colors.violet.500}", _dark: "{colors.violet.400}" },
            },
            darkBrand:{
                value: { base: "{colors.violet.700}", _dark: "{colors.violet.300}" }
            }

        },

        // ─── Brand ───────────────────────────────────────────────────────────
        brand: {
            primary: {
                value: { base: "{colors.violet.600}", _dark: "{colors.violet.400}" },
            },
            hover: {
                value: { base: "{colors.violet.700}", _dark: "{colors.violet.300}" },
            },
            soft: {
                value: { base: "{colors.violet.50}", _dark: "{colors.violet.900}" },
            },
            // Text on a filled brand button
            onPrimary: {
                value: { base: "{colors.white}", _dark: "{colors.white}" },
            },
        },

        // ─── Text ────────────────────────────────────────────────────────────
        text: {
            primary: {
                value: { base: "{colors.black}", _dark: "{colors.white}" },
            },
            secondary: {
                value: { base: "{colors.gray.600}", _dark: "{colors.gray.300}" },
            },
            muted: {
                value: { base: "{colors.gray.500}", _dark: "{colors.gray.400}" },
            },
            inverse: {
                value: { base: "{colors.white}", _dark: "{colors.black}" },
            },
            brand: {
                value: { base: "{colors.violet.800}", _dark: "{colors.violet.300}" },
            },
            secondaryBrand: {
                value: { base: "{colors.violet.600}", _dark: "{colors.violet.300}" },
            },
            // Placeholder text inside inputs
            placeholder: {
                value: { base: "{colors.gray.400}", _dark: "{colors.gray.600}" },
            },
            // Disabled / decorative labels
            disabled: {
                value: { base: "{colors.gray.300}", _dark: "{colors.gray.700}" },
            },
        },

        // ─── Borders ─────────────────────────────────────────────────────────
        border: {
            default: {
                value: { base: "{colors.gray.200}", _dark: "{colors.gray.700}" },
            },
            card: {
                value: { base: "{colors.gray.200}", _dark: "{colors.gray.800}" },
            },
            focus: {
                value: { base: "{colors.violet.500}", _dark: "{colors.violet.400}" },
            },
            // Stronger border for emphasis (decorative corners, dividers on dark)
            emphasis: {
                value: { base: "{colors.gray.300}", _dark: "{colors.gray.600}" },
            },
            // High-contrast border (inverted from page bg)
            strong: {
                value: { base: "{colors.gray.900}", _dark: "{colors.gray.100}" },
            },
        },

        // ─── State ───────────────────────────────────────────────────────────
        state: {
            success: { value: { base: "{colors.success.500}", _dark: "{colors.success.500}" } },
            warning: { value: { base: "{colors.warning.500}", _dark: "{colors.warning.500}" } },
            error: { value: { base: "{colors.error.500}", _dark: "{colors.error.500}" } },
            info: { value: { base: "{colors.info.500}", _dark: "{colors.info.500}" } },
        },

        // ─── Buttons ─────────────────────────────────────────────────────────
        button: {
            primary: {
                value: { base: "{colors.violet.600}", _dark: "{colors.violet.500}" },
            },
            primaryHover: {
                value: { base: "{colors.violet.700}", _dark: "{colors.violet.400}" },
            },
            primaryText: {
                value: { base: "{colors.white}", _dark: "{colors.white}" },
            },
            disabled: {
                value: { base: "{colors.gray.300}", _dark: "{colors.gray.700}" },
            },
            disabledText: {
                value: { base: "{colors.gray.500}", _dark: "{colors.gray.500}" },
            },
            // Ghost / outline variant
            ghost: {
                value: { base: "transparent", _dark: "transparent" },
            },
            ghostHover: {
                value: { base: "{colors.gray.100}", _dark: "{colors.gray.800}" },
            },
        },

        // ─── Input ───────────────────────────────────────────────────────────
        input: {
            bg: {
                value: { base: "{colors.white}", _dark: "{colors.gray.900}" },
            },
            border: {
                value: { base: "{colors.gray.200}", _dark: "{colors.gray.700}" },
            },
            focusBorder: {
                value: { base: "{colors.violet.500}", _dark: "{colors.violet.400}" },
            },
            text: {
                value: { base: "{colors.gray.900}", _dark: "{colors.gray.100}" },
            },
            placeholder: {
                value: { base: "{colors.gray.400}", _dark: "{colors.gray.600}" },
            },
            icon: {
                value: { base: "{colors.gray.400}", _dark: "{colors.gray.500}" },
            },
        },
    },
}
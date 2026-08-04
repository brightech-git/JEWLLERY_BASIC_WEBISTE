import { createSystem, defaultConfig, defineConfig } from "@chakra-ui/react"

import { colors } from "./colors"
import { semanticColors } from "./semanticColors"
import { tokens } from "./tokens"

const config = defineConfig({
    theme: {
        tokens: {
            colors,
            ...tokens,
        },
        semanticTokens: semanticColors,
    },
})

export const system = createSystem(defaultConfig, config)
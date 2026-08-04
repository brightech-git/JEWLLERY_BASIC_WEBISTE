"use client"

import type { IconButtonProps, SpanProps } from "@chakra-ui/react"
import { ClientOnly, IconButton, Skeleton, Span } from "@chakra-ui/react"
import * as React from "react"
import { LuMoon, LuSun } from "react-icons/lu"

// Custom, script-free replacement for next-themes.
//
// next-themes' <ThemeProvider> renders a raw <script> element (to set the
// color-mode class before hydration and avoid a flash). Next.js 16 + React 19
// now treat any component-rendered <script> tag as a hard render error
// ("Encountered a script tag while rendering React component..."), which broke
// the whole app on every page. Since this site doesn't actually expose a dark
// mode toggle anywhere, we swap in this minimal context-based implementation
// (same useColorMode/useColorModeValue/ColorModeButton API) that just flips a
// class on <html> after mount — no injected script, no crash.

export type ColorMode = "light" | "dark"

interface ThemeContextValue {
  resolvedTheme: ColorMode
  forcedTheme?: ColorMode
  setTheme: (theme: ColorMode) => void
}

const ThemeContext = React.createContext<ThemeContextValue | undefined>(undefined)

const STORAGE_KEY = "theme"

export interface ColorModeProviderProps {
  children: React.ReactNode
  forcedTheme?: ColorMode
  defaultTheme?: ColorMode
}

function readStoredTheme(defaultTheme: ColorMode): ColorMode {
  if (typeof window === "undefined") return defaultTheme
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored === "light" || stored === "dark") return stored
  } catch {
    // ignore
  }
  return defaultTheme
}

export function ColorModeProvider({
  children,
  forcedTheme,
  defaultTheme = "light",
}: ColorModeProviderProps) {
  const [theme, setThemeState] = React.useState<ColorMode>(() => readStoredTheme(defaultTheme))

  const resolvedTheme = forcedTheme ?? theme

  React.useEffect(() => {
    const root = document.documentElement
    root.classList.remove("light", "dark")
    root.classList.add(resolvedTheme)
    root.style.colorScheme = resolvedTheme
  }, [resolvedTheme])

  const setTheme = React.useCallback((next: ColorMode) => {
    setThemeState(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      // ignore
    }
  }, [])

  const value = React.useMemo(
    () => ({ resolvedTheme, forcedTheme, setTheme }),
    [resolvedTheme, forcedTheme, setTheme]
  )

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
}

function useThemeContext(): ThemeContextValue {
  const ctx = React.useContext(ThemeContext)
  return ctx ?? { resolvedTheme: "light", forcedTheme: undefined, setTheme: () => {} }
}

export interface UseColorModeReturn {
  colorMode: ColorMode
  setColorMode: (colorMode: ColorMode) => void
  toggleColorMode: () => void
}

export function useColorMode(): UseColorModeReturn {
  const { resolvedTheme, setTheme, forcedTheme } = useThemeContext()
  const colorMode = (forcedTheme || resolvedTheme) as ColorMode
  const toggleColorMode = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark")
  }
  return {
    colorMode,
    setColorMode: setTheme,
    toggleColorMode,
  }
}

export function useColorModeValue<T>(light: T, dark: T) {
  const { colorMode } = useColorMode()
  return colorMode === "dark" ? dark : light
}

export function ColorModeIcon() {
  const { colorMode } = useColorMode()
  return colorMode === "dark" ? <LuMoon /> : <LuSun />
}

type ColorModeButtonProps = Omit<IconButtonProps, "aria-label">

export const ColorModeButton = React.forwardRef<
  HTMLButtonElement,
  ColorModeButtonProps
>(function ColorModeButton(props, ref) {
  const { toggleColorMode } = useColorMode()
  return (
    <ClientOnly fallback={<Skeleton boxSize="9" />}>
      <IconButton
        onClick={toggleColorMode}
        variant="ghost"
        aria-label="Toggle color mode"
        size="sm"
        ref={ref}
        {...props}
        css={{
          _icon: {
            width: "5",
            height: "5",
          },
        }}
      >
        <ColorModeIcon />
      </IconButton>
    </ClientOnly>
  )
})

export const LightMode = React.forwardRef<HTMLSpanElement, SpanProps>(
  function LightMode(props, ref) {
    return (
      <Span
        color="fg"
        display="contents"
        className="chakra-theme light"
        colorPalette="gray"
        colorScheme="light"
        ref={ref}
        {...props}
      />
    )
  },
)

export const DarkMode = React.forwardRef<HTMLSpanElement, SpanProps>(
  function DarkMode(props, ref) {
    return (
      <Span
        color="fg"
        display="contents"
        className="chakra-theme dark"
        colorPalette="gray"
        colorScheme="dark"
        ref={ref}
        {...props}
      />
    )
  },
)

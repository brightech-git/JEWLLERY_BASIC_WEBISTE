"use client";

import { ChakraProvider } from "@chakra-ui/react";
import { system } from "@/frontend/admin/provider/theme";

type ProviderProps = {
  children: React.ReactNode;
};

// Note: no <ColorModeProvider> here. That wraps next-themes' <ThemeProvider>,
// which injects a script tag to set the color-mode class before hydration.
// The root layout (app/layout.tsx -> AllProviders) already mounts exactly
// one <ThemeProvider> for the whole app; nesting a second one under /admin
// caused "Encountered a script tag while rendering" during client renders.
// useColorMode()/useTheme() still work fine here since they just read the
// React context the root ThemeProvider already provides.
export function Provider({ children }: ProviderProps) {
  return (
    <ChakraProvider value={system}>
      {children}
    </ChakraProvider>
  );
}

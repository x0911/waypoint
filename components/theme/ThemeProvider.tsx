"use client";

/**
 * ThemeProvider — wraps next-themes ThemeProvider.
 * Uses the 'class' strategy so Tailwind's darkMode: 'class' works correctly.
 * The <html> element gets class="dark" or class="light" based on user preference.
 */
import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ComponentProps } from "react";

type ThemeProviderProps = ComponentProps<typeof NextThemesProvider>;

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
      {...props}
    >
      {children}
    </NextThemesProvider>
  );
}

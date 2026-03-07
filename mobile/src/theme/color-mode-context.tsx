import * as SecureStore from "expo-secure-store";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  type ThemePalette,
  darkPalette,
  lightPalette,
} from "./useTheme";

const STORAGE_KEY = "aether_color_mode";

export type ColorMode = "light" | "dark";

type ColorModeContextValue = {
  colorMode: ColorMode;
  setColorMode: (mode: ColorMode) => Promise<void>;
  palette: ThemePalette;
};

const ColorModeContext = createContext<ColorModeContextValue | null>(null);

export function ColorModeProvider({ children }: { children: React.ReactNode }) {
  const [colorMode, setColorModeState] = useState<ColorMode>("dark");
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let cancelled = false;
    SecureStore.getItemAsync(STORAGE_KEY).then((stored) => {
      if (cancelled) return;
      if (stored === "light" || stored === "dark") {
        setColorModeState(stored);
      }
      setHydrated(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const setColorMode = useCallback(async (mode: ColorMode) => {
    setColorModeState(mode);
    await SecureStore.setItemAsync(STORAGE_KEY, mode);
  }, []);

  const palette = colorMode === "dark" ? darkPalette : lightPalette;

  const value = useMemo<ColorModeContextValue>(
    () => ({
      colorMode: hydrated ? colorMode : "dark",
      setColorMode,
      palette,
    }),
    [colorMode, setColorMode, palette, hydrated],
  );

  return (
    <ColorModeContext.Provider value={value}>
      {children}
    </ColorModeContext.Provider>
  );
}

export function useColorMode(): ColorModeContextValue {
  const ctx = useContext(ColorModeContext);
  if (!ctx) {
    return {
      colorMode: "dark",
      setColorMode: async () => {},
      palette: darkPalette,
    };
  }
  return ctx;
}

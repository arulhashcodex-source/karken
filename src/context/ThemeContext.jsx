import React, { createContext, useState, useEffect, useContext } from "react";
import { useTheme } from "next-themes";
import { applyTheme, fetchProjectTheme } from "@/utils/themeManager";

export const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [cfg, setCfg] = useState(null);
  const { theme, setTheme, resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);

    const loadTheme = async () => {
      try {
        const config = await fetchProjectTheme();

        // If config or themes are missing, use safe defaults
        if (!config || !config.themes) {
          console.warn("⚠️ No theme configuration found — using fallback");
          setCfg({
            themes: {
              light: {},
              dark: {},
            },
          });
          return;
        }

        setCfg(config);

        // Check localStorage
        const savedTheme = localStorage.getItem("app-theme");
        const activeTheme = savedTheme || resolvedTheme || "light";

        // Only apply if theme exists in config
        if (config.themes[activeTheme]) {
          applyTheme(activeTheme, config.themes[activeTheme], config.fontUrl);
        } else {
          console.warn(`⚠️ Missing theme '${activeTheme}' in config`);
          applyTheme("light", config.themes.light || {});
        }

        setTheme(activeTheme);
      } catch (err) {
        console.error("❌ Failed to load project theme:", err);
        // fallback in case of fetch error
        setCfg({
          themes: {
            light: {},
            dark: {},
          },
        });
      }
    };

    loadTheme();
  }, [resolvedTheme, setTheme]);

  const toggleTheme = () => {
    if (!cfg || !cfg.themes) {
      console.warn("⚠️ Cannot toggle theme — config missing");
      return;
    }

    const nextTheme = theme === "light" ? "dark" : "light";
    const nextConfig = cfg.themes[nextTheme] || {};

    applyTheme(nextTheme, nextConfig);
    localStorage.setItem("app-theme", nextTheme);

    // Optional wave animation
    const wave = document.createElement("div");
    wave.className = "theme-wave";
    wave.style.backgroundColor =
      nextTheme === "dark" ? "rgba(0,0,0,0.3)" : "rgba(255,255,255,0.3)";
    document.body.appendChild(wave);

    setTimeout(() => setTheme(nextTheme), 600);
    setTimeout(() => wave.remove(), 1500);
  };

  if (!mounted) return null;

  return (
    <ThemeContext.Provider value={{ cfg, theme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useThemeConfig = () => useContext(ThemeContext);

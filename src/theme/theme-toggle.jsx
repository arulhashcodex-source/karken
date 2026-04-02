import React from "react";
import { Button } from "@/components/ui/button";
import { Sun, Moon } from "lucide-react";
import { useThemeConfig } from "@/context/ThemeContext";

export function ThemeToggle() {
  const { theme, toggleTheme } = useThemeConfig();

  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={toggleTheme}
      className="relative transition-all duration-500 ease-in-out hover:scale-110 hover:animate-wave hover:bg-[var(--ring)]"
    >
      <Moon
        className={`absolute h-[1.2rem] w-[1.2rem] text-foreground transition-all  ${theme === "light"
            ? "opacity-100 rotate-0 scale-100"
            : "opacity-0 -rotate-90 scale-75"
          }`}
      />
      <Sun
        className={`absolute h-[1.2rem] w-[1.2rem] text-foreground transition-all  ${theme === "dark"
            ? "opacity-100 rotate-0 scale-100"
            : "opacity-0 rotate-90 scale-75"
          }`}
      />
      <span className="sr-only">Toggle theme</span>
    </Button>
  );
}

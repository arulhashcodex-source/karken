import { useEffect, useEffectEvent } from "react";

export async function fetchProjectTheme() {
  const res = await fetch("./project-config.json");
  if (!res.ok) throw new Error("Failed to load config");
  return res.json();
}

export function applyTheme(mode, themeVars = {}, fontUrl) {


  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");

  for (const [key, val] of Object.entries(themeVars)) {
    root.style.setProperty(key, val);
  }

  // Inject Google Font dynamically if URL provided
  if (fontUrl) {
    let existing = document.getElementById("dynamic-font");
    if (existing) existing.remove();

    const link = document.createElement("link");
    link.id = "dynamic-font";
    link.rel = "stylesheet";
    link.href = fontUrl;
    document.head.appendChild(link);

    // Try to detect first font name from URL for use
    const match = fontUrl.match(/family=([^:&]+)/);
    const fontName = match
      ? decodeURIComponent(match[1]).split(":")[0].replace(/\+/g, " ")
      : "Inter";

    // Set font globally
    document.body.style.fontFamily = `'${fontName}', system-ui, sans-serif`;
  }
}

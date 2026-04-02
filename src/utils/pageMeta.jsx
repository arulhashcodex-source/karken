// src/utils/pageMeta.js
import sourceCode from '../config';

const DEFAULT_TITLE_SUFFIX = sourceCode?.projectName ? sourceCode?.projectName : "Demo Exchange"; // 👈 your base title
const DEFAULT_DESCRIPTION = sourceCode?.projectDescription ? sourceCode?.projectDescription : "Demo Trading Platform"; // optional default

export const setPageMeta = ({
  title,
  icon = sourceCode?.favIcon ? sourceCode.favIcon : "https://img.icons8.com/office/40/candle-sticks.png",
  description = DEFAULT_DESCRIPTION,
}) => {
  // ✅ Append default suffix automatically
  const fullTitle = title
    ? title.includes(DEFAULT_TITLE_SUFFIX)
      ? title
      : `${title} | ${DEFAULT_TITLE_SUFFIX}`
    : DEFAULT_TITLE_SUFFIX;

  document.title = fullTitle;

  // ✅ Favicon
  let favicon =
    document.querySelector("link[rel='icon']") ||
    document.createElement("link");
  favicon.rel = "icon";
  favicon.href = icon;
  if (!favicon.parentNode) document.head.appendChild(favicon);

  // ✅ Description
  let descMeta = document.querySelector("meta[name='description']");
  if (!descMeta) {
    descMeta = document.createElement("meta");
    descMeta.name = "description";
    document.head.appendChild(descMeta);
  }
  descMeta.setAttribute("content", description);
};

// 👇👇👇 ADD THIS PART AT THE BOTTOM 👇👇👇

// Apply default meta once when this file is imported
if (typeof window !== "undefined") {
  const applyDefault = () => setPageMeta({});
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", applyDefault);
  } else {
    applyDefault();
  }
}

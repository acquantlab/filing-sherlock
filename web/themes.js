// Colour themes: the interface (CSS variables), the lens, the marks on the page and the exported reports
// (analyst/themes.py holds the same ids). The choice is remembered in this browser.
//
// Ledger and Ink take their colours from a printed filing being marked up on a desk: blue-black ink on cool white
// paper, a Prussian-blue pen for underlining, a yellow highlighter, the brass rim of a loupe. Terminal is amber on black.

import { COLORS } from "./lens.js";

const base = {
  "--paper": "#f3f5f7", "--panel": "#ffffff", "--bar": "#e8ecf0", "--stage": "#dae1e8", "--line": "#cbd5df", "--faint": "#e6ebf0",
  "--text": "#13212f", "--text2": "#33475a", "--muted": "#56687a", "--wait": "#a5b1bd",
  "--accent": "#1c4a6e", "--accent-ink": "#ffffff", "--accent-soft": "#dfe8f1", "--seal": "#1c4a6e", "--input": "#13212f",
  "--sel": "#fbefc4", "--sel-ink": "#13212f", "--link": "#1f5f99", "--highlight": "#f2c94c", "--brass": "#b8862b", "--handle": "#13212f",
  "--up": "#1e7a4c", "--down": "#b3261e", "--ok": "#1e7a4c", "--veil": "rgba(243, 245, 247, .94)",
  "--warn-bg": "#f8e5e2", "--warn-ink": "#5e1712",
  "--serif": '"Source Serif 4", "Source Serif Pro", Georgia, "Times New Roman", serif',
  "--sans": '"Public Sans", "Segoe UI", "Helvetica Neue", Arial, "Noto Sans", sans-serif',
  "--radius": "4px",
};

// on the page (printed on white whatever the theme): highlighter for the figures, blue ink for underlines and headings
const page = { ping: "#f2c94c", pen: "#1c4a6e", sight: "#1c4a6e", marker: "#f6dc8a" };

export const THEMES = {
  ledger: {
    name: { en: "Ledger (light)", it: "Registro (chiaro)", es: "Libro mayor (claro)", fr: "Grand livre (clair)", de: "Hauptbuch (hell)", pt: "Razão (claro)", ru: "Гроссбух (светлая)", zh: "账簿（浅色）", ja: "台帳（明るい）" }, swatch: "#f3f5f7",
    css: base,
    lens: { rim: "#b8862b", handle: "#13212f", glass: "#ffffff", warm: "#f2c94c" },
    ...page,
  },
  ink: {
    name: { en: "Ink (dark)", it: "Inchiostro (scuro)", es: "Tinta (oscuro)", fr: "Encre (sombre)", de: "Tinte (dunkel)", pt: "Tinta (escuro)", ru: "Чернила (тёмная)", zh: "墨水（深色）", ja: "インク（暗い）" }, swatch: "#14202b", dark: true,
    css: { ...base,
      "--paper": "#0f1821", "--panel": "#14202b", "--bar": "#182633", "--stage": "#0a1118", "--line": "#2a3a49", "--faint": "#1b2834",
      "--text": "#e4eaf0", "--text2": "#b9c6d2", "--muted": "#8a9bab", "--wait": "#4a5a69",
      "--accent": "#d6a64a", "--accent-ink": "#14202b", "--accent-soft": "#2c2817", "--seal": "#d6a64a", "--input": "#e4eaf0",
      "--sel": "#3a3418", "--sel-ink": "#fff6d8", "--link": "#8db8de", "--highlight": "#d6a64a", "--brass": "#d6a64a", "--handle": "#6f8294",
      "--up": "#6fd39a", "--down": "#ff8a7a", "--ok": "#6fd39a", "--veil": "rgba(15, 24, 33, .93)",
      "--warn-bg": "#3a1612", "--warn-ink": "#ffd3cc" },
    lens: { rim: "#d6a64a", handle: "#0a1118", glass: "#ffffff", warm: "#f2c94c" },
    ...page,
  },
  terminal: {
    name: { en: "Terminal (amber)", it: "Terminale (ambra)", es: "Terminal (ámbar)", fr: "Terminal (ambre)", de: "Terminal (Bernstein)", pt: "Terminal (âmbar)", ru: "Терминал (янтарь)", zh: "终端（琥珀色）", ja: "ターミナル（琥珀）" }, swatch: "#ff9f1a", dark: true,
    css: { ...base,
      "--paper": "#000000", "--panel": "#07090c", "--bar": "#12161b", "--stage": "#000000", "--line": "#2a3038", "--faint": "#181c22",
      "--text": "#ece9df", "--text2": "#c4c1b6", "--muted": "#878c96", "--wait": "#4a4f58",
      "--accent": "#ff9f1a", "--accent-ink": "#000000", "--accent-soft": "#2b1c05", "--seal": "#ff9f1a", "--input": "#ffd34d",
      "--sel": "#0a2f6b", "--sel-ink": "#ffffff", "--link": "#5aa2ff", "--highlight": "#ffd34d", "--brass": "#ff9f1a", "--handle": "#878c96",
      "--up": "#2fd27a", "--down": "#ff5147", "--ok": "#2fd27a", "--veil": "rgba(0, 0, 0, .88)",
      "--warn-bg": "#2a0b09", "--warn-ink": "#ffc9c4",
      "--serif": '"IBM Plex Mono", "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace',
      "--sans": '"IBM Plex Mono", "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace', "--radius": "0px" },
    lens: { rim: "#ff9f1a", handle: "#000000", glass: "#ffffff", warm: "#ffd34d" },
    ping: "#ffb02e", pen: "#e07b00", sight: "#1f6fe0", marker: "#ffd34d",
  },
};

const DEFAULT = "ledger";
let current = DEFAULT;

export function themeId() { return current; }
export function theme() { return THEMES[current]; }

export function applyTheme(id) {
  current = THEMES[id] ? id : DEFAULT;
  const th = THEMES[current], root = document.documentElement;
  for (const [k, v] of Object.entries(th.css)) root.style.setProperty(k, v);
  root.dataset.theme = current;
  root.style.colorScheme = th.dark ? "dark" : "light";
  Object.assign(COLORS, th.lens);
  try { localStorage.setItem("sherlock-theme", current); } catch { /* private window: not remembered */ }
  return th;
}

export function savedTheme() {
  try { return localStorage.getItem("sherlock-theme") || DEFAULT; } catch { return DEFAULT; }
}

// "rgba(r,g,b,a)" from "#rrggbb"
export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

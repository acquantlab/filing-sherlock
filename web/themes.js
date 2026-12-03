// Colour themes: the interface (CSS variables), the lens, the marks on the page and the exported reports
// (analyst/themes.py holds the same ids). The choice is remembered in this browser.
//
// Ink and Ledger take their colours from the app icon: a white loupe on an ink tile, a green and a red candle in its
// glass. Ink, the default, is the icon itself; Ledger is the same ink on white paper. Green and red only ever say up and
// down; yellow is the highlighter that marks a figure once it has been read. Terminal is amber on black.

import { COLORS } from "./lens.js";

// Ledger (light), and the variables every theme starts from
const base = {
  "--paper": "#f4f6f8", "--panel": "#ffffff", "--bar": "#e9edf1", "--stage": "#dde3e9", "--line": "#cfd7df", "--faint": "#e9edf1",
  "--text": "#131b24", "--text2": "#354352", "--muted": "#5c6a78", "--wait": "#a8b3be",
  "--accent": "#131b24", "--accent-ink": "#ffffff", "--accent-soft": "#e3e8ed", "--seal": "#131b24", "--input": "#131b24",
  "--sel": "#fbefc4", "--sel-ink": "#131b24", "--link": "#1f5f99", "--highlight": "#f6cf45", "--rim": "#131b24", "--handle": "#131b24",
  "--up": "#17804c", "--down": "#c0302c", "--ok": "#17804c", "--veil": "rgba(244, 246, 248, .94)",
  "--warn-bg": "#f9e4e2", "--warn-ink": "#5e1712",
  "--serif": '"Source Serif 4", "Source Serif Pro", Georgia, "Times New Roman", serif',
  "--sans": '"Public Sans", "Segoe UI", "Helvetica Neue", Arial, "Noto Sans", sans-serif',
  "--radius": "6px", "--hover": "1.7",
};

// on the page (printed on white whatever the theme): the highlighter for the figures, ink for underlines and the loupe
const page = { ping: "#f6cf45", pen: "#131b24", sight: "#131b24", marker: "#f9e08a" };
const loupe = { rim: "#131b24", handle: "#131b24", glass: "#ffffff", warm: "#f6cf45" };

export const THEMES = {
  ink: {
    name: { en: "Ink (dark)", it: "Inchiostro (scuro)", es: "Tinta (oscuro)", fr: "Encre (sombre)", de: "Tinte (dunkel)", pt: "Tinta (escuro)", ru: "Чернила (тёмная)", zh: "墨水（深色）", ja: "インク（暗い）" }, swatch: "#131b24", dark: true,
    css: { ...base,
      "--paper": "#0a0f15", "--panel": "#131b24", "--bar": "#0f161e", "--stage": "#06090d", "--line": "#243140", "--faint": "#18222d",
      "--text": "#e9edf1", "--text2": "#bcc6d0", "--muted": "#8e9aa6", "--wait": "#4a5866",
      "--accent": "#f4f6f8", "--accent-ink": "#0a0f15", "--accent-soft": "#1f2a36", "--seal": "#f4f6f8", "--input": "#f4f6f8",
      "--sel": "#1f2a36", "--sel-ink": "#ffffff", "--link": "#9cc3ea", "--highlight": "#f6cf45", "--rim": "#f4f6f8", "--handle": "#f4f6f8",
      "--up": "#34c77b", "--down": "#f0524f", "--ok": "#34c77b", "--veil": "rgba(10, 15, 21, .93)",
      "--warn-bg": "#3a1614", "--warn-ink": "#ffd3cc", "--hover": ".86" },
    lens: loupe,
    ...page,
  },
  ledger: {
    name: { en: "Ledger (light)", it: "Registro (chiaro)", es: "Libro mayor (claro)", fr: "Grand livre (clair)", de: "Hauptbuch (hell)", pt: "Razão (claro)", ru: "Гроссбух (светлая)", zh: "账簿（浅色）", ja: "台帳（明るい）" }, swatch: "#f4f6f8",
    css: base,
    lens: loupe,
    ...page,
  },
  terminal: {
    name: { en: "Terminal (amber)", it: "Terminale (ambra)", es: "Terminal (ámbar)", fr: "Terminal (ambre)", de: "Terminal (Bernstein)", pt: "Terminal (âmbar)", ru: "Терминал (янтарь)", zh: "终端（琥珀色）", ja: "ターミナル（琥珀）" }, swatch: "#ff9f1a", dark: true,
    css: { ...base,
      "--paper": "#000000", "--panel": "#07090c", "--bar": "#12161b", "--stage": "#000000", "--line": "#2a3038", "--faint": "#181c22",
      "--text": "#ece9df", "--text2": "#c4c1b6", "--muted": "#878c96", "--wait": "#4a4f58",
      "--accent": "#ff9f1a", "--accent-ink": "#000000", "--accent-soft": "#2b1c05", "--seal": "#ff9f1a", "--input": "#ffd34d",
      "--sel": "#0a2f6b", "--sel-ink": "#ffffff", "--link": "#5aa2ff", "--highlight": "#ffd34d", "--rim": "#ff9f1a", "--handle": "#878c96",
      "--up": "#2fd27a", "--down": "#ff5147", "--ok": "#2fd27a", "--veil": "rgba(0, 0, 0, .88)",
      "--warn-bg": "#2a0b09", "--warn-ink": "#ffc9c4",
      "--serif": '"IBM Plex Mono", "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace',
      "--sans": '"IBM Plex Mono", "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace', "--radius": "0px", "--hover": "1.1" },
    lens: { rim: "#ff9f1a", handle: "#000000", glass: "#ffffff", warm: "#ffd34d" },
    ping: "#ffb02e", pen: "#e07b00", sight: "#1f6fe0", marker: "#ffd34d",
  },
};

const DEFAULT = "ink";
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

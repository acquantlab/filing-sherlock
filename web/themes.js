// Colour themes: the interface (CSS variables), the sniffer, the marks on the page and the exported reports
// (analyst/themes.py holds the same ids). The choice is remembered in this browser.
//
// Note and Vault take their colours from the US banknote the sniffer is rolled from: the grey-green paper, the
// green ink of its back, the brighter green of the Treasury seal. Terminal is the amber screen of the earlier versions.

import { COLORS } from "./sniffer.js";

const base = {
  "--paper": "#e7ebe2", "--panel": "#f6f7f2", "--bar": "#dde3d8", "--stage": "#cdd6ca", "--line": "#bfc9bc", "--faint": "#dfe5da",
  "--text": "#14221a", "--text2": "#34453b", "--muted": "#5f6f65", "--wait": "#a3b0a6",
  "--accent": "#2c5b45", "--accent-ink": "#f6f7f2", "--accent-soft": "#d6e3d6", "--seal": "#1f7a4f", "--input": "#14221a",
  "--sel": "#cfe3d3", "--sel-ink": "#0e2a1c", "--link": "#1f5d8c", "--engrave": "#2c5b45",
  "--up": "#1c7a4a", "--down": "#b3261e", "--ok": "#1c7a4a", "--veil": "rgba(231, 235, 226, .92)",
  "--warn-bg": "#f7e4e1", "--warn-ink": "#5e1712",
  "--serif": '"Source Serif 4", "Source Serif Pro", Georgia, "Times New Roman", serif',
  "--sans": '"Public Sans", "Segoe UI", "Helvetica Neue", Arial, "Noto Sans", sans-serif',
  "--radius": "6px",
};

export const THEMES = {
  note: {
    name: { en: "Note (light)", it: "Banconota (chiaro)", es: "Billete (claro)", fr: "Billet (clair)", de: "Schein (hell)", pt: "Cédula (claro)", ru: "Банкнота (светлая)", zh: "钞票（浅色）", ja: "紙幣（明るい）" }, swatch: "#e7ebe2",
    css: base,
    sniffer: { back: "#e3ebdd", frame: "#2c5b45", mark: "#2c5b45" },
    ping: "#1f8a57", sight: "#a45a1c", marker: "#f0d66a",
  },
  vault: {
    name: { en: "Vault (dark)", it: "Caveau (scuro)", es: "Bóveda (oscuro)", fr: "Coffre (sombre)", de: "Tresor (dunkel)", pt: "Cofre (escuro)", ru: "Хранилище (тёмная)", zh: "金库（深色）", ja: "金庫（暗い）" }, swatch: "#1b2a21", dark: true,
    css: { ...base,
      "--paper": "#101813", "--panel": "#151f19", "--bar": "#1a261f", "--stage": "#0b110d", "--line": "#2d3d33", "--faint": "#1f2b24",
      "--text": "#e3eadf", "--text2": "#bccabf", "--muted": "#8a9b90", "--wait": "#4c5c52",
      "--accent": "#86c9a0", "--accent-ink": "#0e1a13", "--accent-soft": "#1d3427", "--seal": "#86c9a0", "--input": "#e3eadf",
      "--sel": "#244a35", "--sel-ink": "#f2f7ef", "--link": "#8fc3ea", "--engrave": "#86c9a0",
      "--up": "#6fd39a", "--down": "#ff8a7a", "--ok": "#6fd39a", "--veil": "rgba(16, 24, 19, .92)",
      "--warn-bg": "#3a1612", "--warn-ink": "#ffd3cc" },
    sniffer: { back: "#1d3427", frame: "#86c9a0", mark: "#e3eadf" },
    ping: "#2fae6a", sight: "#d9873a", marker: "#f0d66a",
  },
  terminal: {
    name: { en: "Terminal (amber)", it: "Terminale (ambra)", es: "Terminal (ámbar)", fr: "Terminal (ambre)", de: "Terminal (Bernstein)", pt: "Terminal (âmbar)", ru: "Терминал (янтарь)", zh: "终端（琥珀色）", ja: "ターミナル（琥珀）" }, swatch: "#ff9f1a", dark: true,
    css: { ...base,
      "--paper": "#000000", "--panel": "#07090c", "--bar": "#12161b", "--stage": "#000000", "--line": "#2a3038", "--faint": "#181c22",
      "--text": "#ece9df", "--text2": "#c4c1b6", "--muted": "#878c96", "--wait": "#4a4f58",
      "--accent": "#ff9f1a", "--accent-ink": "#000000", "--accent-soft": "#2b1c05", "--seal": "#ff9f1a", "--input": "#ffd34d",
      "--sel": "#0a2f6b", "--sel-ink": "#ffffff", "--link": "#5aa2ff", "--engrave": "#ff9f1a",
      "--up": "#2fd27a", "--down": "#ff5147", "--ok": "#2fd27a", "--veil": "rgba(0, 0, 0, .88)",
      "--warn-bg": "#2a0b09", "--warn-ink": "#ffc9c4",
      "--serif": '"IBM Plex Mono", "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace',
      "--sans": '"IBM Plex Mono", "SF Mono", Menlo, Consolas, "DejaVu Sans Mono", monospace', "--radius": "0px" },
    sniffer: { back: "#000000", frame: "#ff9f1a", mark: "#f4f1e8" },
    ping: "#e07b00", sight: "#1f6fe0", marker: "#ffd34d",
  },
};

const DEFAULT = "note";
let current = DEFAULT;

export function themeId() { return current; }
export function theme() { return THEMES[current]; }

export function applyTheme(id) {
  current = THEMES[id] ? id : DEFAULT;
  const th = THEMES[current], root = document.documentElement;
  for (const [k, v] of Object.entries(th.css)) root.style.setProperty(k, v);
  root.dataset.theme = current;
  root.style.colorScheme = th.dark ? "dark" : "light";
  Object.assign(COLORS, th.sniffer, { ping: th.ping, sight: th.sight });
  try { localStorage.setItem("sniffer-theme", current); } catch { /* private window: not remembered */ }
  return th;
}

export function savedTheme() {
  try { return localStorage.getItem("sniffer-theme") || DEFAULT; } catch { return DEFAULT; }
}

// "rgba(r,g,b,a)" from "#rrggbb"
export function rgba(hex, a) {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

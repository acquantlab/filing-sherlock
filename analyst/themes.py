"""Colour themes shared by the app (web/themes.js holds the same ids) and the exported reports.

The reports are printed on white, so each theme gives the print-safe version of its screen colours
(Note and Vault, the banknote greens, print the same).
"""
from __future__ import annotations

from reportlab.lib import colors

THEMES = {
    "note": {"accent": "#2c5b45", "accent2": "#2f6f9f", "accent3": "#14221a", "amber": "#c9a227", "violet": "#5f6f65", "prior": "#c6cfc4"},
    "vault": {"accent": "#2c5b45", "accent2": "#2f6f9f", "accent3": "#14221a", "amber": "#c9a227", "violet": "#5f6f65", "prior": "#c6cfc4"},
    "terminal": {"accent": "#c96a00", "accent2": "#1f5fd0", "accent3": "#14181f", "amber": "#f2a900", "violet": "#5b6472", "prior": "#c9ccd3"},
}
DEFAULT = "note"


def palette(theme: str) -> dict:
    return THEMES.get(theme) or THEMES[DEFAULT]


def apply(theme: str) -> dict:
    """Point the report and chart colours at the theme; returns the palette (hex strings)."""
    from . import charts, pdfreport
    p = palette(theme)
    c = {k: colors.HexColor(v) for k, v in p.items()}
    charts.PINK, charts.CYAN, charts.BLUE, charts.AMBER, charts.VIOLET, charts.PRIOR = (
        c["accent"], c["accent2"], c["accent3"], c["amber"], c["violet"], c["prior"])
    pdfreport.PINK, pdfreport.CYAN, pdfreport.BLUE = c["accent"], c["accent2"], c["accent3"]
    pdfreport.ACCENT_HEX = p["accent"]
    return p

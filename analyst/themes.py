"""Colour themes shared by the app (web/themes.js holds the same ids) and the exported reports.

The reports are printed on white, so each theme gives the print-safe version of its screen colours.
Ink and Ledger print the same: the ink of the app icon for the current period, slate for the interim, grey for the prior.
"""
from __future__ import annotations

from reportlab.lib import colors

THEMES = {
    "ink": {"accent": "#131b24", "accent2": "#5f7f9c", "accent3": "#0a0f15", "amber": "#e0b12e", "violet": "#8e9aa6", "prior": "#c9d0d8"},
    "ledger": {"accent": "#131b24", "accent2": "#5f7f9c", "accent3": "#0a0f15", "amber": "#e0b12e", "violet": "#8e9aa6", "prior": "#c9d0d8"},
    "terminal": {"accent": "#c96a00", "accent2": "#1f5fd0", "accent3": "#14181f", "amber": "#f2a900", "violet": "#5b6472", "prior": "#c9ccd3"},
}
DEFAULT = "ink"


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

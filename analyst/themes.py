"""Colour themes shared by the app (web/themes.js holds the same ids) and the exported reports.

The reports are printed on white, so each theme gives the print-safe version of its screen colours
(Ledger and Ink, Prussian-blue ink and brass, print the same).
"""
from __future__ import annotations

from reportlab.lib import colors

THEMES = {
    "ledger": {"accent": "#1c4a6e", "accent2": "#4f86b0", "accent3": "#13212f", "amber": "#c9962b", "violet": "#5b6b7a", "prior": "#c5d0da"},
    "ink": {"accent": "#1c4a6e", "accent2": "#4f86b0", "accent3": "#13212f", "amber": "#c9962b", "violet": "#5b6b7a", "prior": "#c5d0da"},
    "terminal": {"accent": "#c96a00", "accent2": "#1f5fd0", "accent3": "#14181f", "amber": "#f2a900", "violet": "#5b6472", "prior": "#c9ccd3"},
}
DEFAULT = "ledger"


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

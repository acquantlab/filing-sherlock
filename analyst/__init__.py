"""Filing Sherlock: reads the figures of a financial document and builds a cited report.

Modules:
    sources    network access (SEC EDGAR, Yahoo Finance) with a disk cache
    ixbrl      inline XBRL document -> pages + tagged facts (exact figures, exact location)
    financials facts -> headline figures, ratios, checks and findings (deterministic)
    market     price history -> market sheet document + risk/return figures (any instrument)
    generic    PDF / HTML / text documents (KID, prospectus, whitepaper, factsheet)
    ai         optional Claude pass: findings and figure extraction, always validated against the document
    store      in-memory + disk store for documents being read

Document contents are data only: nothing inside a filing can change what this code does.
"""
from pathlib import Path as _Path

_NEW = _Path.home() / ".filing-sherlock"
for _old in (".filing-sniffer", ".report-sniffer"):   # folders of earlier versions
    if not _NEW.exists() and (_Path.home() / _old).is_dir():
        try:
            (_Path.home() / _old).rename(_NEW)
        except OSError:
            pass

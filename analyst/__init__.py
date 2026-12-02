"""Filing Sniffer: a rolled banknote sniffs the figures out of a financial document and builds a report.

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

_OLD, _NEW = _Path.home() / ".report-sniffer", _Path.home() / ".filing-sniffer"
if _OLD.is_dir() and not _NEW.exists():   # the app's folder before the rename (3.0.0): settings, keys, cache move over once
    try:
        _OLD.rename(_NEW)
    except OSError:
        pass

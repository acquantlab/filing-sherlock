"""How well 10-Ks the rules have never seen are read: the latest 10-K of US companies outside FinanceBench, taken
from SEC EDGAR and printed to PDF (without their XBRL tags), read like any uploaded PDF; every statement figure read
is compared with the value the company filed with the SEC for the same period (data.sec.gov companyfacts), as in
bench/accuracy.py.

    .venv/bin/python bench/edgar.py [TICKER ...]          (default: every company in TICKERS)

Needs Node with Playwright and Chromium (bench/print_pdf.js) and the network (www.sec.gov, data.sec.gov).
Cache in bench/.cache/edgar/; SNIFFER_SEC_UA as for bench/accuracy.py. JOBS=4 processes.
"""
import json
import os
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import accuracy as A  # noqa: E402

DIR = A.CACHE / "edgar"
# none of them in FinanceBench: tech, banks, insurers, payments, energy, utilities, health, consumer, industrials, REITs,
# telecom, autos
TICKERS = ["NVDA", "GOOGL", "META", "CSCO", "IBM", "QCOM", "TXN", "AVGO", "BAC", "WFC", "GS", "C", "BRK-B", "MET", "PGR",
           "V", "MA", "SCHW", "XOM", "CVX", "COP", "DUK", "NEE", "SO", "UNH", "MRK", "ABBV", "LLY", "ABT", "PG", "HD",
           "TGT", "SBUX", "LOW", "CAT", "HON", "UPS", "UNP", "GE", "DE", "PLD", "SPG", "T", "CMCSA", "TSLA", "F", "GM"]


def _ciks() -> dict:
    data = json.loads(A.get("https://www.sec.gov/files/company_tickers.json", A.CACHE / "company_tickers.json"))
    return {r["ticker"]: int(r["cik_str"]) for r in data.values()}


A.CIK.update(_ciks())                                  # A.run_doc finds the company's CIK by its name: here, the ticker


def latest_10k(ticker: str) -> dict:
    cik = A.CIK[ticker]
    sub = json.loads(A.get(f"https://data.sec.gov/submissions/CIK{cik:010d}.json", DIR / f"sub{cik}.json"))
    r = sub["filings"]["recent"]
    for i, form in enumerate(r["form"]):
        if form == "10-K":
            accn = r["accessionNumber"][i].replace("-", "")
            return {"doc": f"EDGAR_{ticker.replace('-', '')}_{r['reportDate'][i][:4]}_10K", "ticker": ticker, "fy": int(r["reportDate"][i][:4]),
                    "url": f"https://www.sec.gov/Archives/edgar/data/{cik}/{accn}/{r['primaryDocument'][i]}"}
    raise RuntimeError("no 10-K")


def to_pdf(f: dict) -> Path:
    pdf = A.CACHE / f"{f['doc']}.pdf"
    if not pdf.exists():
        src = DIR / (f["doc"] + ".htm")
        A.get(f["url"], src)
        subprocess.run(["node", str(Path(__file__).with_name("print_pdf.js")), str(src.resolve()), str(pdf)], check=True,
                       timeout=1800, capture_output=True)
    return pdf


def run(ticker: str) -> dict:
    try:
        f = latest_10k(ticker)
        to_pdf(f)
    except Exception as e:  # noqa: BLE001
        return {"doc": ticker, "error": f"{type(e).__name__}: {e}"}
    return A.run_doc((f["doc"], ticker, f["fy"]))


def main():
    DIR.mkdir(parents=True, exist_ok=True)
    sel = sys.argv[1:] or TICKERS
    with ProcessPoolExecutor(int(os.environ.get("JOBS", "4"))) as ex:
        out = list(ex.map(run, sel))
    (A.CACHE / f"result-edgar-{os.environ.get('TAG', 'run')}.json").write_text(json.dumps(out, indent=1, default=str))
    A.report(out)


if __name__ == "__main__":
    main()

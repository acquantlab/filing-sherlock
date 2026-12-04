"""The app's window: the names of saved files, and what the page may ask it to save."""
import sys
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import desktop  # noqa: E402


def test_file_names_from_the_download_header():
    assert desktop.filename('attachment; filename="Societe-report-fr.pdf"; filename*=UTF-8\'\'Soci%C3%A9t%C3%A9-report-fr.pdf') == "Société-report-fr.pdf"
    assert desktop.filename('attachment; filename="acme-data-en.xlsx"') == "acme-data-en.xlsx"
    assert desktop.filename("attachment; filename*=UTF-8''..%2F..%2Fetc%2Fpasswd") == "passwd"      # a plain name, no folders
    assert desktop.filename("") == "report"


def test_save_fetches_from_the_app_and_writes_where_the_user_chose(tmp_path):
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            if self.path.startswith("/api/doc/x/report.pdf"):
                self.send_response(200)
                self.send_header("Content-Disposition", 'attachment; filename="acme-report-en.pdf"')
                self.end_headers()
                self.wfile.write(b"%PDF-1.7 test")
            else:
                self.send_response(404)
                self.send_header("Content-Type", "application/json")
                self.end_headers()
                self.wfile.write(b'{"detail": "analysis not found"}')

        def log_message(self, *a):
            pass
    srv = HTTPServer(("127.0.0.1", 0), Handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    asked = []

    class Window:
        def create_file_dialog(self, kind, directory="", save_filename=""):
            asked.append(save_filename)
            return str(tmp_path / save_filename)
    b = desktop.Bridge(f"http://127.0.0.1:{srv.server_port}/")
    b._window = Window()
    try:
        import webview  # noqa: F401
    except ImportError:
        import pytest
        pytest.skip("pywebview not installed")
    assert b.save("/api/doc/x/report.pdf?theme=paper") == {"path": str(tmp_path / "acme-report-en.pdf")}
    assert (tmp_path / "acme-report-en.pdf").read_bytes() == b"%PDF-1.7 test" and asked == ["acme-report-en.pdf"]
    assert b.save("/api/doc/y/report.pdf") == {"error": "analysis not found"}
    assert b.save("https://example.com/x") == {"error": "invalid request"}            # only the app's own files
    srv.shutdown()


def test_mac_title_bar_leaves_the_page_top_bar_visible(monkeypatch):
    """pywebview paints the title bar container opaque (windowBackgroundColor, webview/platforms/cocoa.py). Once the page
    runs under the title bar, that colour must go, or it covers the page's top bar (the AI state on the home page)."""
    import types
    clear = object()

    class Color:
        @staticmethod
        def clearColor():
            return clear

        @staticmethod
        def colorWithSRGBRed_green_blue_alpha_(*a):
            return a

    class View:
        def __init__(self, name):
            self.name, self.bg = name, "windowBackgroundColor"

        def className(self):
            return self.name

        def respondsToSelector_(self, sel):
            return sel == "setBackgroundColor:"

        def setBackgroundColor_(self, c):
            self.bg = c

    content, bar = View("WKWebView"), View("NSTitlebarContainerView")
    frame = types.SimpleNamespace(subviews=lambda: [bar, content])   # the order changes once the web view is set

    class Native:
        def __getattr__(self, name):
            return lambda *a: None

        def toolbar(self):
            return None

        def styleMask(self):
            return 0

        def contentView(self):
            return types.SimpleNamespace(superview=lambda: frame)

    appkit = types.SimpleNamespace(
        NSWindowStyleMaskFullSizeContentView=1 << 15, NSWindowTitleHidden=1, NSWindowToolbarStyleUnified=1,
        NSAppearanceNameDarkAqua="dark", NSAppearanceNameAqua="light", NSColor=Color,
        NSAppearance=types.SimpleNamespace(appearanceNamed_=lambda n: n),
        NSToolbar=types.SimpleNamespace(alloc=lambda: types.SimpleNamespace(
            initWithIdentifier_=lambda i: types.SimpleNamespace(setShowsBaselineSeparator_=lambda v: None))))
    helper = types.SimpleNamespace(AppHelper=types.SimpleNamespace(callAfter=lambda f: f()))
    monkeypatch.setitem(sys.modules, "AppKit", appkit)
    monkeypatch.setitem(sys.modules, "PyObjCTools", helper)
    assert desktop._mac_chrome(types.SimpleNamespace(native=Native()), "#0a0f15", True) == {"inset": True}
    assert bar.bg is clear and content.bg == "windowBackgroundColor"

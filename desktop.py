"""The app's own window: the local page in the system's web view, as a desktop app instead of a browser tab.

Windows: Microsoft Edge WebView2 (part of Windows 10/11); macOS: WebKit (the engine of Safari); Linux: Qt WebEngine
(bundled with the downloadable app) or WebKitGTK. Closing the window quits the app. Files the page saves (reports,
original documents) go through the system's Save dialog (Bridge.save).

The window's frame takes the theme of the page (Bridge.chrome). macOS: the title bar is transparent (its container
too, which pywebview paints opaque) and the page runs under it, the window's buttons over the page's top bar, which
moves the window. Windows 11: the title bar and the border
take the theme's colours (Windows 10: only dark or light). Linux: the window manager draws the frame, as for any app.

open_window() returns False when this system cannot show the window (no web view, no display): the caller then
opens the page in a browser, as before.
"""
from __future__ import annotations

import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path
from urllib.parse import unquote

HOME = Path.home() / ".filing-sherlock"
ICON = Path(__file__).resolve().parent / "packaging" / "icon.png"
_LOCAL = urllib.request.build_opener(urllib.request.ProxyHandler({}))        # 127.0.0.1 never goes through a proxy


def filename(disposition: str, fallback: str = "report") -> str:
    """The file name a download offers (Content-Disposition), reduced to a plain name."""
    m = re.search(r"filename\*=UTF-8''([^;]+)", disposition, re.I)
    name = unquote(m.group(1)) if m else (re.search(r'filename="([^"]+)"', disposition) or [None, ""])[1]
    name = re.sub(r'[\\/:*?"<>|\x00-\x1f]+', "-", Path(name or "").name).strip(". ")
    return name or fallback


def downloads_folder() -> Path:
    d = Path.home() / "Downloads"
    return d if d.is_dir() else Path.home()


class Bridge:
    """Called from the page as window.pywebview.api.<method> (names starting with _ are not exposed)."""

    def __init__(self, base: str):
        self._base = base.rstrip("/")
        self._window = None

    def save(self, path: str) -> dict:
        """Fetches a file the server makes (path: /api/...) and saves it where the user chooses."""
        if not isinstance(path, str) or not path.startswith("/api/"):
            return {"error": "invalid request"}
        try:
            with _LOCAL.open(self._base + path, timeout=900) as r:
                data, disposition = r.read(), r.headers.get("Content-Disposition", "")
        except urllib.error.HTTPError as e:
            try:
                detail = json.loads(e.read()).get("detail")
            except (ValueError, AttributeError):
                detail = None
            return {"error": str(detail or f"HTTP {e.code}")}
        except OSError as e:
            return {"error": str(e)}
        import webview
        chosen = self._window.create_file_dialog(webview.FileDialog.SAVE, directory=str(downloads_folder()),
                                                 save_filename=filename(disposition))
        if not chosen:
            return {"cancelled": True}
        target = Path(chosen if isinstance(chosen, str) else chosen[0])
        try:
            target.write_bytes(data)
        except OSError as e:
            return {"error": str(e)}
        return {"path": str(target)}

    def chrome(self, paper: str, text: str, line: str, dark: bool) -> dict:
        """The window's frame in the theme's colours ("#rrggbb"). {"inset": True} when the page's top bar sits under
        the window's buttons (macOS)."""
        if not all(isinstance(h, str) and re.fullmatch(r"#[0-9a-fA-F]{6}", h) for h in (paper, text, line)):
            return {"error": "invalid request"}
        try:
            if sys.platform == "darwin":
                return _mac_chrome(self._window, paper, bool(dark))
            if sys.platform == "win32":
                _win_chrome(self._window, paper, text, line, bool(dark))
        except Exception as e:  # the frame is cosmetic: the window keeps working without it
            print(f"window: frame: {type(e).__name__}: {e}", file=sys.stderr)
        return {}

    def zoom(self) -> None:
        """A double click on the top bar, as on a title bar (macOS)."""
        if sys.platform == "darwin":
            from PyObjCTools import AppHelper
            AppHelper.callAfter(lambda: self._window.native.performZoom_(None))


def _mac_chrome(win, paper: str, dark: bool) -> dict:
    import AppKit
    from PyObjCTools import AppHelper

    def apply():                                          # AppKit only on the main thread
        w = win.native
        if w.toolbar() is None:
            w.setStyleMask_(w.styleMask() | AppKit.NSWindowStyleMaskFullSizeContentView)
            w.setTitlebarAppearsTransparent_(True)
            w.setTitleVisibility_(AppKit.NSWindowTitleHidden)
            # an empty unified toolbar moves the window's buttons down and in, to the middle of a 52 px bar
            # (the page keeps the clicks around them)
            bar = AppKit.NSToolbar.alloc().initWithIdentifier_("filing-sherlock")
            bar.setShowsBaselineSeparator_(False)
            w.setToolbar_(bar)
            w.setToolbarStyle_(AppKit.NSWindowToolbarStyleUnified)
        # pywebview paints the title bar's container opaque (windowBackgroundColor, webview/platforms/cocoa.py): with
        # the page under the title bar that colour would cover the page's top bar (the AI state on the home page)
        for v in w.contentView().superview().subviews():
            if "Titlebar" in str(v.className()) and v.respondsToSelector_("setBackgroundColor:"):
                v.setBackgroundColor_(AppKit.NSColor.clearColor())
        w.setAppearance_(AppKit.NSAppearance.appearanceNamed_(
            AppKit.NSAppearanceNameDarkAqua if dark else AppKit.NSAppearanceNameAqua))
        r, g, b = (int(paper[i:i + 2], 16) / 255 for i in (1, 3, 5))
        w.setBackgroundColor_(AppKit.NSColor.colorWithSRGBRed_green_blue_alpha_(r, g, b, 1.0))

    AppHelper.callAfter(apply)
    return {"inset": True}


def _win_chrome(win, paper: str, text: str, line: str, dark: bool) -> None:
    # DWMWINDOWATTRIBUTE: 20 dark mode, 34 border colour, 35 caption colour, 36 caption text colour (the colours from
    # Windows 11 build 22000; earlier versions ignore them). Colours are COLORREF, 0x00BBGGRR.
    from webview.platforms.winforms import DwmSetWindowAttribute
    hwnd = win.native.Handle.ToInt32()
    ref = lambda h: int(h[5:7] + h[3:5] + h[1:3], 16)  # noqa: E731
    for attr, value in ((20, int(dark)), (34, ref(line)), (35, ref(paper)), (36, ref(text))):
        DwmSetWindowAttribute(hwnd, attr, value)


def _linux_ok() -> bool:
    """A display to open the window on. With Qt on X11 its xcb plugin must load: it needs system libraries
    (xcb-cursor, xkbcommon-x11...) that minimal systems lack, and without them Qt aborts the whole process."""
    if not (os.environ.get("DISPLAY") or os.environ.get("WAYLAND_DISPLAY")):
        return False
    try:
        import gi  # noqa: F401  (WebKitGTK through PyGObject: pywebview prefers it)
        return True
    except ImportError:
        pass
    os.environ.setdefault("PYWEBVIEW_GUI", "qt")          # no GTK bindings: straight to Qt
    try:
        # Ubuntu 24.04 and later forbid the user namespaces Chromium's sandbox needs to programs without an
        # AppArmor profile, and Chromium refuses to sandbox as root: Qt WebEngine would not start. The page is the
        # app's own, local one; documents are shown sanitised, without scripts.
        restricted = Path("/proc/sys/kernel/apparmor_restrict_unprivileged_userns").read_text().strip() == "1"
    except OSError:
        restricted = False
    if restricted or os.geteuid() == 0:
        os.environ.setdefault("QTWEBENGINE_DISABLE_SANDBOX", "1")
    if os.environ.get("WAYLAND_DISPLAY") or os.environ.get("QT_QPA_PLATFORM"):
        return True
    import ctypes
    try:
        import PyQt6
        ctypes.CDLL(str(Path(PyQt6.__file__).parent / "Qt6" / "plugins" / "platforms" / "libqxcb.so"))
        return True
    except (ImportError, OSError) as e:
        print(f"window: Qt cannot use this display: {e}", file=sys.stderr)
        return False


def open_window(url: str, title: str = "Filing Sherlock") -> bool:
    """Shows the page in the app's own window until it is closed. False if no window can be shown here."""
    try:
        import webview
    except Exception as e:  # not installed, or its GUI bindings are missing
        print(f"window: {type(e).__name__}: {e}", file=sys.stderr)
        return False
    if sys.platform.startswith("linux") and not _linux_ok():
        print("window: no display or web view on this system", file=sys.stderr)
        return False
    if sys.platform == "win32":
        try:
            from webview.platforms import winforms
        except Exception as e:
            print(f"window: {type(e).__name__}: {e}", file=sys.stderr)
            return False
        if winforms.renderer != "edgechromium":       # without WebView2 the fallback is Internet Explorer: no
            print("window: Microsoft Edge WebView2 is not installed", file=sys.stderr)
            return False
    bridge = Bridge(url)
    try:
        webview.settings["ALLOW_DOWNLOADS"] = True
        webview.settings["DRAG_REGION_DIRECT_TARGET_ONLY"] = True     # a click on a button in the top bar is a click
        win = webview.create_window(title, url, js_api=bridge, width=1440, height=920, min_size=(960, 640),
                                    background_color="#0a0f15", text_select=True, zoomable=True)
        bridge._window = win
        HOME.mkdir(parents=True, exist_ok=True)
        # cookies and local storage kept (interface language, theme)
        webview.start(private_mode=False, storage_path=str(HOME / "webview"), icon=str(ICON) if ICON.exists() else None)
    except Exception as e:
        print(f"window: {type(e).__name__}: {e}", file=sys.stderr)
        return False
    return True

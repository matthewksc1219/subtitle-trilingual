#!/usr/bin/env python3
"""Browser test + screenshots (mobile/tablet/desktop), overflow + flow check."""
import pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "index.html").as_uri()
SHOTS = ROOT / "docs" / "screenshots"
SHOTS.mkdir(parents=True, exist_ok=True)
fails = []

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, w, h in [("mobile", 390, 844), ("tablet", 820, 1180), ("desktop", 1280, 900)]:
        page = b.new_page(viewport={"width": w, "height": h})
        errors = []
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.goto(URL)
        page.click("#sampleBtn")
        page.wait_for_selector(".cue")
        cues = page.locator(".cue").count()
        if cues != 3:
            fails.append(f"{name}: expected 3 cues got {cues}")
        # output 簡體 + apply
        page.click('[data-out="hans"]')
        page.click("#applyBtn")
        first = page.locator(".cue textarea").first.input_value()
        if "欢迎" not in first:
            fails.append(f"{name}: hans conversion missing, got {first!r}")
        # check button
        page.click("#checkBtn")
        # language switch to English then back
        page.select_option("#langSel", "en")
        if "Import" not in page.locator("#s1").inner_text():
            fails.append(f"{name}: english UI not applied")
        page.select_option("#langSel", "zh-Hant")
        # advanced mode shows batch
        page.select_option("#modeSel", "advanced")
        if not page.locator("#batchPickBtn").is_visible():
            fails.append(f"{name}: advanced batch not visible")
        page.select_option("#modeSel", "simple")
        overflow = page.evaluate("document.documentElement.scrollWidth - document.documentElement.clientWidth")
        if overflow > 1:
            fails.append(f"{name}: horizontal overflow {overflow}px")
        if errors:
            fails.append(f"{name}: page errors {errors}")
        page.screenshot(path=str(SHOTS / f"{name}.png"), full_page=False)
        print(name, "cues", cues, "overflow", overflow, "errors", errors)
        page.close()
    b.close()

if fails:
    print("FAIL"); [print(" -", f) for f in fails]; sys.exit(1)
print("BROWSER TEST PASS")

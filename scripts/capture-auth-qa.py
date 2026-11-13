import json
import os
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

base_url = os.environ.get("WORKSPACE_TEST_BASE_URL", "http://localhost:3131")
output = Path(os.environ.get("WORKSPACE_QA_OUTPUT", "review/dashboard-visual-redesign")).resolve()
screenshots = output / "screenshots"
screenshots.mkdir(parents=True, exist_ok=True)
routes = [("login", "/login"), ("registration", "/register"), ("admin-login", "/admin/login"), ("forgot-password", "/forgot-password"), ("reset-password", "/reset-password")]
results = []

with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True)
    for route_name, route in routes:
        for width, height, label in [(1440, 1000, "desktop-1440"), (390, 844, "mobile-390")]:
            page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            response = page.goto(base_url + route, wait_until="networkidle", timeout=60000)
            page.evaluate("document.fonts.ready")
            page.add_style_tag(content="nextjs-portal{display:none!important}")
            path = screenshots / f"auth-{route_name}-{label}.png"
            page.screenshot(path=str(path), full_page=True, animations="disabled")
            dimensions = page.evaluate("""() => ({innerWidth, clientWidth: document.documentElement.clientWidth, documentWidth: document.documentElement.scrollWidth, bodyWidth: document.body.scrollWidth, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1})""")
            results.append({"route": route, "viewport": f"{width}x{height}", "status": response.status if response else None, "dimensions": dimensions, "pageErrors": errors, "screenshot": str(path.relative_to(output))})
            page.close()
    browser.close()

report_path = output / "auth-qa-results.json"
report_path.write_text(json.dumps({"title": "Authentication screen visual QA", "generatedAt": time.strftime("%Y-%m-%d %H:%M:%S %Z"), "browser": "Playwright isolated Chromium", "routes": results}, indent=2), encoding="utf-8")
print(json.dumps({"screenshots": len(results), "horizontalOverflowCount": sum(row["dimensions"]["overflow"] for row in results), "errors": [error for row in results for error in row["pageErrors"]]}, indent=2))

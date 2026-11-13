import json
import os
import re
import sys
import time
from pathlib import Path

from playwright.sync_api import sync_playwright


BASE_URL = os.environ.get("WORKSPACE_TEST_BASE_URL", "http://localhost:3127")
OUTPUT = Path(os.environ.get("WORKSPACE_QA_OUTPUT", str(Path(__file__).resolve().parents[1] / "review" / "dashboard-quality-review"))).resolve()
SCREENSHOTS = OUTPUT / "screenshots"
WIDTHS = [(1440, 1000, "desktop-1440"), (390, 844, "mobile-390")]

required = ["WORKSPACE_QA_MEMBER_EMAIL", "WORKSPACE_QA_ADMIN_EMAIL", "WORKSPACE_QA_PASSWORD", "WORKSPACE_QA_MEMBER_ID", "WORKSPACE_QA_APPLICATION_ID", "WORKSPACE_QA_STORY_ID"]
missing = [key for key in required if not os.environ.get(key)]
if missing:
    raise SystemExit("Missing local QA fixture environment values: " + ", ".join(missing))

member_id = os.environ["WORKSPACE_QA_MEMBER_ID"]
application_id = os.environ["WORKSPACE_QA_APPLICATION_ID"]
story_id = os.environ["WORKSPACE_QA_STORY_ID"]
routes = {
    "admin": [
        ("overview", "/admin"),
        ("professionals", "/admin/professionals"),
        ("professional-detail", f"/admin/professionals/{member_id}"),
        ("applications", "/admin/applications"),
        ("application-detail", f"/admin/applications/{application_id}"),
        ("public-profiles", "/admin/public-profiles"),
        ("profile-editor", f"/admin/public-profiles/{member_id}"),
        ("profile-preview", f"/admin/public-profiles/{member_id}/preview"),
        ("stories", "/admin/stories"),
        ("story-editor", f"/admin/stories/{story_id}"),
        ("settings", "/admin/settings"),
    ],
    "member": [
        ("overview", "/dashboard"),
        ("profile", "/dashboard/profile"),
        ("portfolio", "/dashboard/portfolio"),
        ("application", "/dashboard/application"),
        ("messages", "/dashboard/messages"),
        ("settings", "/dashboard/settings"),
    ],
}

results = []
console_errors = []
page_errors = []
SCREENSHOTS.mkdir(parents=True, exist_ok=True)


def sign_in(page, mode, email):
    login_path = "/admin/login" if mode == "admin" else "/login"
    button = "Sign in to Admin" if mode == "admin" else "Sign in"
    page.goto(BASE_URL + login_path, wait_until="domcontentloaded")
    page.get_by_label("Email address").fill(email)
    page.get_by_label("Password").fill(os.environ["WORKSPACE_QA_PASSWORD"])
    page.get_by_role("button", name=re.compile(button)).click()
    page.wait_for_url("**/admin" if mode == "admin" else "**/dashboard", timeout=20000)


def route_metrics(page):
    return page.evaluate("""() => {
      const rect = selector => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const box = element.getBoundingClientRect();
        return {left: Math.round(box.left), right: Math.round(box.right), width: Math.round(box.width), scrollWidth: element.scrollWidth, clientWidth: element.clientWidth};
      };
      const overflowers = [...document.querySelectorAll('body *')].filter(el => {
        const b = el.getBoundingClientRect();
        const css = getComputedStyle(el);
        if (b.width < 1 || b.height < 1 || b.right <= innerWidth + 1) return false;
        if (['fixed','absolute'].includes(css.position) && !el.closest('.workspace-content')) return false;
        return !el.closest('.workspace-table-wrap');
      }).slice(0, 12).map(el => ({tag: el.tagName.toLowerCase(), className: typeof el.className === 'string' ? el.className.slice(0,100) : '', right: Math.round(el.getBoundingClientRect().right), width: Math.round(el.getBoundingClientRect().width), text: (el.innerText || '').slice(0,70)}));
      return {
        innerWidth,
        clientWidth: document.documentElement.clientWidth,
        documentScrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
        horizontalOverflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
        root: rect('.workspace-shell'), sidebar: rect('.workspace-sidebar'), main: rect('.workspace-main'),
        header: rect('.workspace-topbar'), content: rect('.workspace-content'), footer: rect('.workspace-footer'),
        overflowingElements: overflowers,
      };
    }""")


def capture_group(browser, mode, email):
    context = browser.new_context(viewport={"width": 1440, "height": 1000}, device_scale_factor=1, is_mobile=False)
    page = context.new_page()
    page.on("console", lambda message: console_errors.append({"mode": mode, "type": message.type, "text": message.text[:300]}) if message.type == "error" else None)
    page.on("pageerror", lambda error: page_errors.append({"mode": mode, "text": str(error)[:500]}))
    sign_in(page, mode, email)
    for route_name, path in routes[mode]:
        for width, height, label in WIDTHS:
            page.set_viewport_size({"width": width, "height": height})
            response = page.goto(BASE_URL + path, wait_until="domcontentloaded", timeout=60000)
            page.locator("#workspace-main").wait_for(state="visible", timeout=30000)
            page.evaluate("document.fonts.ready")
            page.add_style_tag(content="nextjs-portal{display:none!important}")
            # Keep media previews visually legible when a workflow fixture contains only a 1px upload.
            # These are unsaved client-side preview choices; they do not mutate QA or production records.
            if mode == "admin" and route_name == "profile-editor":
                page.get_by_label("Member-supplied image").select_option(label="Use the neutral illustration")
            if mode == "admin" and route_name == "story-editor":
                remove_cover = page.get_by_role("button", name="Remove selected cover")
                if remove_cover.is_visible():
                    remove_cover.click()
            time.sleep(0.15)
            actual_path = re.sub(r"/$", "", re.sub(r"^http://localhost:\d+", "", page.url)) or "/"
            metrics = route_metrics(page)
            title = page.title()
            file_name = f"{mode}-{route_name}-{label}.png"
            page.screenshot(path=str(SCREENSHOTS / file_name), full_page=True, animations="disabled")
            results.append({
                "role": mode,
                "route": path,
                "viewport": f"{width}x{height}",
                "httpStatus": response.status if response else None,
                "renderedPath": actual_path,
                "title": title,
                "horizontalOverflow": metrics["horizontalOverflow"],
                "metrics": metrics,
                "screenshot": f"screenshots/{file_name}",
            })

            if width == 390 and route_name == "overview":
                menu = page.locator(".workspace-mobile-menu")
                menu.locator("summary").click()
                is_open = menu.evaluate("element => element.open")
                nav_visible = menu.locator("nav").is_visible()
                link_boxes = menu.locator("nav a").evaluate_all("items => items.map(a => { const r=a.getBoundingClientRect(); return {text:a.innerText.trim(),left:Math.round(r.left),right:Math.round(r.right)}; })")
                menu_path = path
                target = "/admin/professionals" if mode == "admin" else "/dashboard/profile"
                menu.locator(f"a[href='{target}']").click()
                page.wait_for_url("**" + target, timeout=10000)
                results.append({
                    "role": mode,
                    "interaction": "mobile-menu-navigation",
                    "source": menu_path,
                    "target": target,
                    "detailsOpen": is_open,
                    "menuVisible": nav_visible,
                    "links": link_boxes,
                    "passed": is_open and nav_visible and page.url.endswith(target) and all(0 <= item["left"] and item["right"] <= width for item in link_boxes),
                })
    context.close()


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(headless=True)
    capture_group(browser, "admin", os.environ["WORKSPACE_QA_ADMIN_EMAIL"])
    capture_group(browser, "member", os.environ["WORKSPACE_QA_MEMBER_EMAIL"])
    browser.close()

report = {
    "title": "Who's Who Pakistan dashboard visual QA",
    "generatedAt": time.strftime("%Y-%m-%d %H:%M:%S %Z"),
    "baseUrl": BASE_URL,
    "environment": "Isolated local SQLite QA database; fictional example.test identities; no production database access.",
    "browser": "Playwright Python 1.63.0 / isolated headless Chromium",
    "viewports": ["1440x1000 desktop", "390x844 mobile"],
    "routeScreenshotCount": sum(1 for row in results if "screenshot" in row),
    "routeCount": len(routes["admin"]) + len(routes["member"]),
    "horizontalOverflowCount": sum(1 for row in results if row.get("horizontalOverflow")),
    "navigationChecks": [row for row in results if row.get("interaction")],
    "browserErrors": console_errors,
    "pageErrors": page_errors,
    "routes": [row for row in results if "screenshot" in row],
}
(OUTPUT / "qa-results.json").write_text(json.dumps(report, indent=2), encoding="utf-8")
print(json.dumps({key: report[key] for key in ["routeScreenshotCount", "routeCount", "horizontalOverflowCount", "browserErrors", "pageErrors", "navigationChecks"]}, indent=2))
sys.exit(1 if report["horizontalOverflowCount"] or console_errors or page_errors or not all(row.get("passed") for row in report["navigationChecks"]) else 0)

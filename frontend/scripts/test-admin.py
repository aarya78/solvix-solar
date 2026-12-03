"""Admin browser integration checks against backend/tests/browser-server.ts.

Requires a running frontend and the disposable test API on 127.0.0.1:4012.
Set ADMIN_TEST_URL for the frontend origin (default http://localhost:5173).
API requests are forwarded to the real Express app + disposable PostgreSQL;
no production API or database is used. Optional ADMIN_TEST_SCREENSHOT_DIR.
"""
import json
import os
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get("ADMIN_TEST_URL", "http://localhost:5173").rstrip("/")
API = "http://127.0.0.1:4012"
SCREENSHOTS = os.environ.get("ADMIN_TEST_SCREENSHOT_DIR")

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 1050}, reduced_motion="reduce")
    page.set_default_timeout(15000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def route_request(route):
        parsed = urlparse(route.request.url)
        if parsed.path.startswith("/api/"):
            response = route.fetch(url=API + parsed.path + ("?" + parsed.query if parsed.query else ""), timeout=15000)
            print(route.request.method, parsed.path, response.status)
            route.fulfill(response=response)
        elif parsed.hostname not in ("localhost", "127.0.0.1"):
            route.abort()
        else:
            route.continue_()

    page.route("**/*", route_request)

    def screenshot(name):
        if SCREENSHOTS:
            Path(SCREENSHOTS).mkdir(parents=True, exist_ok=True)
            page.screenshot(path=str(Path(SCREENSHOTS) / name), full_page=True)

    def login(email="admin@example.test", password="Test-only-password-123!"):
        page.get_by_label("Work email").fill(email)
        page.get_by_label("Password", exact=True).fill(password)
        page.get_by_role("button", name="Sign in", exact=True).click()

    def navigate(path):
        page.goto(BASE + path)
        page.wait_for_load_state("networkidle")

    try:
        navigate("/admin")
        print("Login inputs:", page.locator("input").evaluate_all("inputs => inputs.map(i => i.id)"))
        expect(page.get_by_role("heading", name="Sign in to your workspace")).to_be_visible()
        screenshot("admin-login.png")
        login(password="incorrect")
        expect(page.get_by_role("alert")).to_contain_text("incorrect")
        login()
        expect(page.get_by_role("heading", name="Operations overview", exact=True)).to_be_visible()
        expect(page.get_by_text("25 total requests in the database", exact=True)).to_be_visible()
        # Reproduce the overflowing Windows sidebar at a short/zoomed viewport.
        page.set_viewport_size({"width": 1440, "height": 650})
        page.evaluate("document.documentElement.style.fontSize = '20px'")
        navigation = page.locator('[data-slot="sidebar-content"]')
        expect(navigation).to_have_css("scrollbar-width", "none")
        assert navigation.evaluate("nav => nav.scrollHeight > nav.clientHeight")
        navigation.get_by_role("link", name="Team & access", exact=True).focus()
        assert navigation.evaluate("nav => nav.scrollTop > 0"), "Lower sidebar links must stay keyboard-accessible"
        navigation.evaluate("nav => nav.scrollTop = 0")
        page.evaluate("document.documentElement.style.removeProperty('font-size')")
        page.set_viewport_size({"width": 1440, "height": 1050})
        trigger = page.get_by_role("button", name="Toggle Sidebar", exact=True)
        expect(trigger).to_have_attribute("aria-expanded", "true")
        trigger.click()
        expect(trigger).to_have_attribute("aria-expanded", "false")
        expect(page.locator('[data-slot="sidebar-gap"]')).to_have_css("width", "0px")
        trigger.click()
        expect(trigger).to_have_attribute("aria-expanded", "true")
        page.keyboard.press("Control+b")
        expect(trigger).to_have_attribute("aria-expanded", "false")
        page.keyboard.press("Control+b")
        expect(trigger).to_have_attribute("aria-expanded", "true")
        screenshot("admin-overview.png")

        page.get_by_role("link", name="Request inbox", exact=True).click()
        expect(page.get_by_role("heading", name="Request inbox", exact=True)).to_be_visible()
        page.get_by_role("button", name="Next", exact=True).click()
        expect(page.get_by_text("Page 2 of 2", exact=True)).to_be_visible()
        page.get_by_role("searchbox").count()  # Search uses shadcn Input with an explicit name.
        page.get_by_label("Search requests").fill("Aarav")
        page.get_by_role("button", name="Search", exact=True).click()
        page.get_by_role("button", name="Aarav Mehta", exact=True).click()
        dialog = page.get_by_role("dialog")
        expect(dialog).to_contain_text("SVX-TEST-001")
        page.get_by_role("combobox", name="Request status", exact=True).click()
        page.get_by_role("option", name="Scheduled", exact=True).click()
        page.get_by_role("button", name="Save status", exact=True).click()
        expect(dialog).not_to_be_visible()
        expect(page.get_by_role("table")).to_contain_text("scheduled")
        with page.expect_download() as download:
            page.get_by_role("button", name="Export this page", exact=True).click()
        assert download.value.suggested_filename.endswith(".csv")
        screenshot("admin-inbox.png")

        page.get_by_role("link", name="Content library", exact=True).click()
        page.get_by_label("Search content", exact=True).fill("site.settings")
        page.get_by_role("button", name="Create draft", exact=True).click()
        page.get_by_role("textbox", name="Name", exact=True).fill("First version")
        page.get_by_role("button", name="Save draft", exact=True).click()
        expect(page.get_by_role("dialog")).not_to_be_visible()
        page.get_by_role("button", name="Edit block", exact=True).click()
        page.get_by_role("textbox", name="Name", exact=True).fill("Second version")
        page.get_by_role("button", name="Save draft", exact=True).click()
        expect(page.get_by_role("dialog")).not_to_be_visible()
        page.get_by_role("button", name="Edit block", exact=True).click()
        page.get_by_role("button", name="Preview", exact=True).first.click()
        expect(page.get_by_role("textbox", name="Name", exact=True)).to_have_value("First version")
        page.get_by_role("button", name="Save draft", exact=True).click()
        expect(page.get_by_role("dialog")).not_to_be_visible()

        navigate("/admin/news")
        page.get_by_role("button", name="Add news item", exact=True).click()
        dialog = page.get_by_role("dialog")
        dialog.get_by_label("Headline", exact=True).fill("Browser news headline")
        dialog.get_by_label("Article URL", exact=True).fill("https://example.test/browser-news")
        dialog.get_by_label("Source / publisher", exact=True).fill("Test Publisher")
        dialog.get_by_label("Publication date (UTC)", exact=True).click()
        calendar = page.locator('[data-slot="calendar"]')
        expect(calendar).to_be_visible()
        calendar.locator("button[data-day]").nth(10).click()
        published_date = page.locator('input[name="publishedDate"]').input_value()
        dialog.get_by_role("button", name="Save news item", exact=True).click()
        expect(page.get_by_role("dialog")).not_to_be_visible()
        expect(page.get_by_role("table")).to_contain_text("Browser news headline")
        page.get_by_role("button", name="Edit record 1", exact=True).click()
        dialog = page.get_by_role("dialog")
        expect(dialog.get_by_label("Headline", exact=True)).to_have_value("Browser news headline")
        expect(dialog.locator('input[name="publishedDate"]')).to_have_value(published_date)
        dialog.get_by_label("Headline", exact=True).fill("Updated browser headline")
        dialog.get_by_role("checkbox", name="Active in the news cache", exact=True).uncheck()
        dialog.get_by_role("button", name="Save news item", exact=True).click()
        expect(page.get_by_role("dialog")).not_to_be_visible()
        expect(page.get_by_role("table")).to_contain_text("Updated browser headline")
        expect(page.get_by_role("table")).to_contain_text("false")
        page.get_by_role("button", name="Add news item", exact=True).click()
        dialog = page.get_by_role("dialog")
        dialog.get_by_label("Headline", exact=True).fill("Duplicate headline")
        dialog.get_by_label("Article URL", exact=True).fill("https://example.test/browser-news")
        dialog.get_by_role("button", name="Save news item", exact=True).click()
        expect(dialog.get_by_role("alert")).to_contain_text("already exists")
        dialog.get_by_role("button", name="Cancel", exact=True).click()

        navigate("/admin/calculator")
        page.get_by_role("button", name="Add calculation", exact=True).click()
        dialog = page.get_by_role("dialog")
        dialog.get_by_label("Inputs (JSON)", exact=True).fill("{")
        dialog.get_by_role("button", name="Save calculation", exact=True).click()
        expect(dialog.get_by_role("alert")).to_contain_text("valid JSON")
        dialog.get_by_label("Inputs (JSON)", exact=True).fill("[]")
        dialog.get_by_role("button", name="Save calculation", exact=True).click()
        expect(dialog.get_by_role("alert")).to_contain_text("JSON object")
        dialog.get_by_label("Inputs (JSON)", exact=True).fill('{"loadKw":2,"hours":4}')
        dialog.get_by_label("Results (JSON)", exact=True).fill('{"capacityKwh":10}')
        dialog.get_by_label("Calculator type", exact=True).click()
        page.get_by_role("option", name="battery", exact=True).click()
        dialog.get_by_role("button", name="Save calculation", exact=True).click()
        expect(page.get_by_role("dialog")).not_to_be_visible()
        expect(page.get_by_role("table")).to_contain_text("battery")
        page.get_by_role("button", name="Edit record 1", exact=True).click()
        dialog = page.get_by_role("dialog")
        expect(dialog.get_by_label("Results (JSON)", exact=True)).to_contain_text("10")
        dialog.get_by_label("Results (JSON)", exact=True).fill('{"capacityKwh":20}')
        dialog.get_by_role("button", name="Save calculation", exact=True).click()
        expect(page.get_by_role("dialog")).not_to_be_visible()
        page.get_by_role("button", name="Inspect record 1", exact=True).click()
        expect(page.get_by_role("dialog").locator("pre")).to_contain_text('"capacityKwh": 20')
        page.get_by_role("button", name="Close", exact=True).click()

        navigate("/admin/team")
        expect(page.get_by_role("table")).to_contain_text("Operations Admin")
        page.get_by_role("button", name="Add admin user", exact=True).click()
        dialog = page.get_by_role("dialog")
        dialog.get_by_label("Full name", exact=True).fill("Additional Admin")
        dialog.get_by_label("Email address", exact=True).fill("additional@example.test")
        dialog.get_by_label("Password", exact=True).fill("short")
        dialog.get_by_role("button", name="Add admin user", exact=True).click()
        expect(dialog).to_be_visible()
        assert not dialog.get_by_label("Password", exact=True).evaluate("input => input.checkValidity()")
        dialog.get_by_label("Password", exact=True).fill("Additional-admin-password!")
        dialog.get_by_role("button", name="Add admin user", exact=True).click()
        expect(dialog).not_to_be_visible()
        expect(page.get_by_role("table")).to_contain_text("additional@example.test")
        page.get_by_role("button", name="Add admin user", exact=True).click()
        dialog = page.get_by_role("dialog")
        expect(dialog.get_by_label("Password", exact=True)).to_have_value("")
        dialog.get_by_label("Full name", exact=True).fill("Duplicate Admin")
        dialog.get_by_label("Email address", exact=True).fill("additional@example.test")
        dialog.get_by_label("Password", exact=True).fill("Additional-admin-password!")
        dialog.get_by_role("button", name="Add admin user", exact=True).click()
        expect(dialog.get_by_role("alert")).to_contain_text("already exists")
        dialog.get_by_role("button", name="Cancel", exact=True).click()
        # Public form -> real API insert -> admin inbox proves the full data path.
        navigate("/contact")
        contact = page.locator("#contact")
        contact.get_by_label("Your name", exact=False).fill("Browser Integration Customer")
        contact.get_by_label("Phone", exact=False).fill("9876543210")
        contact.get_by_role("button", name="Send enquiry", exact=True).click()
        expect(contact).to_contain_text("Your enquiry has been saved.")
        navigate("/admin/requests?search=Browser%20Integration")
        expect(page.get_by_role("table")).to_contain_text("Browser Integration Customer")
        page.get_by_role("button", name="Browser Integration Customer", exact=True).click()
        page.get_by_role("combobox", name="Request status", exact=True).click()
        page.get_by_role("option", name="Contacted", exact=True).click()
        page.get_by_role("button", name="Save status", exact=True).click()
        expect(page.get_by_role("dialog")).not_to_be_visible()

        page.set_viewport_size({"width": 390, "height": 844})
        navigate("/admin")
        expect(page.get_by_role("heading", name="Operations overview", exact=True)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "Mobile layout overflows"
        screenshot("admin-mobile.png")
        page.get_by_role("button", name="Toggle Sidebar", exact=True).click()
        page.get_by_role("link", name="Request inbox", exact=True).click()
        expect(page.get_by_role("heading", name="Request inbox", exact=True)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth"), "Mobile inbox overflows"
        page.get_by_role("button", name="Toggle Sidebar", exact=True).click()
        page.get_by_role("button", name="Sign out", exact=True).click()
        expect(page.get_by_role("heading", name="Sign in to your workspace")).to_be_visible()
        login(email="additional@example.test", password="Additional-admin-password!")
        expect(page.get_by_role("heading", name="Request inbox", exact=True)).to_be_visible()
        page.get_by_role("button", name="Toggle Sidebar", exact=True).click()
        page.get_by_role("button", name="Sign out", exact=True).click()
        expect(page.get_by_role("heading", name="Sign in to your workspace")).to_be_visible()
        login(email="editor@example.test")
        expect(page.get_by_role("heading", name="Request inbox", exact=True)).to_be_visible()
        page.get_by_role("button", name="Toggle Sidebar", exact=True).click()
        expect(page.get_by_role("link", name="Team & access", exact=True)).to_have_count(0)
        page.get_by_role("link", name="Content library", exact=True).click()
        expect(page.get_by_role("button", name="Create draft", exact=True)).to_have_count(0)
        expect(page.get_by_role("button", name="Edit block", exact=True)).to_have_count(0)
        expect(page.get_by_role("heading", name="Site · Settings", exact=True)).to_be_visible()
        navigate("/admin/news")
        expect(page.get_by_role("table")).to_contain_text("Updated browser headline")
        expect(page.get_by_role("button", name="Add news item", exact=True)).to_have_count(0)
        expect(page.get_by_role("button", name="Edit record 1", exact=True)).to_have_count(0)
        navigate("/admin/calculator")
        expect(page.get_by_role("table")).to_contain_text("battery")
        expect(page.get_by_role("button", name="Add calculation", exact=True)).to_have_count(0)
        expect(page.get_by_role("button", name="Edit record 1", exact=True)).to_have_count(0)
        page.context.clear_cookies()
        page.get_by_role("button", name="Refresh workspace", exact=True).click()
        expect(page.get_by_role("heading", name="Sign in to your workspace")).to_be_visible()
        assert not errors, errors
        print(json.dumps({"result": "PASS", "checks": ["login and rejection", "database overview", "pagination and search", "status persistence", "CSV export", "content editing and restore", "public submission to admin inbox", "mobile navigation", "editor permissions", "expired session", "create admin and sign in", "duplicate admin error", "password validation and clearing", "news add/edit/date/duplicate", "calculator add/edit/JSON validation", "read-only resource access for editors"]}))
    finally:
        browser.close()
        try:
            urlopen(Request(API + "/__test__/stop", method="POST"), timeout=5).close()
        except Exception:
            pass

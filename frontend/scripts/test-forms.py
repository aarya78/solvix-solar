"""Browser checks with mocked API responses (requires Python Playwright).

Run against a running frontend:
    python scripts/test-forms.py
Optionally set FORM_TEST_URL to override http://127.0.0.1:5173.
No submissions are sent to a real backend.
"""

import json
import os
import re
from urllib.parse import urlparse
from pathlib import Path

from playwright.sync_api import expect, sync_playwright


with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={"width": 1280, "height": 900}, reduced_motion="reduce", timezone_id="Asia/Kolkata")
    page = context.new_page()
    page_errors = []
    page.on("pageerror", lambda error: page_errors.append(str(error)))
    requests = []
    held = []
    mode = {"value": "success"}
    screenshot_dir = os.environ.get("FORM_TEST_SCREENSHOT_DIR")

    def screenshot(name, locator):
        if screenshot_dir:
            Path(screenshot_dir).mkdir(parents=True, exist_ok=True)
            locator.screenshot(path=str(Path(screenshot_dir) / name))
    paths = {
        "/api/service-requests": "SVX",
        "/api/investor-requests": "MTG",
        "/api/enquiries": "ENQ",
    }

    def respond(route):
        parsed = urlparse(route.request.url)
        if parsed.path in paths:
            requests.append((parsed.path, route.request.post_data_json))
            if mode["value"] == "hold":
                held.append(route)
                return
            if mode["value"] == "fail":
                route.fulfill(status=503, json={"error": "Could not save your request. Please try again."})
            else:
                route.fulfill(status=201, json={
                    "ok": True, "ref": f"{paths[parsed.path]}-261129-ABC1234567",
                    "createdAt": "2026-11-29T12:00:00.000Z",
                })
        elif parsed.hostname not in ("localhost", "127.0.0.1"):
            route.abort()
        else:
            route.continue_()

    page.context.route("**/*", respond)
    try:
        page.goto(os.environ.get("FORM_TEST_URL", "http://127.0.0.1:5173"))
        page.wait_for_load_state("networkidle")
        home_page = page
        contact_page = page.context.new_page()
        contact_page.on("pageerror", lambda error: page_errors.append(str(error)))
        contact_page.emulate_media(reduced_motion="reduce")
        contact_page.goto(os.environ.get("FORM_TEST_URL", "http://127.0.0.1:5173") + "/contact")
        contact_page.wait_for_load_state("networkidle")
        form_sections = page.locator("section").evaluate_all(
            "sections => sections.filter(s => s.querySelector('form')).map(s => s.id)"
        )
        print("Rendered form sections:", form_sections)
        assert all(section in form_sections for section in ("service-request", "investors"))
        assert 'contact' not in form_sections
        expect(contact_page.locator('#contact')).to_have_count(1)

        def select_option(trigger_id, option):
            page.locator(f"#{trigger_id}").click()
            page.get_by_role("option", name=option, exact=True).click()
            expect(page.locator(f"#{trigger_id}")).to_contain_text(option)

        def choose_date(trigger_id, name):
            page.locator(f"#{trigger_id}").click()
            calendar = page.locator('[data-slot="calendar"]')
            expect(calendar).to_be_visible()
            day = calendar.locator("button[data-day]").nth(10)
            # Compare the chosen local date to the hidden API value. This runs
            # in Asia/Kolkata to catch accidental UTC conversion regressions.
            expected = day.evaluate("""button => {
                const date = new Date(button.dataset.day)
                return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
            }""")
            day.click()
            expect(calendar).not_to_be_visible()
            expect(page.locator(f'input[type="hidden"][name="{name}"]')).to_have_value(expected)
            return expected

        # Real shadcn popup interactions, not native select_option shortcuts.
        select_option("sr-urgency", "Urgent (within 24 hours)")
        select_option("iv-mode", "Phone call")
        select_option("iv-area", "Solar EPC")
        page = contact_page
        select_option("c-interest", "Software, dashboards & IT")
        page = home_page
        service_date = choose_date("sr-visitDate", "visitDate")
        choose_date("iv-date", "date")
        page.locator("#iv-date").click()
        page.get_by_role("button", name="Clear date", exact=True).click()
        expect(page.locator('input[type="hidden"][name="date"]')).to_have_value("")
        investor_date = choose_date("iv-date", "date")
        screenshot("service-form-desktop.png", page.locator("#service-request"))
        assert len(requests) == 0, "Dropdown and calendar buttons must not submit forms"

        for section_id, name_id, phone_id, prefix in [
            ("service-request", "sr-name", "sr-phone", "SVX"),
            ("investors", "iv-name", "iv-phone", "MTG"),
            ("contact", "c-name", "c-phone", "ENQ"),
        ]:
            page = contact_page if section_id == "contact" else home_page
            section = page.locator(f"#{section_id}")
            section.locator(f"#{name_id}").fill("Browser Test")
            section.locator(f"#{phone_id}").fill("9876543210")
            button = section.locator('button[type="submit"]')
            mode["value"] = "hold"
            button.click()
            expect(button).to_be_disabled()
            expect(section.locator("form")).to_have_attribute("aria-busy", "true")
            expect(button.locator('svg[aria-label="Loading"]')).to_be_visible()
            for trigger in section.get_by_role("combobox").all():
                expect(trigger).to_be_disabled()
            if section_id != "contact":
                expect(section.locator("#sr-visitDate" if section_id == "service-request" else "#iv-date")).to_be_disabled()
            assert len(held) == 1
            held.pop().fulfill(status=201, json={
                "ok": True, "ref": f"{prefix}-261129-ABC1234567",
                "createdAt": "2026-11-29T12:00:00.000Z",
            })
            expect(section.get_by_text(f"Reference {prefix}-261129-ABC1234567", exact=False)).to_be_visible()
            expect(button).to_be_enabled()
            toast_title = {"SVX": "Service request saved", "MTG": "Meeting request saved", "ENQ": "Enquiry saved"}[prefix]
            expect(page.locator('[data-sonner-toast]').get_by_text(toast_title, exact=True)).to_be_visible()
            assert len(page.context.pages) == 2, "Submission should not open an automatic popup"

        assert requests[0][1]["details"]["issue"] == "Low generation"
        assert requests[0][1]["urgency"] == "Urgent (within 24 hours)"
        assert requests[0][1]["preferredDate"] == service_date
        assert requests[1][1]["ticketSize"] == "Prefer to discuss"
        assert requests[1][1]["meetingMode"] == "Phone call"
        assert requests[1][1]["areaOfInterest"] == "Solar EPC"
        assert requests[1][1]["preferredDate"] == investor_date
        assert requests[2][1]["interest"] == "Software, dashboards & IT"
        assert all("ref" not in payload for _, payload in requests)

        # Errors must not leave a stale saved state or clear the user's input.
        mode["value"] = "fail"
        for section_id, name_id in [("service-request", "sr-name"), ("investors", "iv-name"), ("contact", "c-name")]:
            page = contact_page if section_id == "contact" else home_page
            section = page.locator(f"#{section_id}")
            section.locator('button[type="submit"]').click()
            expect(section.get_by_text("Could not save your request. Please try again.", exact=True)).to_be_visible()
            expect(section.locator(f"#{name_id}")).to_have_value("Browser Test")
            expect(section.get_by_text(re.compile(r"(?:SVX|MTG|ENQ)-261129-ABC1234567"))).to_have_count(0)
        expect(page.locator('[data-sonner-toast]').get_by_text("Enquiry not saved", exact=True)).to_be_visible()

        page = home_page
        select_option("iv-type", "Strategic partner / company")
        expect(page.locator("#iv-ticket")).to_have_count(0)

        # A failed request remains retryable, including at a mobile viewport.
        page.set_viewport_size({"width": 390, "height": 844})
        contact_page.set_viewport_size({"width": 390, "height": 844})
        page = contact_page
        select_option("c-interest", "Tyre-recovered carbon, oil or steel (GreenCarb)")
        for section_id in ("service-request", "investors", "contact"):
            page = contact_page if section_id == "contact" else home_page
            form_bounds = page.locator(f"#{section_id} form").bounding_box()
            assert form_bounds["x"] >= 0 and form_bounds["x"] + form_bounds["width"] <= 391, (section_id, form_bounds)
        # Date popup must stay within the mobile viewport and close on Escape.
        page = home_page
        page.locator("#iv-date").click()
        popup = page.locator('[data-slot="popover-content"]')
        expect(popup).to_be_visible()
        bounds = popup.bounding_box()
        assert bounds["x"] >= 0 and bounds["x"] + bounds["width"] <= 391
        page.keyboard.press("Escape")
        mode["value"] = "success"
        page = contact_page
        contact = page.locator("#contact")
        contact.locator('button[type="submit"]').click()
        expect(contact.get_by_text("Your enquiry has been saved.", exact=False)).to_be_visible()
        href = contact.get_by_role("link", name="Follow up on WhatsApp").get_attribute("href")
        assert "ENQ-261129-ABC1234567" in href
        screenshot("contact-form-mobile.png", contact)
        page = home_page
        investor_section = page.locator("#investors")
        investor_section.locator('button[type="submit"]').click()
        expect(investor_section.get_by_text("Reference MTG-261129-ABC1234567", exact=False)).to_be_visible()
        assert requests[-1][1]["ticketSize"] is None
        assert not page_errors, page_errors
        print(json.dumps({"result": "PASS", "requests": len(requests), "checks": [
            "all forms save", "pending controls disabled", "server reference displayed",
            "default service answers sent", "no automatic popup", "errors retain input",
            "no stale success", "mobile retry and WhatsApp link",
            "shadcn selects", "calendar date and clear", "local timezone preserved",
            "success and error toasts", "spinners", "mobile calendar bounds", "conditional investor field",
        ]}))
    finally:
        browser.close()

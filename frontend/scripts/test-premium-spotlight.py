"""Premium spotlight follows the pointer without changing plan links or layout."""
import os
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('SPOTLIGHT_TEST_URL', 'http://localhost:5173')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for preference in ('no-preference', 'reduce'):
        page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion=preference)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/api/**', lambda route: route.fulfill(
            status=200, content_type='application/json', body='{"items":[]}'))
        page.goto(BASE, wait_until='networkidle')
        page.evaluate('document.fonts.ready')
        cards = page.locator('[data-premium-plan]')
        expect(cards).to_have_count(2)
        for index in range(2):
            card = cards.nth(index)
            card.scroll_into_view_if_needed()
            glow = card.locator(':scope > span[aria-hidden="true"]').first
            card.hover(position={'x': 100, 'y': 100})
            expect(glow).to_have_css('pointer-events', 'none')
            page.wait_for_function('(el) => parseFloat(el.style.opacity) > 0.1', arg=glow.element_handle())
            if preference == 'no-preference' and index == 0:
                card.screenshot(path=r'C:\Users\viplav\AppData\Local\Temp\opencode\premium-spotlight.png')
            before = glow.evaluate('(el) => el.style.background')
            card.hover(position={'x': 200, 'y': 150})
            page.wait_for_function('''([el, before]) => el.style.background !== before''',
                arg=[glow.element_handle(), before])
            expect(card.get_by_role('link', name='Upgrade Now:', exact=False)).to_have_attribute('href', '/panel-designer')
            page.mouse.move(0, 0)
            page.wait_for_function('(el) => parseFloat(el.style.opacity) < 0.01', arg=glow.element_handle())
        cards.first.get_by_role('link').focus()
        page.wait_for_function('''() => parseFloat(document.querySelector(
            '[data-premium-plan] > span').style.opacity) > 0.1''')
        page.set_viewport_size({'width': 390, 'height': 844})
        cards.first.scroll_into_view_if_needed()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors, errors
        page.close()
    browser.close()
    print('PASS: both spotlight cards, pointer tracking/fade, focus, upgrade links, mobile, reduced motion')

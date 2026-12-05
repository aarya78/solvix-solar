"""Bounce gallery selection, labels, keyboard access and responsive layout."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('BUSINESS_TEST_URL', 'http://localhost:5173')
SHOTS = Path(r'C:\Users\viplav\AppData\Local\Temp\opencode\business-bounce')
SHOTS.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for preference, width in (('no-preference', 1440), ('no-preference', 390), ('reduce', 390)):
        page = browser.new_page(viewport={'width': width, 'height': 1000}, reduced_motion=preference)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/api/**', lambda route: route.fulfill(
            status=200, content_type='application/json', body='{"items":[]}'))
        page.goto(BASE, wait_until='networkidle')
        page.evaluate('document.fonts.ready')
        gallery = page.locator('[data-business-gallery]')
        gallery.scroll_into_view_if_needed()
        cards = gallery.locator('[data-bounce-card]')
        expect(cards).to_have_count(8)
        fan = gallery.locator('[data-bounce-phase]')
        if preference != 'reduce':
            expect(fan).to_have_attribute('data-bounce-phase', 'collect')
            page.wait_for_function('(el) => el.dataset.bouncePhase === "shuffle"', arg=fan.element_handle())
        expect(fan).to_have_attribute('data-bounce-phase', 'ready')
        page.wait_for_function(r'''() => [...document.querySelectorAll('[data-bounce-card]')]
            .every(el => Number(el.style.transform.match(/scale\(([\d.]+)\)/)?.[1]) > 0.95)''')
        assert cards.locator('img').evaluate_all('(els) => els.every(el => el.complete && el.naturalWidth > 0)')
        cards.first.focus()
        for index in range(8):
            name = cards.nth(index).get_attribute('aria-label')
            expect(cards.nth(index)).to_have_attribute('aria-pressed', 'true')
            expect(gallery.locator('[data-business-selection]')).to_contain_text(name)
            expect(page.locator('#business-feature')).to_have_attribute('aria-label', name)
            expect(cards.nth(index).locator('[data-bounce-caption]')).to_have_text(page.locator('#business-feature h3').inner_text())
            expect(cards.nth(index).locator('[data-bounce-caption]')).to_have_css('opacity', '1')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if index < 7:
                page.keyboard.press('ArrowRight')
        expect(gallery.locator('[data-business-selection]')).to_contain_text('NEW')
        page.keyboard.press('Home')
        expect(cards.first).to_be_focused()
        page.keyboard.press('End')
        expect(cards.last).to_be_focused()
        page.keyboard.press('ArrowRight')
        expect(cards.first).to_be_focused()
        wind = cards.nth(2).bounding_box()
        page.mouse.move(wind['x'] + wind['width'] / 2, wind['y'] + wind['height'] / 2)
        expect(cards.nth(2)).to_have_attribute('data-active', '')
        expect(cards.nth(2).locator('[data-bounce-caption]')).to_have_css('opacity', '1')
        expect(cards.first.locator('[data-bounce-caption]')).to_have_css('opacity', '0')
        # Hover previews the label without changing the selected business.
        expect(gallery.locator('[data-business-selection]')).to_contain_text('Solvix Solar')
        cards.nth(2).click()
        expect(gallery.locator('[data-business-selection]')).to_contain_text('Solvix Wind')
        expect(cards.nth(2)).to_have_attribute('aria-pressed', 'true')
        gallery.screenshot(path=str(SHOTS / f'{preference}-{width}.png'))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors, errors
        page.close()
    browser.close()
    print('PASS: all 8 images, selected labels/detail panels, click/keyboard, mobile, reduced motion')

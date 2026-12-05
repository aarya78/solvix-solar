"""Check the founder border against a running dev or preview server."""
import os
from playwright.sync_api import sync_playwright

BASE = os.environ.get('FOUNDER_TEST_URL', 'http://localhost:5173')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for preference in ('reduce', 'no-preference'):
        page = browser.new_page(reduced_motion=preference)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/api/**', lambda route: route.fulfill(
            status=200, content_type='application/json', body='{"items":[]}'))
        page.goto(BASE, wait_until='networkidle')
        page.evaluate('document.fonts.ready')
        translation = page.locator('#about blockquote > span[lang="en"]')
        hindi = page.locator('#about blockquote > span[lang="hi"]')
        assert hindi.evaluate('(el) => getComputedStyle(el).fontFamily').startswith('"Noto Sans Devanagari"')
        assert translation.evaluate('(el) => getComputedStyle(el).fontFamily').startswith('Poppins')
        assert translation.inner_text().startswith('(The real test')
        assert translation.inner_text().endswith('village.)')
        assert translation.evaluate('''el => getComputedStyle(el).display === 'block'
            && parseFloat(getComputedStyle(el).fontSize)
                < parseFloat(getComputedStyle(el.previousElementSibling).fontSize)''')
        card = page.locator('[data-founder-letter]')
        overlay = card.locator('[aria-hidden="true"]').first
        assert overlay.evaluate('(el) => getComputedStyle(el).display === "none"') == (preference == 'reduce')
        if preference == 'no-preference':
            mover = overlay.locator('svg + div')
            before = mover.evaluate('(el) => el.style.transform')
            page.wait_for_function('''before => document.querySelector(
                '[data-founder-letter] svg + div').style.transform !== before''', arg=before)
        card.evaluate('''el => window.scrollTo({
            top: el.getBoundingClientRect().bottom + scrollY - innerHeight * 0.8 + 2,
            behavior: 'instant'
        })''')
        page.wait_for_function('''() => [...document.querySelectorAll(
            '[data-founder-letter-part]')].every(el => parseFloat(getComputedStyle(el).opacity) > 0.99)''')
        assert card.locator('[data-founder-letter-part]').last.inner_text().strip().endswith('Founder, Solvix Group')
        for index in (0, 1):
            paragraph = card.locator('[data-founder-letter-part]').nth(index)
            paragraph.scroll_into_view_if_needed()
            height = card.bounding_box()['height']
            page.wait_for_function('''index => {
                const paragraph = document.querySelectorAll('[data-founder-letter-part]')[index];
                const [placeholder, typed] = paragraph.children;
                const visible = typed.querySelector('[aria-hidden="true"]');
                return visible.textContent.replace(/\u200B/g, '') === placeholder.textContent;
            }''', arg=index, timeout=20000)
            assert abs(card.bounding_box()['height'] - height) < 1
        promise = card.locator('[data-founder-letter-part]').nth(2)
        promise.scroll_into_view_if_needed()
        page.wait_for_function('''() => [...document.querySelectorAll(
            '[data-founder-promise-word]')].every(el => parseFloat(getComputedStyle(el).opacity) > 0.99)''')
        for width in (1440, 390):
            page.set_viewport_size({'width': width, 'height': 900})
            assert card.bounding_box()['width'] <= width
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert not errors, errors
        page.close()
    browser.close()
    print('PASS: moving border, reduced motion, desktop/mobile layout, no runtime errors')

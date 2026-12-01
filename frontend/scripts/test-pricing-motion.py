"""Check the pricing panel's scroll-linked tilt. No real API calls or submissions.

Run with the frontend at PRICING_TEST_URL (default http://localhost:5173).
"""
import json
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('PRICING_TEST_URL', 'http://localhost:5173')
SHOTS = Path(r'C:\Users\viplav\AppData\Local\Temp\opencode\pricing-motion')
SHOTS.mkdir(parents=True, exist_ok=True)

POSE = """() => {
  const el = document.querySelector('[data-pricing-frame]');
  const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
  return {angle: Math.atan2(m.m23, m.m22) * 180 / Math.PI, scale: m.m11};
}"""

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion='no-preference')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def intercept(route):
        url = urlparse(route.request.url)
        if url.path.startswith('/api/'):
            route.fulfill(status=200, content_type='application/json', body='{"items":[]}')
        elif url.hostname not in ('localhost', '127.0.0.1'):
            route.abort()
        else:
            route.continue_()

    page.route('**/*', intercept)

    def scroll_to(fraction):
        page.locator('[data-pricing-scene]').evaluate('''(el, fraction) => {
          window.scrollTo({top: el.getBoundingClientRect().top + scrollY - innerHeight * fraction, behavior: 'instant'});
        }''', fraction)

    def wait_pose(angle, scale):
        page.wait_for_function('''([angle, scale]) => {
          const el = document.querySelector('[data-pricing-frame]');
          const m = new DOMMatrixReadOnly(getComputedStyle(el).transform);
          return Math.abs(Math.atan2(m.m23, m.m22) * 180 / Math.PI - angle) < 0.4 && Math.abs(m.m11 - scale) < 0.005;
        }''', arg=[angle, scale], timeout=10000)
        return page.evaluate(POSE)

    try:
        page.goto(BASE, wait_until='networkidle')
        page.evaluate('() => document.fonts.ready')
        for width, height, initial_angle, initial_scale in [(1440, 1000, 26, 0.84), (390, 844, 12, 0.94)]:
            page.set_viewport_size({'width': width, 'height': height})
            scroll_to(0.96)
            initial = wait_pose(initial_angle, initial_scale)
            scroll_to(0.54)
            middle = wait_pose(initial_angle / 2, (initial_scale + 1) / 2)
            page.screenshot(path=str(SHOTS / f'tilt-mid-{width}.png'))
            scroll_to(0.10)
            final = wait_pose(0, 1)
            expect(page.locator('#pricing').get_by_role('link', name='Upgrade Now: Monthly plan')).to_have_attribute('href', '/login')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            scroll_to(0.96)
            wait_pose(initial_angle, initial_scale)
            page.emulate_media(reduced_motion='reduce')
            wait_pose(0, 1)
            scroll_to(0.54)
            wait_pose(0, 1)
            page.emulate_media(reduced_motion='no-preference')
            scroll_to(0.54)
            wait_pose(initial_angle / 2, (initial_scale + 1) / 2)
            print(json.dumps({'width': width, 'initial': initial, 'middle': middle, 'final': final}))
        page.locator('#pricing').get_by_role('link', name='Upgrade Now: Monthly plan').click()
        expect(page).to_have_url(BASE + '/login')
        page.go_back(wait_until='networkidle')
        expect(page.locator('[data-pricing-frame]')).to_have_count(1)
        assert not errors, errors
        print('PASS: desktop/mobile scroll tilt, flat final state, reverse scroll, live reduced-motion changes, clickable upgrade and route cleanup.')
    finally:
        browser.close()

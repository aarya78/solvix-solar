"""Footer layout, contact links and scroll animation checks. No live API calls.

Run with the frontend at FOOTER_TEST_URL (default http://localhost:5173).
"""
import json
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('FOOTER_TEST_URL', 'http://localhost:5173')
SHOTS = Path(r'C:\Users\viplav\AppData\Local\Temp\opencode\footer-motion')
SHOTS.mkdir(parents=True, exist_ok=True)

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

    def start_sunrise():
        page.wait_for_function("!document.documentElement.classList.contains('lenis-scrolling')")
        page.evaluate("async () => { const {ScrollTrigger} = await import('/src/lib/gsap.ts'); ScrollTrigger.refresh(); }")
        page.locator('[data-footer-sunrise]').evaluate('''el => window.scrollTo({
          top: el.getBoundingClientRect().top + scrollY - innerHeight - 20, behavior: 'instant'
        })''')

    def bottom():
        page.wait_for_function("!document.documentElement.classList.contains('lenis-scrolling')")
        page.evaluate("async () => { const {ScrollTrigger} = await import('/src/lib/gsap.ts'); ScrollTrigger.refresh(); }")
        page.evaluate("window.scrollTo({top:document.documentElement.scrollHeight, behavior:'instant'})")

    def wait_glow(scale):
        page.wait_for_function('''scale => {
          const m = new DOMMatrixReadOnly(getComputedStyle(document.querySelector('[data-footer-glow]')).transform);
          return Math.abs(m.m11 - scale) < 0.01;
        }''', arg=scale, timeout=10000)
        return page.locator('[data-footer-glow]').evaluate('el => ({transform:getComputedStyle(el).transform,opacity:getComputedStyle(el).opacity})')

    try:
        page.goto(BASE, wait_until='networkidle')
        # Let the homepage's delayed layout refresh finish before sampling scrubbed transforms.
        page.wait_for_timeout(1400)
        footer = page.get_by_role('contentinfo', name='Solvix Group footer')
        expect(footer.get_by_role('navigation')).to_have_count(2)
        expect(footer.get_by_role('navigation').get_by_role('link')).to_have_count(6)
        expect(footer.get_by_role('link', name='info@solvixgroup.in', exact=True)).to_have_attribute('href', 'mailto:info@solvixgroup.in')
        expect(footer.get_by_role('link', name='+91 70241 66025', exact=True)).to_have_attribute('href', 'tel:+917024166025')
        expect(footer.get_by_role('link', name='+91 83497 02904 WhatsApp', exact=True)).to_have_attribute('href', 'https://wa.me/918349702904')
        expect(footer.get_by_role('link', name='Our businesses', exact=True)).to_have_attribute('href', '#businesses')
        expect(footer.get_by_role('link', name='Engineering tools', exact=True)).to_have_attribute('href', '/tools')
        expect(footer.get_by_text('MIG-1, 482, HUDCO, Bhilai, District Durg, Chhattisgarh 491001', exact=True)).to_have_count(1)
        for width, height in [(1920, 1080), (1366, 768), (390, 844), (320, 844)]:
            page.set_viewport_size({'width':width,'height':height})
            page.wait_for_timeout(350)
            start_sunrise()
            before = wait_glow(0.72)
            bottom()
            after = wait_glow(1)
            page.wait_for_function("getComputedStyle(document.querySelector('[data-footer-wordmark]')).opacity > 0.99")
            page.wait_for_function("getComputedStyle(document.querySelector('[data-footer-reveal]')).opacity > 0.99")
            assert float(after['opacity']) > float(before['opacity'])
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            if width >= 1024:
                assert footer.evaluate('el => el.getBoundingClientRect().height <= innerHeight - 76'), footer.evaluate('el => el.getBoundingClientRect().height')
            assert page.locator('[data-footer-wordmark]').evaluate('''el => {
              const frame = el.parentElement;
              const container = frame.parentElement;
              const style = getComputedStyle(container);
              const available = container.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
              return Math.abs(frame.getBoundingClientRect().width / available - 0.9) < 0.01 &&
                Math.abs(frame.getBoundingClientRect().height / el.getBoundingClientRect().height - 210 / 250) < 0.01 &&
                getComputedStyle(frame).overflow === 'hidden';
            }''')
            footer.screenshot(path=str(SHOTS / f'footer-{width}.png'), style='#site-header, [aria-label="Chat on WhatsApp"], .fixed { visibility:hidden !important; }')
            start_sunrise()
            wait_glow(0.72)
            page.emulate_media(reduced_motion='reduce')
            wait_glow(1)
            expect(footer.get_by_role('heading', name='Good energy. Great things ahead.')).to_be_visible()
            assert page.locator('[data-footer-wordmark]').evaluate('el => getComputedStyle(el).transform === "none"')
            page.emulate_media(reduced_motion='no-preference')
            page.wait_for_timeout(350)
            start_sunrise()
            wait_glow(0.72)
            print(json.dumps({'width':width,'before':before,'after':after}))
        bottom()
        footer.get_by_role('link', name='Back to top', exact=True).click()
        page.wait_for_function('scrollY < 5', timeout=15000)
        assert not errors, errors
        print('PASS: footer links and contacts, large wordmark, desktop/mobile sunrise, reverse scroll, reduced motion, Back to top and no horizontal overflow.')
    except Exception:
        print('Footer animation diagnostics:', page.evaluate('''async () => {
          const {ScrollTrigger} = await import('/src/lib/gsap.ts');
          return {scrollY, height:innerHeight, total:document.documentElement.scrollHeight,
            triggers:ScrollTrigger.getAll().filter(t=>t.trigger?.hasAttribute('data-footer-sunrise') || t.vars.id==='founder-story').map(t=>({id:t.vars.id,start:t.start,end:t.end,progress:t.progress})),
            glow:getComputedStyle(document.querySelector('[data-footer-glow]')).transform};
        }'''))
        raise
    finally:
        browser.close()

"""Founder story order, exact copy, responsive layout and reduced-motion checks.

Uses a mocked read-only API. Run against FOUNDER_TEST_URL (default localhost:5173).
"""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('FOUNDER_TEST_URL', 'http://localhost:5173')
SHOTS = Path(r'C:\Users\viplav\AppData\Local\Temp\opencode\founder-motion')
SHOTS.mkdir(parents=True, exist_ok=True)
QUOTE = 'बिजली का असली इम्तिहान शहर का पहला घर नहीं, गाँव का आख़िरी घर है।'
FIRST = "We have all lived that moment. The lights go out in the evening, a child's studies stop mid-page, the fan slows to a halt, and the whole house waits for the power to come back. In villages it happens every day. In cities it happens on the hottest nights of the year."
SECOND = 'At Solvix Group, our dream is simple: every home in India should have power, all the time. That includes a farmhouse at the end of a village road, a small shop in a town and a flat in a big city. We believe homes should not have to wait for electricity. They can make their own. A rooftop becomes a small power plant, a battery keeps the lights on through the night, and a well-built electrical system keeps the family safe.'
THIRD = 'That is why we bring solar, wind, battery storage, electrical engineering and smart technology under one roof. We started in Chhattisgarh, and more than 250 families already run on sunlight with us. Each of them brings us closer to the day when no child in India has to study by candlelight.'
FOURTH = 'Har ghar, har pal, bijli. This is our promise, and we have only just begun.'

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width':1440,'height':1000}, reduced_motion='no-preference')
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

    def scroll_story(progress):
        page.wait_for_function("!document.documentElement.classList.contains('lenis-scrolling')")
        page.locator('[data-founder-scene]').evaluate('''(el, progress) => {
          const top = el.getBoundingClientRect().top + scrollY;
          const start = top - innerHeight * 0.8;
          const end = top + el.offsetHeight - innerHeight;
          window.scrollTo({top: start + (end - start) * progress, behavior:'instant'});
        }''', progress)

    def opacity(selector, value):
        page.wait_for_function('''([selector, value]) => {
          const el = document.querySelector(selector);
          return el && Math.abs(parseFloat(getComputedStyle(el).opacity) - value) < 0.02;
        }''', arg=[selector, value], timeout=10000)

    def screenshot(name):
        page.screenshot(path=str(SHOTS / name), style='.fixed { visibility: hidden !important; }')

    try:
        page.goto(BASE, wait_until='networkidle')
        section = page.locator('#about')
        expect(section.locator('blockquote')).to_have_text(QUOTE)
        expect(section.get_by_text(FIRST, exact=True)).to_have_count(1)
        expect(section.get_by_text(SECOND, exact=True)).to_have_count(1)
        expect(section.get_by_text(THIRD, exact=True)).to_have_count(1)
        expect(section.get_by_text(FOURTH, exact=True)).to_have_count(1)
        expect(section.get_by_text('— Founder, Solvix Group', exact=True)).to_have_count(1)

        flood_timing = page.evaluate('''async () => {
          const { ScrollTrigger } = await import('/src/lib/gsap.ts');
          const flood = document.querySelector('[data-founder-flood]');
          const tween = ScrollTrigger.getById('founder-story').animation.getChildren()
            .find(animation => animation.targets().includes(flood));
          return { duration: tween.duration(), easing: tween.vars.ease };
        }''')
        assert flood_timing['duration'] >= 1.9, flood_timing
        assert flood_timing['easing'] == 'none', flood_timing

        scroll_story(0.18)
        opacity('[data-founder-intro]', 1)
        opacity('[data-founder-quote]', 0)
        opacity('[data-founder-letter-part]', 0)
        screenshot('01-founder-title.png')

        page.wait_for_function("!document.documentElement.classList.contains('lenis-scrolling')")
        page.mouse.move(20, 350)
        page.mouse.wheel(0, 500)
        page.wait_for_function(r'''() => {
          const clip = getComputedStyle(document.querySelector('[data-founder-flood]')).clipPath;
          const radius = parseFloat(clip.match(/circle\(([\d.]+)/)?.[1] || '0');
          return radius > 10 && radius < 149;
        }''')
        screenshot('01b-founder-scroll-light-flood.png')

        scroll_story(0.57)
        opacity('[data-founder-quote]', 1)
        opacity('[data-founder-letter-part]', 0)
        page.wait_for_function("[...document.querySelectorAll('[data-founder-word]')].every(e=>parseFloat(getComputedStyle(e).opacity)>.99)")
        screenshot('02-founder-quote.png')

        scroll_story(0.95)
        opacity('[data-founder-quote]', 1)
        page.wait_for_function("getComputedStyle(document.querySelector('[data-founder-night]')).clipPath === 'inset(0%)'")
        parts = section.locator('[data-founder-letter-part]')
        assert float(parts.nth(2).evaluate('e=>getComputedStyle(e).opacity')) < 0.1
        screenshot('03-founder-dark-wipe.png')

        # A quick upward scroll should ease the story back, not snap to its target.
        reverse = page.evaluate('''async () => {
          const { ScrollTrigger } = await import('/src/lib/gsap.ts');
          const trigger = ScrollTrigger.getById('founder-story');
          const before = trigger.animation.progress();
          const target = 0.18;
          const started = performance.now();
          window.scrollTo({ top: trigger.start + (trigger.end - trigger.start) * target, behavior: 'instant' });
          await new Promise(resolve => {
            const frame = () => performance.now() - started >= 150 ? resolve() : requestAnimationFrame(frame);
            requestAnimationFrame(frame);
          });
          return { before, during: trigger.animation.progress(), target, smoothing: trigger.vars.scrub };
        }''')
        assert reverse['smoothing'] >= 1.5, reverse
        assert reverse['target'] + 0.05 < reverse['during'] < reverse['before'], reverse
        opacity('[data-founder-intro]', 1)
        opacity('[data-founder-quote]', 0)
        page.wait_for_function("getComputedStyle(document.querySelector('[data-founder-flood]')).clipPath === 'circle(0% at 50% 100%)'")
        scroll_story(0.95)
        opacity('[data-founder-quote]', 1)
        page.wait_for_function("getComputedStyle(document.querySelector('[data-founder-night]')).clipPath === 'inset(0%)'")

        section.locator('[data-founder-letter]').scroll_into_view_if_needed()
        page.wait_for_function("[...document.querySelectorAll('[data-founder-letter-part]')].every(e=>parseFloat(getComputedStyle(e).opacity)>.99)")
        assert section.locator('[data-founder-message]').evaluate('e=>getComputedStyle(e).backgroundColor') == 'rgb(10, 27, 51)'
        assert section.locator('[data-founder-letter]').evaluate('e=>e.getBoundingClientRect().top >= 76 && e.getBoundingClientRect().bottom <= innerHeight')
        screenshot('03-founder-message.png')

        scroll_story(0.57)
        opacity('[data-founder-quote]', 1)
        opacity('[data-founder-letter-part]', 0)

        page.emulate_media(reduced_motion='reduce')
        opacity('[data-founder-message]', 1)
        assert page.locator('#about .pin-spacer').count() == 0
        assert section.locator('[data-founder-stage]').evaluate('e=>getComputedStyle(e).position !== "fixed"')
        expect(section.get_by_text(FIRST, exact=True)).to_be_visible()
        expect(section.get_by_text(SECOND, exact=True)).to_be_visible()

        for width, height in [(1366, 650), (390, 844), (320, 568), (844, 390)]:
            page.set_viewport_size({'width':width,'height':height})
            page.emulate_media(reduced_motion='no-preference')
            page.goto(BASE, wait_until='networkidle')
            assert page.locator('#about .pin-spacer').count() == 0
            assert section.locator('[data-founder-stage]').evaluate('e=>getComputedStyle(e).position === "sticky"')
            scroll_story(0.57)
            opacity('[data-founder-quote]', 1)
            screenshot(f'founder-sticky-quote-{width}-{height}.png')
            section.get_by_text('— Founder, Solvix Group', exact=True).scroll_into_view_if_needed()
            page.wait_for_function("[...document.querySelectorAll('[data-founder-letter-part]')].every(e=>parseFloat(getComputedStyle(e).opacity)>.99)")
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            assert section.locator('[data-founder-message]').evaluate('e=>getComputedStyle(e).position !== "fixed"')
        assert not errors, errors
        print('PASS: scroll-controlled title, expanding blue flood, navy wipe, readable letter; exact copy; reverse scroll; sticky animation on short laptops, phones and landscape; reduced motion.')
    finally:
        browser.close()

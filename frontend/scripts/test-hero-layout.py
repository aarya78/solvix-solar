"""Hero fills the viewport below the header, with room for content on short screens."""
import os
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

BASE = os.environ.get('HERO_TEST_URL', 'http://localhost:5173')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(reduced_motion='reduce')

    def intercept(route):
        url = urlparse(route.request.url)
        if url.path == '/api/account/session':
            route.fulfill(status=401, json={'error': 'Log in'})
        elif url.path.startswith('/api/'):
            route.fulfill(status=200, json={'items': []})
        elif url.hostname not in ('localhost', '127.0.0.1'):
            route.abort()
        else:
            route.continue_()

    page.route('**/*', intercept)
    try:
        for motion in ['reduce', 'no-preference']:
            page.emulate_media(reduced_motion=motion)
            for width, height in [(1902, 866), (1920, 1080), (1440, 1200), (390, 844), (320, 568), (844, 390)]:
                page.set_viewport_size({'width': width, 'height': height})
                page.goto(BASE, wait_until='networkidle')
                bounds = page.evaluate('''() => {
                  const header = document.querySelector('#site-header').getBoundingClientRect();
                  const hero = document.querySelector('[aria-roledescription="carousel"]').getBoundingClientRect();
                  return { header: header.height, top: hero.top, height: hero.height, bottom: hero.bottom,
                    viewport: innerHeight, overflow: document.documentElement.scrollWidth > innerWidth };
                }''')
                assert abs(bounds['top'] - bounds['header']) < 1, bounds
                assert abs(bounds['height'] - max(560, bounds['viewport'] - bounds['header'])) < 1, bounds
                assert bounds['bottom'] >= bounds['viewport'] - 1, bounds
                assert not bounds['overflow'], bounds
        print('PASS: full-height hero below the header on desktop, tall screens, mobile and landscape, with and without reduced motion.')
    finally:
        browser.close()

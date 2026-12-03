"""Public routes/navigation and retired-route HTTP status; mocks every API request."""
import os
import re
from datetime import datetime, timedelta, timezone
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('PUBLIC_TEST_URL', 'http://127.0.0.1:5186')
paths = ['/', '/contact', '/login', '/account', '/subscription', '/tools', '/panel-designer']

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    errors, unexpected = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    state = {'signed_in': False}
    session = {'user': {'id': 'fixture', 'displayName': 'Public Test', 'email': 'public@example.test',
                       'mobile': '+919876543210', 'credits': 20, 'trialEndsAt': None, 'createdAt': '2026-12-01T00:00:00Z'},
               'csrfToken': 'fixture', 'expiresAt': (datetime.now(timezone.utc) + timedelta(hours=12)).isoformat()}

    def intercept(route):
        parsed = urlparse(route.request.url)
        if parsed.path == '/api/account/session':
            route.fulfill(status=200 if state['signed_in'] else 401,
                          json=session if state['signed_in'] else {'error': 'Please log in.'})
        elif parsed.path == '/api/cms':
            route.fulfill(status=200, json={'blocks': {}})
        elif parsed.path == '/api/news':
            route.fulfill(status=200, json=[{'title': 'Public news fixture', 'link': 'https://example.test/news', 'date': '', 'source': 'Test'}])
        elif parsed.path == '/api/panel-jobs':
            route.fulfill(status=200, json={'items': []})
        elif parsed.path.startswith('/api/'):
            unexpected.append(parsed.path)
            route.fulfill(status=404, json={'error': 'Not found'})
        elif parsed.hostname not in ('localhost', '127.0.0.1'):
            route.abort()
        else:
            route.continue_()

    page.route('**/*', intercept)
    try:
        for signed_in in [False, True]:
            state['signed_in'] = signed_in
            for path in paths:
                response = page.goto(BASE + path, wait_until='networkidle')
                assert response.status == 200, (path, response.status)
                expect(page.locator('main')).to_be_visible()
                assert 'Solvix Group Workspace' not in page.locator('body').inner_text()
                assert page.locator('a[href^="/admin"]').count() == 0
                if path == '/panel-designer':
                    page.locator('#pd-name').fill('Public advanced panel')
                    page.locator('#pd-qty').fill('2')
                    page.get_by_role('tab', name='WhatsApp', exact=True).click()
                    expect(page.locator('textarea')).to_have_value(re.compile('Public advanced panel'))
                    expect(page.locator('textarea')).to_have_value(re.compile('Qty 2'))
        page.goto(BASE, wait_until='networkidle')
        page.locator('footer').scroll_into_view_if_needed()
        hrefs = page.locator('#site-header a[href], footer a[href]').evaluate_all('links => links.map(link => link.getAttribute("href"))')
        for href in hrefs:
            target = urlparse(href)
            if target.scheme or target.netloc:
                continue
            assert target.path == '' or target.path in paths or target.path.startswith('/assets/'), href
            if target.fragment and target.path in ('', '/'):
                assert page.locator('[id="' + target.fragment + '"]').count() > 0, href
        for width in [390, 320]:
            page.set_viewport_size({'width': width, 'height': 844})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        for path in ['/admin', '/admin/', '/admin/content', '/admin/team', '/%61dmin']:
            response = page.goto(BASE + path, wait_until='networkidle')
            assert response.status == 404, (path, response.status)
            assert 'Not found' in page.locator('body').inner_text()
        assert not errors, errors
        assert not unexpected, unexpected
        print('PASS: seven public routes signed in/out, header/footer local links/anchors, mobile widths and retired-route HTTP 404s. All API traffic mocked.')
    finally:
        browser.close()

"""Panel publishing regression check using the disposable API on port 4014.

Requires frontend at PANEL_TEST_URL (default http://127.0.0.1:5177) and
backend/tests/browser-server.ts 4014. Never connects to the production database.
"""
import json
import os
import re
from pathlib import Path
from urllib.parse import urlparse

from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('PANEL_TEST_URL', 'http://127.0.0.1:5177')
API = os.environ.get('PANEL_TEST_API', 'http://127.0.0.1:4014')
SCREENSHOTS = Path(os.environ.get('PANEL_TEST_SCREENSHOTS',
    r'C:\Users\viplav\AppData\Local\Temp\opencode\panel-jobs'))
SCREENSHOTS.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    page.set_default_timeout(15000)
    # Ignore a developer's VITE_API_BASE_URL; every API call stays on this test origin.
    page.add_init_script("""(() => {
      const originalFetch = window.fetch;
      window.fetch = (input, init) => {
        if (typeof input === 'string') {
          const url = new URL(input, location.origin);
          if (url.pathname.startsWith('/api/')) input = location.origin + url.pathname + url.search;
        }
        return originalFetch(input, init);
      };
    })();""")
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def route_request(route):
        parsed = urlparse(route.request.url)
        if parsed.path.startswith('/api/'):
            headers = dict(route.request.headers)
            headers['origin'] = 'http://127.0.0.1:5173'
            response = route.fetch(url=API + parsed.path +
                ('?' + parsed.query if parsed.query else ''), headers=headers)
            route.fulfill(response=response)
        elif parsed.hostname not in ('localhost', '127.0.0.1'):
            route.abort()
        else:
            route.continue_()

    page.route('**/*', route_request)

    def navigate(path):
        page.goto(BASE + path)
        page.wait_for_load_state('networkidle')
        if 'panel-designer' in path:
            page.get_by_role('region', name='Published panel designs').wait_for()

    def login():
        page.get_by_label('Work email').fill('admin@example.test')
        page.get_by_label('Password', exact=True).fill('Test-only-password-123!')
        page.get_by_role('button', name='Sign in', exact=True).click()
        expect(page.get_by_role('button', name='Add panel design')).to_be_visible()

    try:
        navigate('/admin/panels')
        login()
        page.get_by_role('button', name='Add panel design').click()
        dialog = page.get_by_role('dialog')
        expect(dialog.get_by_role('checkbox')).not_to_be_checked()
        dialog.get_by_label('Design name').fill('Browser test distribution panel')
        original = dialog.get_by_label('Panel inputs (JSON)').input_value()
        dialog.get_by_label('Panel inputs (JSON)').fill('{invalid')
        dialog.get_by_role('button', name='Save panel design').click()
        expect(dialog.get_by_role('alert')).to_contain_text('valid JSON')
        invalid = json.loads(original)
        invalid['H'] = -1
        dialog.get_by_label('Panel inputs (JSON)').fill(json.dumps(invalid))
        dialog.get_by_role('button', name='Save panel design').click()
        expect(dialog.get_by_role('alert')).to_be_visible()
        dialog.get_by_label('Panel inputs (JSON)').fill(original)
        assert dialog.get_by_label('Panel inputs (JSON)').evaluate('(element) => element.clientHeight <= innerHeight * 0.4')
        expect(dialog.get_by_label('Design name')).to_be_in_viewport()
        expect(dialog.get_by_role('button', name='Save panel design')).to_be_in_viewport()
        page.screenshot(path=str(SCREENSHOTS / 'panel-admin-add.png'))
        dialog.get_by_role('button', name='Save panel design').click()
        expect(dialog).not_to_be_visible()
        expect(page.get_by_role('cell', name='Browser test distribution panel', exact=True)).to_be_visible()
        assert page.evaluate("fetch('/api/panel-jobs').then(r => r.json())")['items'] == []

        page.get_by_role('button', name='Edit record 1', exact=True).click()
        dialog.get_by_role('checkbox').check()
        dialog.get_by_role('button', name='Save panel design').click()
        expect(dialog).not_to_be_visible()
        published = page.evaluate("fetch('/api/panel-jobs').then(r => r.json())")['items']
        assert len(published) == 1 and set(published[0]) == {'publicId', 'name', 'data'}
        page.context.clear_cookies()
        customer_login = page.evaluate("""async () => {
            const response = await fetch('/api/account/login', {
                method: 'POST', credentials: 'include', headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({email: 'browser@example.test', password: 'Browser-test-password-123!'})
            });
            return {status: response.status, body: await response.text()};
        }""")
        assert customer_login['status'] == 200, customer_login['body']
        navigate('/tools?tab=panel-designer')
        templates = page.get_by_role('region', name='Published panel designs')
        expect(templates.get_by_text('Browser test distribution panel', exact=True)).to_be_visible()
        templates.get_by_role('button', name='Load design: Browser test distribution panel').click()
        expect(page.locator('#pd-name')).to_have_value('Browser test distribution panel')
        page.locator('#panel-designer').get_by_role('button', name='Submit · 5 credits', exact=True).click()
        expect(page.locator('#pd-summary')).to_have_value(re.compile('Browser test distribution panel'))
        expect(page.locator('#pd-profit')).to_have_value('15')
        page.locator('#panel-designer').scroll_into_view_if_needed()
        page.screenshot(path=str(SCREENSHOTS / 'panel-client-desktop.png'))
        page.set_viewport_size({'width': 390, 'height': 844})
        templates.scroll_into_view_if_needed()
        expect(templates.get_by_role('button', name='Load design: Browser test distribution panel')).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth')
        page.screenshot(path=str(SCREENSHOTS / 'panel-client-mobile.png'))

        # Loading another template must not silently replace unsaved work.
        page.once('dialog', lambda dialog: dialog.dismiss())
        page.locator('#pd-name').fill('Unsaved custom panel')
        templates.get_by_role('button', name='Load design: Browser test distribution panel').click()
        expect(page.locator('#pd-name')).to_have_value('Unsaved custom panel')

        page.set_viewport_size({'width': 1440, 'height': 1000})
        navigate('/admin/panels')
        login()
        page.get_by_role('button', name='Edit record 1', exact=True).click()
        dialog.get_by_role('checkbox').uncheck()
        dialog.get_by_role('button', name='Save panel design').click()
        expect(dialog).not_to_be_visible()
        navigate('/tools?tab=panel-designer')
        expect(page.get_by_text('No published designs yet. Start a new panel below.')).to_be_visible()
        assert not errors, errors
        print('PASS: create, validation, draft privacy, publish, public load, mobile, unsaved changes and unpublish')
    except Exception:
        print('Overflow:', page.evaluate("Array.from(document.querySelectorAll('body *')).filter(e => e.getBoundingClientRect().right > innerWidth + 1).slice(0, 25).map(e => ({tag: e.tagName, cls: e.className, text: e.textContent.slice(0, 70), width: e.getBoundingClientRect().width}))"))
        page.screenshot(path=str(SCREENSHOTS / 'panel-failure.png'))
        print('Browser errors:', errors)
        print('Page:', page.locator('body').inner_text()[:3000])
        raise
    finally:
        browser.close()

"""Account browser regression against backend/tests/browser-server.ts (disposable DB).

Defaults: existing frontend on localhost:5173, test API on 127.0.0.1:4014.
Never points account requests at the live database.
"""
import os
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

sys.stdout.reconfigure(encoding='utf-8')
BASE = os.environ.get('ACCOUNT_TEST_URL', 'http://localhost:5173')
API = os.environ.get('ACCOUNT_TEST_API', 'http://127.0.0.1:4014')
SHOTS = Path(r'C:\Users\viplav\AppData\Local\Temp\opencode\account')
SHOTS.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    page = context.new_page()
    page.set_default_timeout(15000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def forward(route):
        path = urlparse(route.request.url).path
        response = route.fetch(url=API + path)
        route.fulfill(response=response)

    context.route('**/api/**', forward)

    def navigate(path):
        page.goto(BASE + path)
        page.wait_for_load_state('networkidle')

    def login(email, password):
        page.get_by_label('Email', exact=True).fill(email)
        page.get_by_label('Password', exact=True).fill(password)
        page.get_by_role('button', name='Log in', exact=True).click()
        expect(page).to_have_url(BASE + '/tools')

    try:
        navigate('/account')
        expect(page).to_have_url(BASE + '/login')
        login('browser@example.test', 'Browser-test-password-123!')
        navigate('/')
        menu = page.get_by_role('button', name='Account menu for Browser Test', exact=True)
        expect(menu).to_be_visible()
        menu.click()
        expect(page.get_by_role('menuitem', name='Logout', exact=True)).to_be_visible()
        page.get_by_role('menuitem', name='My account', exact=True).click()
        expect(page).to_have_url(BASE + '/account')
        expect(page.get_by_label('Name', exact=True)).to_have_value('Browser Test')
        expect(page.get_by_label('Email', exact=True)).to_have_value('browser@example.test')
        expect(page.get_by_label('Current password', exact=True)).to_have_value('')
        expect(page.get_by_text('No time limit', exact=True)).to_be_visible()
        expect(page.get_by_text('No payments yet', exact=True)).to_be_visible()
        page.get_by_label('Name', exact=True).fill('Aarya')
        page.get_by_label('Current password', exact=True).fill('incorrect-password')
        page.get_by_role('button', name='Save changes', exact=True).click()
        expect(page.get_by_role('alert')).to_contain_text('current password is incorrect')
        page.get_by_label('Current password', exact=True).fill('Browser-test-password-123!')
        page.get_by_role('button', name='Save changes', exact=True).click()
        expect(page.get_by_role('status')).to_contain_text('Your profile has been updated.')
        expect(page.get_by_role('button', name='Account menu for Aarya', exact=True)).to_be_visible()
        page.reload()
        expect(page.get_by_label('Name', exact=True)).to_have_value('Aarya')
        page.screenshot(path=str(SHOTS / 'profile-desktop.png'), full_page=True)
        for width in [1440, 1280, 390, 320]:
            page.set_viewport_size({'width': width, 'height': 900})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            navigate('/')
            menu = page.get_by_role('button', name='Account menu for Aarya', exact=True)
            expect(menu).to_be_visible()
            expect(menu.locator('span').first).to_have_text('A')
            menu.click()
            page.screenshot(path=str(SHOTS / f'menu-{width}.png'))
            page.get_by_role('menuitem', name='My account', exact=True).click()
            expect(page).to_have_url(BASE + '/account')
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=str(SHOTS / 'profile-mobile.png'), full_page=True)
        page.set_viewport_size({'width': 1440, 'height': 1000})
        page.get_by_label('Email', exact=True).fill('aarya.updated@example.test')
        page.get_by_label('New password', exact=True).fill('Updated-browser-password-123!')
        page.get_by_label('Confirm new password', exact=True).fill('different-password')
        page.get_by_label('Current password', exact=True).fill('Browser-test-password-123!')
        page.get_by_role('button', name='Save changes', exact=True).click()
        expect(page.get_by_role('alert')).to_contain_text('New passwords do not match.')
        page.get_by_label('Confirm new password', exact=True).fill('Updated-browser-password-123!')
        page.get_by_role('button', name='Save changes', exact=True).click()
        expect(page).to_have_url(BASE + '/login?updated=1')
        expect(page.get_by_role('status')).to_contain_text('Account updated.')
        login('aarya.updated@example.test', 'Updated-browser-password-123!')
        page.get_by_role('button', name='Account menu for Aarya', exact=True).click()
        page.get_by_role('menuitem', name='Logout', exact=True).click()
        expect(page).to_have_url(BASE + '/login')
        login('aarya.updated@example.test', 'Updated-browser-password-123!')

        # Keep the real signed JWT, but shorten the response deadline to exercise the UI timer.
        deadline = datetime.now(timezone.utc) + timedelta(seconds=2)
        def expire_soon(route):
            if datetime.now(timezone.utc) >= deadline:
                route.fulfill(status=401, json={'error': 'Your session has ended. Please log in again.'})
                return
            response = route.fetch(url=API + '/api/account/session')
            data = response.json()
            data['expiresAt'] = deadline.isoformat()
            route.fulfill(response=response, json=data)

        page.route('**/api/account/session', expire_soon)
        navigate('/account')
        expect(page.get_by_role('heading', name='My account', exact=True)).to_be_visible()
        expect(page).to_have_url(BASE + '/login', timeout=10000)
        assert not errors, errors
        print('PASS: real JWT login, avatar dropdown, profile persistence, password validation, credential changes, logout, mobile layout and automatic client expiry. Disposable DB only.')
    except Exception:
        page.screenshot(path=str(SHOTS / 'failure.png'), full_page=True)
        print('Browser errors:', errors)
        print(page.locator('body').inner_text()[:3000])
        raise
    finally:
        context.request.post(API + '/__test__/stop')
        browser.close()

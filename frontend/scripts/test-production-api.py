"""Run against a Vite preview of the production build. Account API is mocked only.

Build with VITE_API_BASE_URL=https://solvix-solar.onrender.com to verify that a
production environment variable cannot send authentication off-origin.
"""
import os
from datetime import datetime, timedelta, timezone
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('PRODUCTION_TEST_URL', 'http://localhost:5189')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(reduced_motion='reduce')
    requests = []
    off_origin = []
    user = {'id': 'production-test-user', 'displeayName': 'Aarya', 'email': 'aarya@example.test',
            'mobile': '+919876543210', 'credits': 20, 'trialEndsAt': None,
            'createdAt': datetime.now(timezone.utc).isoformat()}
    session = {'user': user, 'csrfToken': 'b' * 64,
               'expiresAt': (datetime.now(timezone.utc) + timedelta(hours=12)).isoformat()}

    def intercept(route):
        url = urlparse(route.request.url)
        requests.append(route.request.url)
        if url.netloc != urlparse(BASE).netloc:
            off_origin.append(route.request.url)
            route.abort()
            return
        cookie = route.request.headers.get('cookie', '')
        if url.path == '/api/account/login':
            route.fulfill(status=200, json=session, headers={
                'Set-Cookie': '__Host-svx_customer=production-test-session; Path=/; Secure; HttpOnly; SameSite=Lax'})
        elif url.path == '/api/account/session':
            signed_in = '__Host-svx_customer=production-test-session' in cookie
            route.fulfill(status=200 if signed_in else 401,
                          json=session if signed_in else {'error': 'Please log in.'})
        else:
            route.fulfill(status=200, json={'items': []})

    page.route('**/api/**', intercept)
    try:
        page.goto(BASE + '/login', wait_until='networkidle')
        assert requests and not off_origin, {'requests': requests, 'off_origin': off_origin}
        page.get_by_label('Email', exact=True).fill(user['email'])
        page.get_by_label('Password', exact=True).fill('Test-only-password-123!')
        page.get_by_role('button', name='Log in', exact=True).click()
        expect(page).to_have_url(BASE + '/tools')
        expect(page.get_by_role('button', name='Account menu for Aarya', exact=True)).to_be_visible()
        page.reload(wait_until='networkidle')
        expect(page).to_have_url(BASE + '/tools')
        expect(page.get_by_role('button', name='Account menu for Aarya', exact=True)).to_be_visible()
        assert not off_origin, off_origin
        print('PASS: production login and session refresh stay same-origin; Secure HttpOnly SameSite=Lax cookie survives reload. No live account requests.')
    finally:
        browser.close()

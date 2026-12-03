"""Client trial regression. Mocked account API only; never a live DB.

Run with the frontend at SUBSCRIPTION_TEST_URL (default http://127.0.0.1:5183).
"""
import json
import os
import sys
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

sys.stdout.reconfigure(encoding='utf-8')

BASE = os.environ.get('SUBSCRIPTION_TEST_URL', 'http://127.0.0.1:5183')
SHOTS = Path(r'C:\Users\viplav\AppData\Local\Temp\opencode\subscription')
SHOTS.mkdir(parents=True, exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    page.set_default_timeout(15000)
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    state = {'signed_in': False, 'credits': 20, 'fail': False, 'fail_after_charge': False, 'ids': [], 'calls': []}
    user = {'id': 'test-customer', 'email': 'trial@example.test', 'displayName': 'Trial User', 'credits': 20, 'trialEndsAt': None}
    results = {
        'solar': {'kwLabel': '4 kW', 'unitsPerMonth': 480, 'savePerMonth': 3000, 'savePerYear': 36000, 'saveLabel': 'Savings / month', 'yearLabel': 'Savings / year', 'areaValue': '400 sq ft', 'areaLabel': 'Roof area', 'subsidyValue': '₹78,000', 'subsidyLabel': 'Subsidy', 'bessValue': '5 kWh', 'bessLabel': 'Storage', 'backupValue': '4 hours', 'backupLabel': 'Backup', 'note': 'Trial solar estimate'},
        'wind': {'sizeLabel': '3 kW', 'sizeCaption': 'Turbine size', 'unitsPerMonth': 200, 'savePerMonth': 1300, 'savePerYear': 15600, 'rotor': '4 m', 'rotorLabel': 'Rotor diameter', 'capacityFactor': '10%', 'bessValue': '5 kWh', 'bessLabel': 'Storage', 'solarEquivalent': '2 kW', 'verdict': {'tone': 'mid', 'text': 'Trial wind estimate'}},
        'battery': {'capacity': '1 MWh', 'plant': '250 kW', 'plantLabel': 'Solar plant', 'energyUsed': '800 kWh', 'pcs': '100 kW', 'ah': '2000 Ah', 'ahLabel': 'Capacity', 'modules': '20', 'modulesLabel': 'Modules', 'recharge': '200 kW', 'area': '1 acre', 'areaLabel': 'Area', 'chargeTime': '5 hours', 'chargeTimeLabel': 'Charging', 'gridChargeTime': '4 hours', 'gridChargeTimeLabel': 'Grid', 'cRate': '0.1C', 'life': '10 years', 'lifeLabel': 'Life', 'note': 'Trial battery estimate'},
    }

    def respond(route, status, data):
        route.fulfill(status=status, content_type='application/json', body=json.dumps(data))

    def intercept(route):
        request = route.request
        parsed = urlparse(request.url)
        if parsed.path == '/api/account/session':
            respond(route, 200 if state['signed_in'] else 401, {'user': {**user, 'credits': state['credits']}, 'csrfToken': 'test-csrf'} if state['signed_in'] else {'error': 'Sign in'})
        elif parsed.path in ('/api/account/login', '/api/account/register'):
            body = request.post_data_json
            assert body['email'] == 'trial@example.test'
            if body['password'] != 'Test-only-password-123!':
                respond(route, 401, {'error': 'Email or password is incorrect.'})
                return
            if parsed.path.endswith('/register'):
                assert body['name'] == 'Trial User'
                assert body['mobile'] == '+919876543210'
            state['signed_in'] = True
            respond(route, 201 if parsed.path.endswith('/register') else 200, {'user': user, 'csrfToken': 'test-csrf'})
        elif parsed.path == '/api/account/submit':
            body = request.post_data_json
            state['calls'].append(body)
            assert request.headers.get('x-csrf-token') == 'test-csrf'
            if state['fail']:
                state['fail'] = False
                respond(route, 503, {'error': 'Temporary failure. Please retry.'})
                return
            if body['id'] not in state['ids']:
                state['ids'].append(body['id'])
                state['credits'] -= 5
                if state['fail_after_charge']:
                    state['fail_after_charge'] = False
                    respond(route, 503, {'error': 'Response lost. Please retry.'})
                    return
            respond(route, 200, {'user': {**user, 'credits': state['credits']}, 'results': results[body['tool']]})
        elif parsed.path == '/api/account/logout':
            state['signed_in'] = False
            route.fulfill(status=204)
        elif parsed.path.startswith('/api/'):
            respond(route, 200, {'items': []})
        elif parsed.hostname not in ('localhost', '127.0.0.1'):
            route.abort()
        else:
            route.continue_()

    page.route('**/*', intercept)

    def navigate(path):
        page.goto(BASE + path)
        page.wait_for_load_state('networkidle')

    try:
        navigate('/login')
        expect(page.get_by_label('Email', exact=True)).to_be_visible()
        expect(page.get_by_label('Password', exact=True)).to_be_visible()
        page.get_by_label('Email', exact=True).fill('trial@example.test')
        page.get_by_label('Password', exact=True).fill('wrong-password')
        page.get_by_role('button', name='Log in', exact=True).click()
        expect(page.get_by_role('alert')).to_contain_text('Email or password is incorrect.')
        page.get_by_role('button', name='Register', exact=True).click()
        page.get_by_label('Name', exact=True).fill('Trial User')
        page.get_by_label('Email', exact=True).fill('trial@example.test')
        page.get_by_label('Mobile number', exact=True).fill('+919876543210')
        page.get_by_label('Password', exact=True).fill('Test-only-password-123!')
        page.screenshot(path=str(SHOTS / 'register-desktop.png'), full_page=True)
        page.get_by_role('button', name='Register', exact=True).click()
        expect(page).to_have_url(BASE + '/tools')
        state['signed_in'] = False
        navigate('/login')
        page.screenshot(path=str(SHOTS / 'login-desktop.png'), full_page=True)
        navigate('/')
        header = page.locator('#site-header')
        expect(header.get_by_role('link', name='Register / Login', exact=True)).to_be_visible()
        expect(header.get_by_role('link', name='Upgrade Now', exact=True)).to_have_count(0)
        for width in [1440, 1280, 390, 320]:
            page.set_viewport_size({'width': width, 'height': 844})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            expect(header.get_by_role('link', name='Register / Login', exact=True)).to_be_visible()
            page.screenshot(path=str(SHOTS / f'header-{width}.png'))
        page.set_viewport_size({'width': 1440, 'height': 1000})
        expect(page.locator('#calculator')).to_have_count(0)
        expect(page.locator('#panel-designer')).to_have_count(0)
        pricing = page.locator('#pricing')
        pricing.scroll_into_view_if_needed()
        expect(pricing.get_by_role('heading', name='Monthly', exact=True)).to_be_visible()
        expect(pricing.get_by_role('heading', name='Yearly', exact=True)).to_be_visible()
        expect(pricing.get_by_text('₹1,299', exact=True)).to_be_visible()
        expect(pricing.get_by_text('₹14,999', exact=True)).to_be_visible()
        expect(pricing.get_by_text('Save ₹589', exact=True)).to_be_visible()
        expect(pricing.get_by_role('link', name='Upgrade Now: Monthly plan', exact=True)).to_have_attribute('href', '/panel-designer')
        expect(pricing.get_by_role('link', name='Upgrade Now: Yearly plan', exact=True)).to_have_attribute('href', '/panel-designer')
        pricing.screenshot(path=str(SHOTS / 'pricing-desktop.png'))
        for width in [390, 320]:
            page.set_viewport_size({'width': width, 'height': 844})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        pricing.screenshot(path=str(SHOTS / 'pricing-mobile.png'))
        pricing.get_by_role('link', name='Upgrade Now: Yearly plan', exact=True).click()
        expect(page).to_have_url(BASE + '/panel-designer')
        navigate('/login')
        expect(page.get_by_role('button', name='Log in', exact=True)).to_be_visible()
        page.set_viewport_size({'width': 1440, 'height': 1000})
        navigate('/tools')
        expect(page).to_have_url(BASE + '/login')
        expect(page.get_by_role('button', name='Log in', exact=True)).to_be_visible()
        calculator = page.locator('#calculator')
        expect(calculator.get_by_role('button', name='Submit · 5 credits')).to_have_count(0)
        navigate('/#panel-designer')
        expect(page).to_have_url(BASE + '/login?tool=panel-designer')
        designer = page.locator('#panel-designer')

        page.get_by_label('Email', exact=True).fill('trial@example.test')
        page.get_by_label('Password', exact=True).fill('Test-only-password-123!')
        page.get_by_role('button', name='Log in', exact=True).click()
        expect(page).to_have_url(BASE + '/tools?tab=panel-designer')
        navigate('/login')
        expect(page).to_have_url(BASE + '/tools')
        workspace_nav = page.get_by_role('navigation', name='Workspace', exact=True)
        expect(workspace_nav.get_by_role('link', name='Back', exact=True)).to_have_attribute('href', '/')
        expect(workspace_nav.get_by_role('link', name='Website', exact=True)).to_have_count(0)
        expect(page.locator('header img')).to_have_count(0)
        expect(page.get_by_role('link', name='Solvix tools', exact=True)).to_have_count(0)
        page.emulate_media(reduced_motion='no-preference')
        navigate('/tools?tab=panel-designer')
        page.wait_for_function("document.documentElement.classList.contains('lenis')")
        page.wait_for_function('document.documentElement.scrollHeight > innerHeight + 600')
        page.mouse.move(20, 500)
        page.mouse.wheel(0, 600)
        page.wait_for_function('scrollY > 100')
        page.evaluate("window.scrollTo({top:0, behavior:'instant'})")
        page.emulate_media(reduced_motion='reduce')
        navigate('/tools')
        assert not page.evaluate("document.documentElement.classList.contains('lenis')")
        workspace_tabs = page.get_by_role('tablist', name='Engineering tools', exact=True)
        expect(workspace_tabs.get_by_role('tab')).to_have_count(2)
        expect(page.get_by_role('heading', name='Solar, Wind & Storage Calculator', exact=True)).to_be_visible()
        expect(page.get_by_text('20 / 20 credits', exact=True)).to_be_visible()
        expect(calculator.get_by_text('4 kW', exact=True)).to_have_count(0)
        state['fail'] = True
        calculator.get_by_role('button', name='Submit · 5 credits', exact=True).click()
        expect(calculator.get_by_role('alert')).to_contain_text('Temporary failure')
        expect(page.get_by_text('20 / 20 credits', exact=True)).to_be_visible()
        calculator.get_by_role('button', name='Submit · 5 credits', exact=True).click()
        expect(page.get_by_text('15 / 20 credits', exact=True)).to_be_visible()
        expect(calculator.get_by_text('4 kW', exact=True)).to_be_visible()
        assert state['calls'][0]['id'] == state['calls'][1]['id']
        workspace_tabs.get_by_role('tab', name='Panel Designer Basic', exact=True).click()
        expect(page.get_by_role('heading', name='Solvix Panel Designer Basic', exact=True)).to_be_visible()
        page.locator('#pd-name').fill('Keep my panel inputs')
        workspace_tabs.get_by_role('tab', name='Solar, Wind & Storage', exact=True).click()
        expect(calculator.get_by_text('4 kW', exact=True)).to_be_visible()
        expect(page.get_by_text('15 / 20 credits', exact=True)).to_be_visible()
        workspace_tabs.get_by_role('tab', name='Panel Designer Basic', exact=True).click()
        expect(page.locator('#pd-name')).to_have_value('Keep my panel inputs')
        workspace_tabs.get_by_role('tab', name='Solar, Wind & Storage', exact=True).click()
        expect(workspace_tabs.get_by_role('tab', name='Solar, Wind & Storage', exact=True)).to_have_attribute('aria-selected', 'true')
        page.screenshot(path=str(SHOTS / 'workspace-desktop.png'))
        calculator.get_by_role('tab', name='Wind turbine').click()
        expect(calculator.get_by_text('Trial wind estimate')).to_have_count(0)
        calculator.get_by_role('button', name='Submit · 5 credits', exact=True).click()
        expect(page.get_by_text('10 / 20 credits', exact=True)).to_be_visible()
        expect(calculator.get_by_text('Trial wind estimate')).to_be_visible()
        calculator.get_by_role('tab', name='Battery backup').click()
        calculator.get_by_role('button', name='Submit · 5 credits', exact=True).click()
        expect(page.get_by_text('5 / 20 credits', exact=True)).to_be_visible()
        expect(calculator.get_by_text('Trial battery estimate')).to_be_visible()
        state['fail_after_charge'] = True
        calculator.get_by_role('button', name='Submit · 5 credits', exact=True).click()
        expect(calculator.get_by_role('alert')).to_contain_text('Response lost')
        page.evaluate("window.dispatchEvent(new Event('visibilitychange'))")
        expect(page.get_by_text('0 / 20 credits', exact=True)).to_be_visible()
        expect(calculator.get_by_role('button', name='Submit · 5 credits', exact=True)).to_be_enabled()
        calculator.get_by_role('button', name='Submit · 5 credits', exact=True).click()
        expect(page.get_by_text('Your free trial credits have ended. Subscribe to get Premium.', exact=True)).to_be_visible()
        expect(calculator.get_by_text('Trial battery estimate')).to_be_visible()
        expect(calculator.get_by_role('button', name='Submit · 5 credits', exact=True)).to_be_disabled()
        page.screenshot(path=str(SHOTS / 'trial-exhausted-desktop.png'))
        workspace_tabs.get_by_role('tab', name='Panel Designer Basic', exact=True).click()
        expect(page).to_have_url(BASE + '/tools?tab=panel-designer')
        expect(page.get_by_text('0 / 20 credits', exact=True)).to_be_visible()
        expect(designer.get_by_role('button', name='Submit · 5 credits', exact=True)).to_be_disabled()
        designer.get_by_role('button', name='Load example panel', exact=True).click()
        expect(page.locator('#pd-H')).to_have_value('800')
        expect(page.locator('#pd-summary')).to_have_count(0)
        expect(designer.get_by_text('Net sheet weight', exact=True)).to_have_count(0)
        for width in [390, 320]:
            page.set_viewport_size({'width': width, 'height': 844})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            expect(workspace_tabs.get_by_role('tab', name='Panel Designer Basic', exact=True)).to_be_visible()
        page.screenshot(path=str(SHOTS / 'workspace-mobile.png'))
        navigate('/tools?tab=panel-designer')
        expect(workspace_tabs.get_by_role('tab', name='Panel Designer Basic', exact=True)).to_have_attribute('aria-selected', 'true')
        workspace_nav.get_by_role('link', name='Back', exact=True).click()
        expect(page).to_have_url(BASE + '/')
        expect(page.get_by_role('heading', name='Your engineering workspace', exact=True)).to_have_count(0)
        navigate('/subscription')
        expect(page.get_by_text('₹1,299', exact=True)).to_be_visible()
        expect(page.get_by_text('₹14,999', exact=True)).to_be_visible()
        for period, title, price in [('monthly', 'Monthly Premium plan', '₹1,299 per month'), ('yearly', 'Yearly Premium plan', '₹14,999 per year')]:
            page.get_by_role('button', name=f'Choose {period}', exact=True).click()
            dialog = page.get_by_role('dialog')
            expect(dialog.get_by_role('heading', name=title, exact=True)).to_be_visible()
            expect(dialog).to_contain_text(price)
            expect(dialog.get_by_role('button', name='Checkout coming soon', exact=True)).to_be_disabled()
            page.keyboard.press('Escape')
            expect(dialog).not_to_be_visible()
        page.set_viewport_size({'width': 390, 'height': 844})
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=str(SHOTS / 'subscription-mobile.png'), full_page=True)
        page.get_by_role('button', name='Sign out', exact=True).click()
        expect(page.get_by_role('link', name='Start free trial', exact=True)).to_be_visible()
        navigate('/login')
        expect(page.get_by_role('button', name='Log in', exact=True)).to_be_visible()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=str(SHOTS / 'login-mobile.png'), full_page=True)
        assert not errors, errors
        assert len(state['ids']) == 4
        print('PASS: Back navigation, logo removal, smooth scroll/reduced motion, monthly/yearly pricing, protected workspace, retained inputs/results, retry UUID, shared credits, logout and mobile.')
    except Exception:
        page.screenshot(path=str(SHOTS / 'failure.png'), full_page=True)
        print('Browser errors:', errors)
        print(page.locator('body').inner_text()[:4000])
        raise
    finally:
        browser.close()

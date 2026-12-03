"""Public panel-template regression with mocked APIs only; no database required."""
import json
import os
import re
from datetime import datetime, timedelta, timezone
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('PANEL_TEST_URL', 'http://127.0.0.1:5186')
samples = json.loads((Path(__file__).resolve().parents[2] / 'backend/tests/fixtures/calculator-baseline.json').read_text())
sample = next(item for item in samples if item['kind'] == 'panel')
data = {key: value for key, value in sample['inputs'].items() if key != 'name'}
template = {'publicId': 'public-fixture', 'name': 'Browser test distribution panel', 'data': data}
user = {'id': 'fixture', 'displayName': 'Browser Test', 'email': 'browser@example.test', 'credits': 20, 'trialEndsAt': None}
session = {'user': user, 'csrfToken': 'fixture-csrf', 'expiresAt': (datetime.now(timezone.utc) + timedelta(hours=12)).isoformat()}

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    errors, submissions = [], []
    page.on('pageerror', lambda error: errors.append(str(error)))
    published = {'value': True}

    def intercept(route):
        parsed = urlparse(route.request.url)
        if parsed.path == '/api/account/session':
            route.fulfill(status=200, json=session)
        elif parsed.path == '/api/account/submit':
            body = route.request.post_data_json
            assert body['tool'] == 'panel'
            assert body['inputs'] == {'name': template['name'], **data}
            submissions.append(body)
            route.fulfill(status=200, json={'user': {**user, 'credits': 15}, 'results': sample['results']})
        elif parsed.path == '/api/panel-jobs':
            route.fulfill(status=200, json={'items': [template] if published['value'] else []})
        elif parsed.path.startswith('/api/'):
            route.fulfill(status=200, json={'blocks': {}})
        elif parsed.hostname not in ('localhost', '127.0.0.1'):
            route.abort()
        else:
            route.continue_()

    page.route('**/*', intercept)
    try:
        page.goto(BASE + '/tools?tab=panel-designer', wait_until='networkidle')
        templates = page.get_by_role('region', name='Published panel designs')
        load = templates.get_by_role('button', name='Load design: ' + template['name'])
        expect(load).to_be_visible()
        load.click()
        expect(page.locator('#pd-name')).to_have_value(template['name'])
        page.locator('#panel-designer').get_by_role('button', name='Submit · 5 credits', exact=True).click()
        expect(page.locator('#pd-summary')).to_have_value(re.compile(template['name']))
        assert len(submissions) == 1
        page.get_by_role('button', name='Save this job', exact=True).click()
        saved = page.evaluate("JSON.parse(localStorage.getItem('svx_pd_jobs'))")
        assert len(saved) == 1 and saved[0]['name'] == template['name']
        for width in [390, 320]:
            page.set_viewport_size({'width': width, 'height': 844})
            templates.scroll_into_view_if_needed()
            expect(load).to_be_visible()
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), page.evaluate("({width:innerWidth, overflow:Array.from(document.querySelectorAll('body *')).filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,10).map(e=>({tag:e.tagName,cls:e.className,text:e.textContent.slice(0,60)}))})")
        page.locator('#pd-name').fill('Unsaved custom panel')
        page.once('dialog', lambda dialog: dialog.dismiss())
        load.click()
        expect(page.locator('#pd-name')).to_have_value('Unsaved custom panel')
        published['value'] = False
        page.reload(wait_until='networkidle')
        expect(page.get_by_text('No published designs yet. Start a new panel below.')).to_be_visible()
        assert not errors, errors
        print('PASS: public template loading, calculation submission, mobile, unsaved-change protection and empty state; mocked APIs only.')
    finally:
        browser.close()

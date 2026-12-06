"""Thought Line appears before each reply, without duplicate or out-of-order messages."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('CHAT_TEST_URL', 'http://localhost:5173')
SHOTS = Path(r'C:\Users\viplav\AppData\Local\Temp\opencode\chat-thought-line')
SHOTS.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    for preference, width in (('no-preference', 1440), ('no-preference', 390), ('reduce', 390)):
        page = browser.new_page(viewport={'width': width, 'height': 900}, reduced_motion=preference)
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/api/**', lambda route: route.fulfill(
            status=200, content_type='application/json', body='{"items":[]}'))
        page.goto(BASE, wait_until='networkidle')
        page.evaluate('document.fonts.ready')
        page.get_by_role('button', name='Ask Solvix', exact=True).click()
        chat = page.get_by_role('dialog', name='Ask Solvix assistant')
        send = chat.get_by_role('button', name='Send', exact=True)
        expect(send).to_be_disabled()
        expect(chat.locator('[data-chat-message="bot"]')).to_have_count(1)
        chat.get_by_label('Ask a question', exact=True).fill('Solar subsidy')
        started = page.evaluate('performance.now()')
        send.click()
        indicator = chat.locator('[data-chat-preparing]')
        expect(indicator).to_be_visible()
        expect(indicator.get_by_role('status')).to_have_text('Preparing your reply…')
        expect(send).to_be_disabled()
        expect(chat.get_by_role('button', name='Battery backup', exact=True)).to_be_disabled()
        expect(chat.locator('[data-chat-message="user"]')).to_have_count(1)
        expect(chat.locator('[data-chat-message="bot"]')).to_have_count(1)
        if preference == 'reduce':
            expect(indicator.locator('[data-shimmer]')).to_have_count(0)
        else:
            assert 'thought-line-shimmer' in indicator.locator('[data-shimmer]').evaluate('(el) => getComputedStyle(el).animationName')
        chat.screenshot(path=str(SHOTS / f'{preference}-{width}.png'))
        chat.get_by_label('Ask a question', exact=True).fill('Battery backup')
        chat.locator('form').evaluate('(form) => form.requestSubmit()')
        expect(chat.locator('[data-chat-message="user"]')).to_have_count(1)
        expect(indicator).to_have_count(0)
        assert page.evaluate('performance.now()') - started >= 1500
        expect(chat.locator('[data-chat-message="bot"]')).to_have_count(2)
        expect(chat.locator('[data-chat-message="bot"]').last).to_contain_text('PM Surya Ghar')
        # A quick chip also shows the indicator, and closing/reopening keeps the same pending reply.
        chat.get_by_role('button', name='Battery backup', exact=True).click()
        expect(indicator).to_be_visible()
        chat.get_by_role('button', name='Close assistant').click()
        page.get_by_role('button', name='Ask Solvix', exact=True).click()
        expect(indicator).to_be_visible()
        expect(indicator).to_have_count(0)
        expect(chat.locator('[data-chat-message="bot"]')).to_have_count(3)
        expect(chat.locator('[data-chat-message="bot"]').last).to_contain_text('battery backup calculator')
        expect(chat.locator('[data-chat-message="user"]')).to_have_count(2)
        assert chat.evaluate('(el) => el.scrollWidth <= el.clientWidth')
        assert not errors, errors
        page.close()
    browser.close()
    print('PASS: Thought Line before typed/chip replies, duplicate guard, reopen, mobile, reduced motion')

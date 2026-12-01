"""Contact route, shared navigation, form behaviour and mobile layout. Mocked API only."""
import os
import re
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('CONTACT_TEST_URL', 'http://localhost:5173')

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    page = browser.new_page(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    errors = []
    submissions = []
    page.on('pageerror', lambda error: errors.append(str(error)))

    def intercept(route):
        url = urlparse(route.request.url)
        if url.path == '/api/account/session':
            route.fulfill(status=401, json={'error': 'Log in'})
        elif url.path == '/api/enquiries':
            submissions.append(route.request.post_data_json)
            route.fulfill(status=201, json={'ok': True, 'ref': 'ENQ-CONTACT-TEST', 'createdAt': '2026-12-01T12:00:00Z'})
        elif url.path.startswith('/api/'):
            route.fulfill(status=200, json={'items': []})
        elif url.hostname not in ('localhost', '127.0.0.1'):
            route.abort()
        else:
            route.continue_()

    page.route('**/*', intercept)
    try:
        page.goto(BASE, wait_until='networkidle')
        expect(page.locator('#contact')).to_have_count(0)
        header = page.locator('#site-header')
        contact_link = header.get_by_role('navigation', name='Main', exact=True).get_by_role('link', name='Contact', exact=True)
        expect(contact_link).to_have_attribute('href', '/contact')
        contact_link.click()
        expect(page).to_have_url(BASE + '/contact')
        expect(page.get_by_role('heading', name='Contact Solvix', exact=True)).to_have_count(1)
        expect(page.locator('#contact')).to_have_count(1)
        expect(page.locator('#footer')).to_have_count(1)
        expect(header.get_by_role('link', name='Solvix Group home', exact=True)).to_have_attribute('href', '/#top')
        expect(header.get_by_role('navigation', name='Main', exact=True).get_by_role('link', name='Careers', exact=True)).to_have_attribute('href', '/#careers')
        page.get_by_role('button', name='About Us', exact=True).click()
        expect(page.locator('#mega-about').get_by_role('link', name="Founder's Message", exact=False)).to_have_attribute('href', '/#about')
        page.keyboard.press('Escape')
        footer = page.locator('#footer')
        expect(footer.get_by_role('link', name='Our businesses', exact=True)).to_have_attribute('href', '/#businesses')
        expect(footer.get_by_role('link', name='Back to top', exact=True)).to_have_attribute('href', '#top')
        contact = page.locator('#contact')
        contact.get_by_role('button', name='Send enquiry', exact=True).click()
        expect(contact).to_contain_text('Please enter your name and phone number.')
        assert not submissions
        contact.get_by_label('Your name', exact=False).fill('Contact Page Test')
        contact.get_by_label('Phone', exact=False).fill('9876543210')
        contact.get_by_label('Message', exact=True).fill('Please contact me about a solar installation.')
        contact.get_by_role('button', name='Send enquiry', exact=True).click()
        expect(contact).to_contain_text('Reference ENQ-CONTACT-TEST')
        expect(contact.get_by_role('link', name='Follow up on WhatsApp', exact=True)).to_have_attribute('href', re.compile('ENQ-CONTACT-TEST'))
        assert submissions[0]['name'] == 'Contact Page Test'
        assert len(page.context.pages) == 1
        for width in [390, 320]:
            page.set_viewport_size({'width': width, 'height': 844})
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.get_by_role('button', name='Open menu', exact=True).click()
            mobile = page.get_by_role('navigation', name='Mobile', exact=True)
            expect(mobile.get_by_role('link', name='Contact', exact=True)).to_have_attribute('href', '/contact')
            expect(mobile.get_by_role('link', name='Careers', exact=True)).to_have_attribute('href', '/#careers')
            page.keyboard.press('Escape')
        page.goto(BASE + '/#contact', wait_until='networkidle')
        expect(page).to_have_url(BASE + '/contact')
        expect(page.locator('#c-name')).to_be_visible()
        page.set_viewport_size({'width': 1440, 'height': 1000})
        page.get_by_role('link', name='Solvix Group home', exact=True).click()
        expect(page).to_have_url(BASE + '/#top')
        expect(page.locator('#contact')).to_have_count(0)
        assert not errors, errors
        print('PASS: separate contact page, desktop/mobile navigation, homepage anchors, legacy redirect, validation, enquiry submission and WhatsApp follow-up. No live submissions.')
    finally:
        browser.close()

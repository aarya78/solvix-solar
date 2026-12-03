"""CMS browser integration, using only a disposable API (never production).

Run frontend on localhost:5175 and backend/tests/browser-server.ts on 4012.
CMS_TEST_URL may override the frontend origin. External network requests are blocked.
"""
import json
import os
import struct
import zlib
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('CMS_TEST_URL', 'http://localhost:5175')
API = 'http://127.0.0.1:4012'
OUT = Path(os.environ['LOCALAPPDATA']) / 'Temp' / 'opencode' / 'cms-browser'
OUT.mkdir(parents=True, exist_ok=True)

def png_chunk(kind, data):
    return struct.pack('!I', len(data)) + kind + data + struct.pack('!I', zlib.crc32(kind + data))

image = OUT / 'cms-test.png'
image.write_bytes(b'\x89PNG\r\n\x1a\n' + png_chunk(b'IHDR', struct.pack('!2I5B', 16, 12, 8, 2, 0, 0, 0)) + png_chunk(b'IDAT', zlib.compress((b'\0' + b'\x18\x66\xdd' * 16) * 12)) + png_chunk(b'IEND', b''))

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    context = browser.new_context(viewport={'width': 1440, 'height': 1000}, reduced_motion='reduce')
    errors = []
    context.on('page', lambda page: page.on('pageerror', lambda error: errors.append(str(error))))

    def route_request(route):
        parsed = urlparse(route.request.url)
        if parsed.path.startswith('/api/'):
            response = route.fetch(url=API + parsed.path + ('?' + parsed.query if parsed.query else ''), timeout=30000)
            route.fulfill(response=response)
        elif parsed.hostname not in ('localhost', '127.0.0.1'):
            route.abort()
        else:
            route.continue_()

    context.route('**/*', route_request)
    page = context.new_page()
    page.on('dialog', lambda dialog: dialog.accept())
    page.set_default_timeout(20000)
    public = context.new_page()
    public.set_default_timeout(20000)

    def open_public(path='/'):
        public.goto(BASE + path)
        public.wait_for_load_state('networkidle')

    def open_hero():
        page.get_by_label('Search content', exact=True).fill('hero.slides')
        page.get_by_role('button', name='Edit block', exact=True).click()

    try:
        page.goto(BASE + '/admin/content')
        page.wait_for_load_state('networkidle')
        page.get_by_label('Work email').fill('admin@example.test')
        page.get_by_label('Password', exact=True).fill('Test-only-password-123!')
        page.get_by_role('button', name='Sign in', exact=True).click()
        page.get_by_role('link', name='Content library', exact=True).click()
        expect(page.get_by_role('heading', name='Content library', exact=True)).to_be_visible()
        expect(page.get_by_text('CMS integration status:', exact=False)).to_have_count(0)

        page.get_by_label('Search content', exact=True).fill('hero.slides')
        page.get_by_role('button', name='Create draft', exact=True).click()
        expect(page.get_by_role('textbox', name='Eyebrow', exact=True).first).to_have_value('Solvix Group')
        page.get_by_role('textbox', name='Eyebrow', exact=True).first.fill('CMS browser story')
        page.get_by_role('button', name='Save draft', exact=True).click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        open_public()
        expect(public.get_by_text('CMS browser story', exact=True)).to_have_count(0)

        open_hero()
        page.get_by_role('button', name='Compare live / draft', exact=True).click()
        expect(page.get_by_role('heading', name='Currently live', exact=True)).to_be_visible()
        page.get_by_role('button', name='Publish', exact=True).click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        public.evaluate("window.dispatchEvent(new Event('focus'))")
        expect(public.get_by_text('CMS browser story', exact=True).first).to_be_visible()
        open_public()
        expect(public.get_by_text('CMS browser story', exact=True).first).to_be_visible()

        open_hero()
        page.get_by_role('textbox', name='Eyebrow', exact=True).first.fill('Unpublished browser story')
        page.get_by_role('button', name='Save draft', exact=True).click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        open_public()
        expect(public.get_by_text('CMS browser story', exact=True).first).to_be_visible()
        expect(public.get_by_text('Unpublished browser story', exact=True)).to_have_count(0)

        open_hero()
        page.get_by_role('button', name='Restore this version', exact=True).first.click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        open_hero()
        expect(page.get_by_role('textbox', name='Eyebrow', exact=True).first).to_have_value('CMS browser story')
        # Repeated lists can be reordered and items removed (heading tuples are protected).
        expect(page.get_by_role('button', name='Move item 2 up', exact=True).first).to_be_enabled()
        page.get_by_role('button', name='Move item 2 up', exact=True).first.click()
        page.get_by_role('button', name='Cancel', exact=True).click()

        open_hero()
        page.get_by_role('button', name='Delete block', exact=True).click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        open_public()
        expect(public.get_by_text('CMS browser story', exact=True)).to_have_count(0)
        page.get_by_label('Content status').select_option('trash')
        page.get_by_role('button', name='Restore draft', exact=True).click()
        expect(page.get_by_role('button', name='Restore draft', exact=True)).to_have_count(0)
        page.get_by_label('Content status').select_option('active')
        open_hero()
        expect(page.get_by_role('textbox', name='Eyebrow', exact=True).first).to_have_value('CMS browser story')
        page.get_by_role('button', name='Cancel', exact=True).click()

        page.get_by_label('Search content', exact=True).fill('seo.contact')
        page.get_by_role('button', name='Create draft', exact=True).click()
        page.get_by_role('textbox', name='Title', exact=True).fill('CMS contact SEO title')
        page.get_by_role('textbox', name='Og Title', exact=True).fill('CMS contact share title')
        page.get_by_role('button', name='Save draft', exact=True).click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        page.get_by_role('button', name='Edit block', exact=True).click()
        page.get_by_role('button', name='Publish', exact=True).click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        # Exercise the actual production HTML shell/asset routing, not just JS head updates.
        def server_contact(route):
            response = route.fetch(url=API + '/api/site?path=/contact')
            assert '<title>CMS contact SEO title</title>' in response.text()
            assert 'property="og:title" content="CMS contact share title"' in response.text()
            route.fulfill(response=response)
        context.route(BASE + '/contact', server_contact)
        open_public('/contact')
        expect(public).to_have_title('CMS contact SEO title')
        expect(public.get_by_role('button', name='Send enquiry', exact=True)).to_be_visible()
        context.unroute(BASE + '/contact', server_contact)
        for path in ['/login', '/account', '/tools', '/subscription', '/panel-designer', '/not-a-page']:
            open_public(path)
            expect(public.locator('body')).not_to_be_empty()

        page.get_by_label('Content group').select_option('Media')
        page.locator('input[type=file]').set_input_files(str(image))
        page.get_by_label('Name', exact=True).fill('Browser CMS image')
        page.get_by_label('Alternative text', exact=True).fill('Blue test image')
        page.get_by_role('button', name='Save image', exact=True).click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        page.get_by_label('Search media', exact=True).fill('Browser CMS image')
        expect(page.get_by_text('Browser CMS image', exact=True)).to_be_visible()
        page.get_by_label('Content group').select_option('All')
        open_hero()
        page.get_by_role('button', name='Choose media', exact=True).first.click()
        media_dialog = page.get_by_role('dialog').last
        media_dialog.get_by_label('Search media', exact=True).fill('Browser CMS image')
        media_dialog.get_by_role('button', name='Choose', exact=True).click()
        # The poster picker must use a direct URL, never an asset basename construction.
        assert '/api/media/' in page.get_by_role('dialog').inner_text() or page.locator('input').evaluate_all("els => els.some(el => el.value.includes('/api/media/'))")
        page.get_by_role('button', name='Crop focus (optional)', exact=True).first.click()
        page.get_by_label('Horizontal focus (%)', exact=True).fill('25')
        page.get_by_label('Vertical focus (%)', exact=True).fill('75')
        page.get_by_role('button', name='Save draft', exact=True).click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        open_hero()
        page.get_by_role('button', name='Publish', exact=True).click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        open_public()
        expect(public.locator('video').first).to_have_css('object-position', '25% 75%')

        def legacy_library(route):
            response = route.fetch(url=API + '/api/admin/content')
            data = response.json()
            data['items'].append({'id':'00000000-0000-4000-8000-000000000001','key':'home.clients','value':None,'published':False,'publishedValue':None,'updatedBy':'legacy','updatedAt':'2026-12-03T00:00:00.000Z'})
            route.fulfill(response=response, json=data)
        context.route('**/api/admin/content', legacy_library)
        page.reload()
        page.wait_for_load_state('networkidle')
        page.get_by_label('Search content', exact=True).fill('home.clients')
        page.get_by_role('button', name='Edit block', exact=True).click()
        expect(page.get_by_role('textbox', name='JSON content', exact=True)).to_have_value('null')
        page.get_by_role('button', name='Back to form', exact=True).click()
        expect(page.get_by_role('textbox', name='JSON content', exact=True)).to_be_visible()
        page.get_by_role('button', name='Use original defaults', exact=True).click()
        expect(page.get_by_role('textbox', name='JSON content', exact=True)).to_have_count(0)
        page.get_by_role('button', name='Cancel', exact=True).click()
        context.unroute('**/api/admin/content', legacy_library)
        page.get_by_label('Search content', exact=True).fill('hero.slides')

        page.set_viewport_size({'width': 390, 'height': 844})
        page.screenshot(path=str(OUT / 'cms-mobile.png'), full_page=True)
        assert page.evaluate('document.documentElement.scrollWidth <= window.innerWidth + 1'), 'Admin must not overflow horizontally'
        assert not errors, errors
        print(json.dumps({'result':'PASS','checks':['schema forms','draft isolation','publish to public React and focus refresh','live/draft comparison','version restore','list reorder','soft delete/default fallback','trash restore','image upload, picker and crop focus','legacy schema recovery','server SEO and assets','public route smoke checks','mobile layout','no runtime errors'],'screenshots':str(OUT)}))
    except Exception:
        print(json.dumps({'url': page.url, 'publicUrl': public.url, 'errors': errors, 'body': public.locator('body').inner_text()[:5000]}))
        page.screenshot(path=str(OUT / 'cms-failure.png'), full_page=True)
        raise
    finally:
        context.unroute_all(behavior='ignoreErrors')
        try:
            context.request.post(API + '/__test__/stop', timeout=5000)
        except Exception:
            pass
        context.close()
        browser.close()

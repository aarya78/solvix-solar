"""Energy story: scroll steps, expandable cards, focus, responsive/reduced motion."""
import os
from pathlib import Path
from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get('VISION_TEST_URL', 'http://localhost:5173')
SHOTS = Path(r'C:\Users\viplav\AppData\Local\Temp\opencode\vision-story')
SHOTS.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)
    errors = []

    def visit(preference, width=1440, height=900):
        page = browser.new_page(viewport={'width': width, 'height': height}, reduced_motion=preference)
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.route('**/api/**', lambda route: route.fulfill(
            status=200, content_type='application/json', body='{"items":[]}'))
        page.goto(BASE, wait_until='networkidle')
        return page

    page = visit('reduce')
    section = page.locator('#film')
    section.scroll_into_view_if_needed()
    assert section.evaluate('el => el.previousElementSibling.id') == 'about'
    expect(section.locator('video')).to_have_count(0)
    expect(section.locator('[data-vision-stage]')).to_have_attribute('data-step', '0')
    expect(section.get_by_role('heading', name='The Solvix energy journey')).to_be_visible()
    expect(section.locator('.vision-landscape')).to_be_hidden()
    section.get_by_role('button', name='Explore the journey').click()
    for index in range(8):
        expect(section.locator('[data-vision-stage]')).to_have_attribute('data-step', str(index + 1))
        expect(section.locator('.vision-bubble')).to_have_count(1)
        bubble = section.locator('.vision-current-bubble')
        bubble.click()
        dialog = page.get_by_role('dialog')
        expect(dialog).to_be_visible()
        expect(dialog.get_by_role('heading')).not_to_be_empty()
        expect(dialog.locator('.vision-detail-description')).not_to_be_empty()
        if index == 0:
            page.screenshot(path=str(SHOTS / 'detail-desktop.png'))
        page.keyboard.press('Escape')
        expect(dialog).to_have_count(0)
        expect(bubble).to_be_focused()
        if index < 7:
            section.get_by_role('button', name='Next energy step', exact=True).click()
    expect(section).to_have_attribute('data-phase', 'night')
    page.screenshot(path=str(SHOTS / 'night-desktop.png'))
    page.close()

    for width, height in ((1440, 900), (390, 844), (844, 390)):
        page = visit('no-preference', width, height)
        section = page.locator('#film')

        def scroll_to(index):
            section.evaluate('''(el, index) => {
                const start = el.getBoundingClientRect().top + scrollY - 76;
                const end = start + el.offsetHeight - innerHeight + 76;
                const stage = index < 0 ? 1 : index + 2;
                window.scrollTo({ top: start + (end - start) * stage / 9, behavior: 'instant' });
            }''', index)

        scroll_to(-1)
        expect(section.locator('[data-vision-stage]')).to_have_attribute('data-step', '0')
        expect(section.locator('.vision-landscape')).to_be_hidden()
        assert section.locator('.a.always').first.evaluate('(el) => getComputedStyle(el).animationPlayState') == 'paused'
        page.wait_for_function('getComputedStyle(document.querySelector(".vision-heading h2")).opacity > 0.99')
        page.screenshot(path=str(SHOTS / f'intro-{width}.png'))
        section.evaluate('''el => {
            const start = el.getBoundingClientRect().top + scrollY - 76;
            const distance = el.offsetHeight - innerHeight + 76;
            window.scrollTo({ top: start + distance * 1.5 / 9, behavior: 'instant' });
        }''')
        page.wait_for_function('''() => {
            const title = document.querySelector('.vision-heading').getBoundingClientRect();
            const scene = document.querySelector('.vision-landscape').getBoundingClientRect();
            return title.left < -innerWidth * 0.1 && scene.left > innerWidth * 0.1;
        }''')
        expect(section.locator('[data-vision-stage]')).to_have_attribute('data-step', '0')
        assert section.locator('.a.always').first.evaluate('(el) => getComputedStyle(el).animationPlayState') == 'paused'
        scroll_to(-1)
        section.get_by_role('button', name='Explore the journey').click()
        expect(section.locator('[data-vision-stage]')).to_have_attribute('data-step', '1')
        for index in range(8):
            scroll_to(index)
            expect(section.locator('[data-vision-stage]')).to_have_attribute('data-step', str(index + 1))
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            stage = section.locator('[data-vision-stage]').bounding_box()
            assert abs(stage['y'] - 76) < 2, stage
            assert stage['y'] + stage['height'] <= height + 2, stage
            landscape = section.locator('.vision-landscape').bounding_box()
            assert abs(landscape['width'] - width) < 2, landscape
            assert abs(landscape['height'] - stage['height']) < 2, landscape
            expect(section.locator('.vision-bubble')).to_have_count(1)
            page.wait_for_function('''() => {
                const bubble = document.querySelector('.vision-current').getBoundingClientRect();
                return bubble.left >= 0 && bubble.right <= innerWidth + 1
                    && bubble.top >= 76 && bubble.bottom <= innerHeight;
            }''')
            if index == 0:
                page.screenshot(path=str(SHOTS / f'day-{width}.png'))
        section.locator('.vision-current-bubble').click()
        expect(page.get_by_role('dialog')).to_be_visible()
        page.screenshot(path=str(SHOTS / f'detail-{width}.png'))
        page.get_by_role('button', name='Close step details').click()
        expect(page.get_by_role('dialog')).to_have_count(0)
        scroll_to(6)
        expect(section.locator('[data-vision-stage]')).to_have_attribute('data-step', '7')
        scroll_to(1)
        expect(section.locator('.vision-current-title')).to_have_text('Energy Storage')
        section.locator('.vision-current-bubble').click()
        expect(page.get_by_role('dialog').get_by_role('heading')).to_have_text('Energy Storage')
        page.locator('.vision-modal-backdrop').click(position={'x': 5, 'y': 100})
        expect(page.get_by_role('dialog')).to_have_count(0)
        if width == 1440:
            scroll_to(-1)
            expect(section.locator('[data-vision-stage]')).to_have_attribute('data-step', '0')
            page.mouse.move(600, 500)
            page.mouse.wheel(0, 150)
            expect(section.locator('[data-vision-stage]')).to_have_attribute('data-step', '1', timeout=10000)
        page.close()

    assert not errors, errors
    browser.close()
    print('PASS: all 8 steps, scroll progression, dialogs/Escape/focus, night scene, mobile/landscape, reduced motion')

import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import express from 'express'
import { contentDefaults } from '../src/cms/catalog.js'
import { createSiteRouter } from '../src/cms/site.js'
import type { PublicContentStore } from '../src/cms/store.js'
import type { AccountStore } from '../src/account/store.js'

process.env.NODE_ENV = 'test'
process.env.DATABASE_URL = 'postgresql://unused:unused@127.0.0.1:1/unused'
const { createApp } = await import('../src/app.js')
const { pool } = await import('../src/db/index.js')

const imageId = '00000000-0000-4000-8000-000000000001'
const image = Buffer.from('existing-image-bytes')
const news = [{ title: 'Published update', link: 'https://example.test/news', date: '', source: 'News' }]
const content: PublicContentStore = {
  publishedContent: async () => [
    { key: 'site.settings', value: { ...contentDefaults['site.settings'], name: 'Published site name' } },
    { key: 'panel.settings', value: { private: true } },
    { key: 'unregistered.private', value: { secret: true } },
  ],
  publishedNews: async () => news,
  publishedPanels: async () => [],
  media: { read: async id => id === imageId ? { data: image, digest: 'existing-digest', mime: 'image/webp' } : undefined },
}

test('public reads survive removal; all retired operations endpoints are 404 without database access', async t => {
  const query = t.mock.method(pool, 'query', () => { throw new Error('Database access forbidden in this test') })
  const connect = t.mock.method(pool, 'connect', () => { throw new Error('Database access forbidden in this test') })
  const account = new Proxy({} as AccountStore, { get: () => () => { throw new Error('Unexpected customer store access') } })
  const server = createApp(undefined, content, account).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  t.after(() => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())))

  const response = await fetch(base + '/api/cms')
  assert.equal(response.status, 200)
  const { blocks } = await response.json()
  assert.equal(blocks['site.settings'].name, 'Published site name')
  assert.equal(blocks['panel.settings'], undefined)
  assert.equal(blocks['unregistered.private'], undefined)
  assert.equal((await fetch(base + '/api/cms', { headers: { 'If-None-Match': response.headers.get('etag')! } })).status, 304)
  assert.deepEqual(await (await fetch(base + '/api/news?topic=solar')).json(), news)
  assert.equal((await fetch(base + '/api/news')).status, 400)
  assert.deepEqual(await (await fetch(base + '/api/panel-jobs')).json(), { items: [] })
  const media = await fetch(`${base}/api/media/${imageId}/image.webp`)
  assert.equal(media.status, 200)
  assert.equal(media.headers.get('content-type'), 'image/webp')
  assert.equal(await media.text(), image.toString())
  assert.equal((await fetch(base + '/api/media/not-a-uuid/image.webp')).status, 404)
  assert.equal((await fetch(`${base}/api/media/${imageId}/original`)).status, 404)
  assert.equal((await fetch(base + '/api/account/session')).status, 401)

  const paths = ['/admin', '/admin/requests', '/admin/content', '/admin/news', '/admin/calculator', '/admin/panels', '/admin/team',
    ...['', '/login', '/logout', '/session', '/users', '/overview', '/requests', '/requests/service/id', '/content',
      '/content/hero.slides', '/content/hero.slides/revisions', '/content/hero.slides/publish', '/content/hero.slides/restore',
      '/resources/news', '/resources/calculator', '/resources/panels', '/resources/team', '/resources/panels/id',
      '/media', '/media/id', '/media/id/usage'].map(path => '/api/admin' + path)]
  for (const path of paths) {
    for (const method of ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']) {
      const result = await fetch(base + path, {
        method, headers: { 'Content-Type': 'application/json' },
        ...(method === 'GET' ? {} : { body: '{}' }),
      })
      assert.equal(result.status, 404, `${method} ${path}`)
      assert.deepEqual(await result.json(), { error: 'Not found' })
    }
  }
  assert.equal(query.mock.callCount(), 0)
  assert.equal(connect.mock.callCount(), 0)
})

test('public HTML routes retain SEO/bootstrap, private settings stay hidden and unknown routes return 404', async t => {
  const shell = '<html lang="en"><head><title>Fallback</title></head><body><div id="root"></div></body></html>'
  const server = express().use('/site', createSiteRouter(content, async () => shell)).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/site?path=`
  t.after(() => new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve())))
  for (const path of ['/', '/contact', '/login', '/account', '/subscription', '/tools', '/panel-designer']) {
    const response = await fetch(base + encodeURIComponent(path))
    assert.equal(response.status, 200, path)
    const html = await response.text()
    assert.match(html, /Published site name/)
    assert.match(html, /id="svx-cms"/)
    assert.doesNotMatch(html, /panel.settings|unregistered.private/)
  }
  for (const path of ['/admin', '/admin/content', '/missing']) assert.equal((await fetch(base + encodeURIComponent(path))).status, 404)
  assert.equal((await fetch(base + encodeURIComponent('//evil.test'))).status, 400)
})

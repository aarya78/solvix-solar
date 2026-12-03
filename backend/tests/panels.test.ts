import assert from 'node:assert/strict'
import { once } from 'node:events'
import type { AddressInfo } from 'node:net'
import test from 'node:test'
import express from 'express'
import { createPanelsRouter } from '../src/panels/router.js'
import { panelData } from '../src/panels/validation.js'
import { DEFAULT_PANEL_DATA } from '../../frontend/src/lib/panelJobs.ts'
import { calcPanel } from '../../frontend/src/lib/panelDesigner.ts'

test('public panel templates load and calculate without an editing API', async () => {
  const item = { publicId: 'published-template', name: 'Distribution panel', data: DEFAULT_PANEL_DATA }
  const server = express().use('/api/panel-jobs', createPanelsRouter(async () => [item])).listen(0, '127.0.0.1')
  await once(server, 'listening')
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/panel-jobs`
  try {
    const response = await fetch(url)
    assert.equal(response.status, 200)
    assert.equal(response.headers.get('cache-control'), 'no-store')
    const { items } = await response.json()
    assert.deepEqual(items, [item])
    assert.deepEqual(Object.keys(items[0]).sort(), ['data', 'name', 'publicId'])
    const result = calcPanel({ name: item.name, ...item.data })
    assert.equal(result.sizeOk, true)
    assert.ok(Number.isFinite(result.total) && result.total > 0)
    assert.equal((await fetch(url, { method: 'POST' })).status, 404)
  } finally {
    await new Promise<void>((resolve, reject) => server.close(error => error ? reject(error) : resolve()))
  }
})

test('public panel data rejects non-finite numbers and excessive input', () => {
  assert.ok(panelData.safeParse(DEFAULT_PANEL_DATA).success)
  for (const data of [
    { ...DEFAULT_PANEL_DATA, H: Infinity },
    { ...DEFAULT_PANEL_DATA, diversity: 0 },
    { ...DEFAULT_PANEL_DATA, feeders: Array(101).fill(DEFAULT_PANEL_DATA.feeders[0]) },
    { ...DEFAULT_PANEL_DATA, doors: 1.5 },
  ]) assert.equal(panelData.safeParse(data).success, false)
})

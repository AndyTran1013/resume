import assert from 'node:assert/strict'
import { stat } from 'node:fs/promises'
import test from 'node:test'
import { projects } from '../src/data/projects.js'

test('every project preview has a public image file', async () => {
  for (const { title, preview } of projects) {
    const asset = new URL(preview, new URL('../public/', import.meta.url))
    const file = await stat(asset)
    assert.ok(file.isFile() && file.size > 0, `${title} is missing its preview image`)
  }
})

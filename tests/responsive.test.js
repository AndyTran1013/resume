import assert from 'node:assert/strict'
import test from 'node:test'
import { projectTransitionDuration, sectionScrollDuration } from '../src/responsive.js'

test('motion durations accept both authored and production-optimized CSS units', () => {
  const originalGetComputedStyle = globalThis.getComputedStyle
  const originalDocument = globalThis.document
  const values = { '--motion-section': ' 950ms ', '--motion-spatial': '.85s' }

  try {
    globalThis.document = { documentElement: {} }
    globalThis.getComputedStyle = () => ({ getPropertyValue: (name) => values[name] })

    assert.equal(sectionScrollDuration(), 0.95)
    assert.equal(projectTransitionDuration(), 0.85)

    values['--motion-section'] = '.95s'
    values['--motion-spatial'] = '350ms'
    assert.equal(sectionScrollDuration(), 0.95)
    assert.equal(projectTransitionDuration(), 0.35)

    values['--motion-section'] = '0s'
    values['--motion-spatial'] = '0ms'
    assert.equal(sectionScrollDuration(), 0)
    assert.equal(projectTransitionDuration(), 0)
  } finally {
    globalThis.getComputedStyle = originalGetComputedStyle
    globalThis.document = originalDocument
  }
})

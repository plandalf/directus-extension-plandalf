import test from 'node:test'
import assert from 'node:assert/strict'
import { element, settings, defaults } from '../dist/shared.js'
import { renderPage } from 'directus-extension-plandalf/frontend'
const buy = { kind: 'buy', slug: 'course' }
test('host and settings', () => {
  for (const host of [
    'plandalf.dev',
    'https://admin.plandalf.dev',
    'admin.plandalf.dev/',
    '-a.plandalf.dev',
    'a.plandalf.dev.evil',
    'a".plandalf.dev',
    null,
  ])
    assert.throws(() => settings({ ...defaults, host }))
  assert.equal(
    settings({ ...defaults, host: 'SHOP.plandalf.dev' }).host,
    'shop.plandalf.dev',
  )
  assert.deepEqual(renderPage([buy], { ...defaults, mode: 'other' }), {
    elements: [''],
    script: '',
  })
  assert.throws(() => settings({ ...defaults, sitewide: 'false' }))
})
test('invalid content is isolated', () => {
  for (const v of [
    false,
    [],
    {},
    { ...buy, slug: '' },
    { ...buy, slug: '"><script>' },
    { ...buy, label: '<img>' },
    { ...buy, mode: 'constructor' },
    { ...buy, timer: 'bad url' },
    { ...buy, frame: 'embedded' },
    { kind: 'timer', slug: 'early', frame: 'modal' },
  ]) {
    assert.throws(() => element(v))
    assert.equal(renderPage([v]).script, '')
    assert.match(renderPage([v, buy]).elements[1], /Buy now/)
  }
  assert.throws(() => element({ ...buy, slug: '<' }), /slug/)
})
test('markup and escaping', () => {
  const { elements, script } = renderPage(
    [
      {
        ...buy,
        label: '"A&B\'',
        size: '" onclick="x',
        className: '',
        timer: 'early',
      },
      { kind: 'inline', slug: 'course', mode: 'live' },
      { kind: 'timer', slug: 'early', frame: 'banner' },
    ],
    { ...defaults, mode: 'test' },
  )
  assert.deepEqual(elements, [
    '<button type="button" data-plandalf-present="course" data-plandalf-mode="test" data-plandalf-frame="modal" data-plandalf-size="&quot; onclick=&quot;x" data-plandalf-apply-promo="early">&quot;A&amp;B&#39;</button>',
    '<div data-plandalf-mount="course" data-plandalf-mode="live"></div>',
    '<div data-plandalf-promo="early" data-plandalf-frame="banner"></div>',
  ])
  assert.equal(
    script,
    '<script async src="https://admin.plandalf.dev/js/plandalf-sdk.js"></script>',
  )
  assert.equal(renderPage([null], defaults).script, '')
  assert.equal(renderPage([], { ...defaults, sitewide: true }).script, script)
})

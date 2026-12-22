import { element, settings } from './shared.js'

function escape(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}
function attr(name: string, value?: string) {
  return value ? ' ' + name + '="' + escape(value) + '"' : ''
}

/** Call once per document with all visible elements in display order. */
export function renderPage(values: readonly unknown[], site?: unknown) {
  let config: ReturnType<typeof settings> | undefined
  if (site != null) {
    try {
      config = settings(site)
    } catch {
      return { elements: values.map(() => ''), script: '' }
    }
  }
  const elements = values.map((value) => {
    if (value == null) return ''
    try {
      const item = element(value)
      const host = (value as { host?: unknown }).host
      config ??= settings({
        host: host === undefined ? 'admin.plandalf.dev' : host,
        mode: 'live',
        sitewide: false,
      })
      if (host !== undefined && host !== config.host)
        throw Error('Use one Plandalf host per page.')
      const data = (key: string, val?: string) =>
        attr('data-plandalf-' + key, val)
      const frame = data('frame', item.frame)
      if (item.kind === 'timer')
        return '<div' + data('promo', item.slug) + frame + '></div>'
      const mode = data(
        'mode',
        item.mode === 'inherit' ? config.mode : item.mode,
      )
      if (item.kind === 'inline')
        return '<div' + data('mount', item.slug) + mode + '></div>'
      return (
        '<button type="button"' +
        attr('class', item.className) +
        data('present', item.slug) +
        mode +
        frame +
        data('size', item.size) +
        data('apply-promo', item.timer) +
        '>' +
        escape(item.label!) +
        '</button>'
      )
    } catch {
      return ''
    }
  })
  const script =
    config && (config.sitewide || elements.some(Boolean))
      ? '<script async src="https://' +
        config.host +
        '/js/plandalf-sdk.js"></script>'
      : ''
  return { elements, script }
}

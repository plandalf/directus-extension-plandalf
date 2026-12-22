export const defaultHost = 'admin.plandalf.dev'

export function validHost(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.length <= 253 &&
    /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+plandalf\.dev$/i.test(value)
  )
}

export const modes = { live: 'Live', test: 'Test' }
export const frames = {
  modal: 'Modal',
  slideout: 'Slide out',
  bottom: 'Bottom',
  fullscreen: 'Full screen',
}
export const timerFrames = { inline: 'Inline', bar: 'Bar', banner: 'Banner' }

export const kinds = {
  buy: 'Buy button',
  inline: 'Checkout',
  timer: 'Deadline timer',
}
export const choices = { inherit: 'Use site default', ...modes }
export const defaults = { host: defaultHost, mode: 'live', sitewide: false }

function record(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value))
    throw Error('Enter a Plandalf element or settings object.')
  return value as Record<string, unknown>
}
function choice(options: Record<string, string>, value: unknown, name: string) {
  if (typeof value !== 'string' || !Object.hasOwn(options, value))
    throw Error('Choose a valid ' + name + '.')
  return value
}
export function settings(value: unknown) {
  const { host, mode, sitewide } = record(value)
  if (!validHost(host))
    throw Error(
      'Enter a host like admin.plandalf.dev without https:// or a path.',
    )
  if (typeof sitewide !== 'boolean')
    throw Error('Choose whether to load on every page.')
  return {
    host: host.toLowerCase(),
    mode: choice(modes, mode, 'default mode'),
    sitewide,
  }
}
export function element(input: unknown) {
  const v = record(input)
  function field(key: string, fallback = '') {
    const value = v[key] === undefined ? fallback : v[key]
    if (typeof value !== 'string' || /[\x00-\x1f<>]/.test(value))
      throw Error('Use plain text without tags or line breaks.')
    return value.trim()
  }
  const kind = choice(kinds, v.kind, 'element type')
  const validSlug = /^[\w-]+$/
  const slug = typeof v.slug === 'string' ? v.slug.trim() : ''
  if (!validSlug.test(slug))
    throw Error('Enter a slug using letters, digits, underscores or hyphens.')
  if (kind === 'timer')
    return {
      kind,
      slug,
      frame: choice(timerFrames, field('frame', 'inline'), 'timer frame'),
    }
  const mode = choice(choices, field('mode', 'inherit'), 'mode')
  if (kind === 'inline') return { kind, slug, mode }
  const timer = field('timer')
  if (timer && !validSlug.test(timer))
    throw Error('Enter the Deadline timer slug without the site address.')
  return {
    kind,
    slug,
    mode,
    frame: choice(frames, field('frame', 'modal'), 'Checkout frame'),
    label: field('label') || 'Buy now',
    size: field('size'),
    timer,
    className: field('className', 'btn btn-primary'),
  }
}

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import {
  defaults,
  settings,
  element,
  choices,
  kinds,
  modes,
  frames,
  timerFrames,
} from '../shared'

const props = defineProps<{
  value?: unknown
  disabled?: boolean
  nonEditable?: boolean
  siteSettings?: boolean
}>()
const emit = defineEmits<{ input: [value: unknown] }>()
const shop = 'Deadline timers need your shop’s own Plandalf host.'
const descriptions = {
  buy: 'Open a Checkout when someone clicks the button.',
  inline: 'Show a Checkout in the page.',
  timer: 'Show a deadline inline, in a bar or in a banner.',
}
const draft = ref<Record<string, unknown>>({})
const error = ref('')
function validate(value: unknown) {
  try {
    if (props.siteSettings) settings(value)
    else if (value != null) element(value)
    error.value = ''
    return true
  } catch (e) {
    error.value = (e as Error).message
    return false
  }
}
watch(
  () => [props.value, props.siteSettings],
  () => {
    const v = props.value ?? (props.siteSettings ? defaults : null)
    draft.value =
      v && typeof v === 'object' && !Array.isArray(v) ? { ...v } : {}
    validate(v)
  },
  { immediate: true },
)
function resetSettings() {
  if (props.disabled || props.nonEditable) return
  draft.value = { ...defaults }
  error.value = ''
  emit('input', draft.value)
}
function change(key: string, event: Event) {
  if (props.disabled || props.nonEditable) return
  const input = event.target as HTMLInputElement
  const value = input.type === 'checkbox' ? input.checked : input.value
  const next =
    key === 'kind'
      ? value
        ? { kind: value, slug: draft.value.slug ?? '' }
        : null
      : { ...draft.value, [key]: value }
  draft.value = next ?? {}
  if (validate(next)) emit('input', next)
}
type Control = {
  key: string
  title: string
  initial?: string
  list?: Record<string, string>
  help?: string
}
const controls = computed<Control[]>(() => {
  if (props.siteSettings)
    return [
      { key: 'host', title: 'Plandalf host', help: shop },
      { key: 'mode', title: 'Default mode', list: modes },
      { key: 'sitewide', title: 'Load on every page' },
    ]
  const kind = draft.value.kind
  const fields: Control[] = [
    {
      key: 'kind',
      title: 'Element type',
      list: { '': 'No element', ...kinds },
      help: Object.values(descriptions).join(' '),
    },
  ]
  if (!kind) return fields
  const timer = kind === 'timer'
  fields.push({
    key: 'slug',
    title: timer ? 'Deadline timer slug' : 'Checkout slug',
    help: timer ? shop : 'Enter the Checkout slug without the site address.',
  })
  if (kind === 'buy')
    fields.push({ key: 'label', title: 'Button text', initial: 'Buy now' })
  fields.push(
    timer
      ? {
          key: 'frame',
          title: 'Timer frame',
          list: timerFrames,
          initial: 'inline',
        }
      : { key: 'mode', title: 'Mode', list: choices, initial: 'inherit' },
  )
  if (kind === 'buy')
    fields.push(
      { key: 'frame', title: 'Checkout frame', list: frames, initial: 'modal' },
      {
        key: 'size',
        title: 'Checkout size',
        help: 'Leave blank for the default size.',
      },
      { key: 'timer', title: 'Apply Deadline timer slug', help: shop },
      {
        key: 'className',
        title: 'Button CSS classes',
        initial: 'btn btn-primary',
      },
    )
  return fields
})
function current(c: Control) {
  const v = draft.value[c.key]
  return typeof v === 'string' ? v : (c.initial ?? '')
}
</script>
<template>
  <fieldset :disabled="disabled || nonEditable" :class="{ muted: disabled }">
    <template v-for="(c, i) in controls" :key="c.key">
      <label>
        <span>{{ c.title }}</span>
        <select
          v-if="c.list"
          :value="current(c)"
          @change="change(c.key, $event)"
        >
          <option v-for="(label, key) in c.list" :key="key" :value="key">
            {{ label }}
          </option>
        </select>
        <input
          v-else-if="c.key === 'sitewide'"
          type="checkbox"
          :checked="draft.sitewide === true"
          @change="change(c.key, $event)"
        />
        <input
          v-else
          type="text"
          :value="current(c)"
          @input="change(c.key, $event)"
        />
        <small v-if="c.help">{{ c.help }}</small>
      </label>
      <p v-if="i === 0 && error" role="alert">
        {{ error }} This edit won’t be saved.
      </p>
    </template>
    <button v-if="siteSettings" type="button" @click="resetSettings">
      Use default settings
    </button>
  </fieldset>
</template>
<style scoped>
fieldset,
label {
  display: grid;
  gap: 8px;
  min-width: 0;
  border: 0;
  padding: 0;
}
fieldset {
  gap: 16px;
}
.muted {
  opacity: 0.6;
}
input,
select {
  font: inherit;
  color: var(--theme--foreground);
  background: var(--theme--background);
  border: 1px solid var(--theme--border-color);
  border-radius: var(--theme--border-radius);
  padding: 10px;
  min-width: 0;
}
input[type='checkbox'] {
  width: 20px;
  height: 20px;
  accent-color: var(--theme--primary);
}
:is(input, select):focus-visible {
  outline: 2px solid var(--theme--primary);
}
small {
  color: var(--theme--foreground-subdued);
}
[role='alert'] {
  color: var(--theme--danger);
}
button {
  justify-self: start;
  color: var(--theme--primary);
  cursor: pointer;
}
input[type='checkbox'],
select {
  appearance: auto;
}
button:focus-visible {
  outline: 2px solid var(--theme--primary);
}
</style>

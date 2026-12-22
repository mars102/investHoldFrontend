<template>
  <div class="demo" @dragover.prevent @drop.prevent="openFile($event.dataTransfer?.files[0])">
    <header class="file-bar">
      <div class="brand">
        <div class="logo"><b>o</b><strong>ophx<span>/editor</span></strong></div>
        <div class="links">
          <a href="https://github.com/ophx/OphxEdit" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a href="https://www.npmjs.com/package/@phenix1024/editor" target="_blank" rel="noopener noreferrer">npm ↗</a>
        </div>
      </div>
      <div class="document" :data-state="draftState">
        <input v-model="filename" class="name" :title="filename" :aria-label="s.docNameLabel" :placeholder="s.untitled" @input="queueDraft" />
        <small role="status">{{ draftLabel }}</small>
      </div>
      <div class="actions">
        <div class="switch" role="group" :aria-label="s.languageLabel">
          <button v-for="code in languages" :key="code" :aria-pressed="lang === code"
            @click="switchLanguage(code)">{{ code.toUpperCase() }}</button>
        </div>
        <button class="open" :disabled="busy" @click="picker?.click()">{{ lang === 'ru' ? 'Загрузить .ophx' : s.openOphx }}</button>
        <div class="switch modes" role="group" :aria-label="s.modeLabel">
          <button v-for="item in modes" :key="item.id" :aria-pressed="mode === item.id"
            :disabled="busy" :title="item.hint" @click="editor.setMode(item.id)">{{ item.label }}</button>
        </div>
        <button class="download" :disabled="busy" @click="download">
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path fill="currentColor" d="M7 1h2v9h3l-4 4-4-4h3z"/></svg>
          {{ lang === 'ru' ? 'Сохранить .ophx' : 'Save .ophx' }}
        </button>
      </div>
      <input ref="picker" hidden type="file" accept=".ophx" @change="pickFile" />
    </header>

    <div v-if="error" class="notice" role="alert">
      {{ error }} <button aria-label="Close" @click="error = ''">×</button>
    </div>

    <div class="meta">
      <strong>{{ lang === 'ru' ? 'Рабочая область' : 'Workspace' }}</strong>
      <span>{{ s.words(words) }}</span>
    </div>

    <div class="workspace">
      <details ref="templates" class="templates" :open="wideTemplates" @keydown.esc="closeTemplates" @focusout="leaveTemplates">
        <summary>{{ s.templates }} ⌄</summary>
        <aside id="templates" :aria-label="s.templates">
          <div class="heading"><strong>{{ s.templates }}</strong></div>
          <div class="list">
            <button :disabled="busy" @click="choose()">＋ {{ s.newDocument }}</button>
            <button v-for="item in DOCUMENT_TEMPLATES" :key="item.id" :disabled="busy"
              :aria-pressed="activeId === item.id" @click="choose(item)">
              <UIcon :name="item.icon" size="18" />
              <span>{{ item.title }}<small>{{ item.description }}</small></span>
            </button>
            <p>{{ s.templateHint }}</p>
          </div>
        </aside>
      </details>
      <main class="ophx-editor-column">
        <div ref="toolbar"></div>
        <div ref="surface" class="ophx-document-scroll"></div>
      </main>
      <aside ref="panel" class="right-panel"></aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import { OphxEditor, mountPanel, mountToolbar, type OphxEditorMode } from '@phenix1024/editor'
import '@phenix1024/editor/style.css'
import { DOCUMENT_TEMPLATES, type DocumentTemplate } from './templates'
import { STRINGS, readLang, writeLang } from './i18n'

const lang = ref(readLang())
const s = computed(() => STRINGS[lang.value])
const filename = ref('')
const mode = ref<OphxEditorMode>('edit')
const activeId = ref<string | null>(null)
const busy = ref(true)
const error = ref('')
const compact = window.matchMedia('(max-width: 1000px)')
const surface = ref<HTMLDivElement>()
const toolbar = ref<HTMLDivElement>()
const panel = ref<HTMLElement>()
const picker = ref<HTMLInputElement>()
let editor: OphxEditor
let unmountControls: (() => void) | undefined
let protectDraft = false

function mountControls() {
  unmountControls?.()
  const options = { locale: lang.value }
  const removeToolbar = mountToolbar(toolbar.value!, editor.editor, options)
  const removePanel = mountPanel(panel.value!, editor.editor, options)
  unmountControls = () => { removeToolbar(); removePanel() }
  fitPanel()
}

const languages = ['en', 'ru'] as const
const templates = ref<HTMLDetailsElement>()
const desktop = window.matchMedia('(min-width: 1151px)')
const wideTemplates = ref(desktop.matches)

function fitTemplates() {
  wideTemplates.value = desktop.matches
}
const words = ref(0)
const modes = computed(() => [
  { id: 'edit', label: s.value.modeEdit, hint: s.value.modeEditHint },
  { id: 'fill', label: s.value.modeFill, hint: s.value.modeFillHint },
  { id: 'view', label: s.value.modeView, hint: s.value.modeViewHint },
] as const)
const draftState = ref<'idle' | 'pending' | 'saved' | 'failed'>('idle')
const draftLabel = computed(() => ({
  idle: '',
  pending: lang.value === 'ru' ? 'Сохранение…' : 'Saving…',
  saved: lang.value === 'ru' ? 'Сохранено локально' : 'Saved locally',
  failed: lang.value === 'ru' ? 'Черновик не сохранён' : 'Draft not saved',
})[draftState.value])

function switchLanguage(code: typeof languages[number]) {
  if (lang.value === code) return
  lang.value = code
  writeLang(code)
  mountControls()
}

function updateWords() {
  words.value = editor.getText().match(/\S+/g)?.length ?? 0
}

function closeTemplates() {
  if (!wideTemplates.value && templates.value) templates.value.open = false
}

function leaveTemplates(event: FocusEvent) {
  if (event.relatedTarget && !templates.value?.contains(event.relatedTarget as Node)) closeTemplates()
}

function outsideTemplates(event: PointerEvent) {
  if (templates.value?.open && !templates.value.contains(event.target as Node)) closeTemplates()
}

function canReplace() {
  return !(protectDraft || editor.isDirty) || window.confirm(lang.value === 'ru'
    ? 'Заменить текущий документ? Несохранённые изменения будут потеряны.'
    : 'Replace the current document? Unsaved changes will be lost.')
}

function choose(item?: DocumentTemplate) {
  if (!canReplace()) return
  closeTemplates()
  const name = item?.title ?? s.value.newDocumentName
  editor.setContent(item?.html ?? '<p></p>', {
    title: name, filename: name, bodyContentEditable: item ? 'false' : undefined,
  })
  editor.setMode(item ? 'fill' : 'edit')
  finishOpen(name, item?.id)
}

function finishOpen(name: string, id?: string) {
  filename.value = name
  activeId.value = id ?? null
  mode.value = editor.mode
  error.value = ''
  protectDraft = false
  editor.markSaved()
  surface.value!.scrollTop = 0
  updateWords()
  editor.focus('start')
  queueDraft()
}

function pickFile(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  openFile(file)
}

async function openFile(file?: File) {
  if (!file || busy.value) return
  if (!/\.ophx$/i.test(file.name)) {
    error.value = s.value.notOphx(file.name)
    return
  }
  if (!canReplace()) return
  busy.value = true
  const previous = editor.mode
  try {
    editor.setMode('edit')
    const doc = await editor.loadOphx(file)
    finishOpen(doc.filename)
  } catch (e) {
    editor.setMode(previous)
    error.value = s.value.openFailed(file.name, String(e))
  } finally {
    busy.value = false
  }
}

async function download() {
  if (busy.value) return
  busy.value = true
  const revision = editor.currentRevision
  try {
    const name = filename.value.trim().replace(/\.ophx$/i, '').replace(/[\\/:*?"<>|]/g, '_')
    await editor.downloadOphx({ filename: name || s.value.fallbackName })
    editor.markSaved(revision)
    protectDraft = false
    error.value = ''
    queueDraft()
  } catch (e) {
    error.value = s.value.saveFailed(String(e))
  } finally {
    busy.value = false
  }
}

// Keep the library's archive intact, including template fields, media and styles.
const DRAFT_KEY = 'investhold-ophx-draft'
let draftTimer: ReturnType<typeof setTimeout>
let generation = 0
let wordTimer: ReturnType<typeof setTimeout>
function queueDraft() {
  draftState.value = 'pending'
  clearTimeout(draftTimer)
  const token = ++generation
  const failed = () => { if (token === generation) draftState.value = 'failed' }
  draftTimer = setTimeout(async () => {
    try {
      const file = await editor.saveOphx()
      const reader = new FileReader()
      reader.onerror = failed
      reader.onload = () => {
        if (token !== generation) return
        try {
          localStorage.setItem(DRAFT_KEY, JSON.stringify({
            archive: reader.result, filename: filename.value, id: activeId.value,
            dirty: protectDraft || editor.isDirty, mode: editor.mode,
          }))
          draftState.value = 'saved'
        } catch { failed() }
      }
      reader.readAsDataURL(file)
    } catch { failed() }
  }, 800)
}

function fitPanel() {
  const host = panel.value
  if (host && (host.dataset.collapsed === 'true') !== compact.matches) {
    host.querySelector<HTMLButtonElement>('.ophx-panel__toggle')?.click()
  }
}

onMounted(async () => {
  editor = new OphxEditor({
    element: surface.value!, locale: lang.value, contextMenu: true,
    mode: 'edit',
  })
  mountControls()
  compact.addEventListener('change', fitPanel)
  desktop.addEventListener('change', fitTemplates)
  document.addEventListener('pointerdown', outsideTemplates)
  editor.on('change', () => {
    queueDraft()
    clearTimeout(wordTimer)
    wordTimer = setTimeout(updateWords, 180)
  })
  editor.on('modeChange', event => { mode.value = event.mode; if (!busy.value) queueDraft() })
  editor.on('saveRequest', download)
  try {
    let raw: string | null = null
    try { raw = localStorage.getItem(DRAFT_KEY) } catch { /* Private browsing. */ }
    const draft = raw && JSON.parse(raw)
    if (draft?.archive) {
      const binary = atob(draft.archive.split(',')[1])
      await editor.loadOphxBytes(Uint8Array.from(binary, ch => ch.charCodeAt(0)), draft.filename)
      editor.setMode(draft.mode)
    } else if (draft?.html) {
      // Migrate HTML drafts from the previous demo.
      editor.setContent(draft.html, draft)
    } else {
      choose(DOCUMENT_TEMPLATES[0])
      return
    }
    filename.value = draft.filename || s.value.untitled
    activeId.value = draft.id ?? null
    protectDraft = draft.dirty ?? true
    updateWords()
    if (draftState.value === 'idle') draftState.value = 'saved'
    mode.value = editor.mode
  } catch {
    error.value = s.value.corruptOrOld
  } finally {
    busy.value = false
  }
})

onBeforeUnmount(() => {
  compact.removeEventListener('change', fitPanel)
  desktop.removeEventListener('change', fitTemplates)
  clearTimeout(draftTimer)
  document.removeEventListener('pointerdown', outsideTemplates)
  clearTimeout(wordTimer)
  generation++
  unmountControls?.()
  editor?.destroy()
})
</script>

<style scoped>
.ophx-document-scroll :deep(.ophx-editor-surface::selection),
.ophx-document-scroll :deep(.ophx-editor-surface *::selection) {
  background-color: #b4d7ff;
}

.demo {
  display: flex; flex-direction: column; height: 100dvh;
  background: #f5f6f9; color: #242733; font: 14px/1.4 system-ui, sans-serif;
}
.file-bar, .heading, .notice {
  display: flex; align-items: center; gap: 6px; border-bottom: 1px solid #dfe3ec;
}
.file-bar { background: white; padding: 8px 2%; gap: clamp(14px, 3vw, 42px); flex-wrap: wrap; }
.logo, .links, .document, .actions, .switch, .file-bar button, .meta {
  display: flex; align-items: center;
}
.logo { font-size: 17px; letter-spacing: -.6px; gap: 10px; }
.logo b { display: grid; place-items: center; width: 28px; height: 28px; background: #1e88c4; color: white; border-radius: 9px; font-size: 19px; line-height: 1; }
.logo span { color: #858999; font-weight: 500; }
.links { gap: 10px; margin: 3px 0 0 38px; font-size: 11px; color: #52657a; }
.links a:hover { color: #147bae; text-decoration: underline; }
.document { flex: 1; min-width: 175px; gap: 9px; font-size: 13px; }
.document::before { content: ''; flex: none; width: 7px; height: 7px; border-radius: 50%; background: #a0a4b0; }
.document[data-state=saved]::before { background: #50b789; }
.document[data-state=failed]::before { background: #be4436; }
.name { field-sizing: content; min-width: 45px; text-overflow: ellipsis; font-weight: 650; color: #353846; }
.document small { color: #737b8f; white-space: nowrap; font-size: 11px; }
.actions { gap: 10px; flex-wrap: wrap; }
.file-bar button { justify-content: center; gap: 6px; height: 36px; border-radius: 7px; padding: 0 13px; font-size: 12px; font-weight: 650; cursor: pointer; color: #515463; }
.switch, .open { border: 1px solid #e3e6ee; }
.switch { background: #f5f6f9; padding: 3px; border-radius: 8px; }
.switch button { height: 28px; padding: 0 10px; color: #696e7e; border-radius: 5px; }
.switch button[aria-pressed=true] { color: #147fbf; background: white; box-shadow: 0 1px 5px #17243b24; }
.file-bar button:hover { color: #147fbf; }
.file-bar .download { background: #1e88c4; color: white; box-shadow: 0 3px 8px #1e88c42e; }
.file-bar .download:hover { background: #146b9c; color: white; }
.file-bar button:disabled { opacity: .6; cursor: wait; }
.meta { display: flex; justify-content: space-between; margin: 32px 2.65% 12px; color: #7a8193; font-size: 11px; position: relative; }
.meta strong { text-transform: uppercase; letter-spacing: 1px; font-size: 10px; }
.templates { flex: none; width: clamp(220px, 18vw, 290px); min-height: 0; border-right: 1px solid #dfe3ec; background: #f8f9fb; }
.templates summary { display: none; }
.notice { padding: 8px 16px; color: #a52c22; justify-content: space-between; }
.workspace { margin: 0 2.5% 2%; border: 1px solid #e3e6ee; background: white; display: flex; flex: 1; min-height: 0; position: relative; }
.ophx-editor-column { flex: 1; min-width: 0; }
.workspace > .right-panel { border-top: 0; }
#templates { display: flex; flex-direction: column; height: 100%; }
.templates::details-content { height: 100%; }
.heading { height: 41px; flex: none; justify-content: space-between; padding: 0 12px 0 18px; }
.list { overflow: auto; padding: 8px; }
.list button {
  display: flex; align-items: flex-start; text-align: left; gap: 10px;
  width: 100%; padding: 12px 10px; border-radius: 7px; font-weight: 550;
}
.list button:hover { background: #edf1f7; }
.list button[aria-pressed=true] { background: #e4edff; color: #214da9; }
.list small, .list p { display: block; color: #687386; font: 12px/1.45 system-ui, sans-serif; }
.list small { margin-top: 4px; }
.list p { margin: 14px 10px; }
.list button > :first-child { margin-top: 2px; flex: none; }
@media (max-width: 1150px) {
  .file-bar { gap: 10px 24px; }
  .actions { width: 100%; }
  .meta { margin-block: 12px 8px; padding-left: 110px; }
  .templates { position: absolute; left: 0; bottom: 100%; z-index: 50; width: auto; background: transparent; border: 0; }
  .templates summary { display: block; cursor: pointer; color: #147fbf; font-size: 12px; font-weight: 600; padding: 6px 0; list-style: none; }
  .templates summary::-webkit-details-marker { display: none; }
  #templates { position: absolute; left: 0; top: 100%; width: min(320px, 94vw); height: auto; max-height: 60dvh;
    background: white; border: 1px solid #dfe3ec; box-shadow: 0 8px 26px #15243b20; border-radius: 8px; }

}
@media (max-width: 1000px) {
  .workspace > .right-panel:not([data-collapsed="true"]) {
    grid-row: 2; position: absolute; inset: 0 0 0 auto; z-index: 20; max-width: 90vw;
    box-shadow: -8px 0 22px #14213d14;
  }
}
@media (max-width: 640px) {
  .file-bar { gap: 8px 14px; padding: 8px; }
  .document { flex-wrap: wrap; min-width: 120px; gap: 4px; }
  .name { max-width: calc(100% - 12px); }
  .document small { width: 100%; padding-left: 11px; }
  .actions { gap: 5px; }
  .file-bar button { padding: 0 6px; font-size: 11px; }
  .modes { order: 4; width: 100%; }
  .modes button { flex: 1; }
  .meta strong { display: none; }
  .meta { justify-content: flex-end; }
  .templates summary { padding-inline: 8px; }
  .workspace { margin: 0; }
  .ophx-document-scroll :deep(.ophx-editor-surface) { padding: 18px 14px; }
  .ophx-document-scroll :deep(h1) { font-size: 1.65rem; }
  .ophx-document-scroll :deep(h2) { font-size: 1.25rem; }
}
@media print {
  .file-bar, .meta, .templates, .right-panel, .notice { display: none !important; }
  .demo, .workspace { display: block; height: auto; }
}
</style>

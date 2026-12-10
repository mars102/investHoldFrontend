import type { DemoLang } from './i18n'

export interface DocumentTheme {
  id: string
  filename: string
  label: Record<DemoLang, string>
  css: string
}

/**
 * Built-in document stylesheets the demo can switch between. They are written for a standalone
 * `<body>` (what the exported .ophx archive links). `scopeDocumentCss` rewrites the same source
 * for the live editor preview, so the preview and the exported document match.
 */
export const DOCUMENT_THEMES: DocumentTheme[] = [
  {
    id: 'modern',
    filename: 'modern.css',
    label: { en: 'Modern', ru: 'Современный' },
    css: `body{font-family:Arial,sans-serif;line-height:1.7;color:#24262d}body h1,body h2,body h3,body h4,body h5,body h6{line-height:1.2;color:#191b23;font-family:"Segoe UI",Tahoma,Geneva,Verdana,sans-serif;font-weight:700;letter-spacing:-0.02em;margin:1.2em 0 0.45em}body h1{font-size:2.3em;margin-top:0.2em}body h2{font-size:1.8em}body h3{font-size:1.45em}body h4{font-size:1.2em}body h5{font-size:1.08em}body h6{font-size:1em}body p{margin:0 0 0.8em}body a{color:#4359d6;text-decoration:underline;text-underline-offset:3px}body img{max-width:100%;height:auto}body img[data-ophx-wrap="left"]{float:left;margin:4px 16px 12px 0}body img[data-ophx-wrap="right"]{float:right;margin:4px 0 12px 16px}body img[data-ophx-wrap="none"][data-ophx-align="center"]{display:block;margin-left:auto;margin-right:auto}body img[data-ophx-wrap="none"][data-ophx-align="right"]{display:block;margin-left:auto;margin-right:0}body table{width:100%;border-collapse:collapse}body th,body td{border:1px solid #dfe1e8;padding:8px}body th{background:#f5f6fa}body mark{background:#fff1a8}`,
  },
  {
    id: 'classic',
    filename: 'classic.css',
    label: { en: 'Classic', ru: 'Классический' },
    css: `body{font-family:Georgia,"Times New Roman",serif;line-height:1.85;color:#332f2b}body h1,body h2,body h3,body h4,body h5,body h6{line-height:1.15;color:#7a2e2e;font-family:Georgia,"Times New Roman",serif;font-weight:600;letter-spacing:0;margin:1.4em 0 0.5em}body h1{font-size:2.1em;margin-top:0.2em;border-bottom:2px solid #e2c9a4;padding-bottom:0.25em}body h2{font-size:1.7em}body h3{font-size:1.4em}body h4{font-size:1.22em}body h5{font-size:1.1em}body h6{font-size:1em}body p{margin:0 0 1em}body a{color:#8a4b2d;text-decoration:underline;text-underline-offset:3px}body img{max-width:100%;height:auto}body img[data-ophx-wrap="left"]{float:left;margin:4px 16px 12px 0}body img[data-ophx-wrap="right"]{float:right;margin:4px 0 12px 16px}body img[data-ophx-wrap="none"][data-ophx-align="center"]{display:block;margin-left:auto;margin-right:auto}body img[data-ophx-wrap="none"][data-ophx-align="right"]{display:block;margin-left:auto;margin-right:0}body table{width:100%;border-collapse:collapse}body th,body td{border:1px solid #d8cdbb;padding:8px}body th{background:#f6efe2}body mark{background:#f4e3b2}`,
  },
]

const THEME_STORAGE_KEY = 'investhold-ophx-theme'

export function themesToStyles(): Record<string, string> {
  const styles: Record<string, string> = {}
  for (const theme of DOCUMENT_THEMES) styles[theme.filename] = theme.css
  return styles
}

export function themeById(id: string): DocumentTheme {
  return DOCUMENT_THEMES.find((theme) => theme.id === id) ?? DOCUMENT_THEMES[0]
}

export function readThemeId(): string {
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY)
    return stored && DOCUMENT_THEMES.some((theme) => theme.id === stored) ? stored : DOCUMENT_THEMES[0].id
  } catch {
    return DOCUMENT_THEMES[0].id
  }
}

export function writeThemeId(id: string): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, id)
  } catch {
    // Storage may be unavailable.
  }
}

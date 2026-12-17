/** UI language for the editor demo. Matches the editor's built-in `OphxLocaleCode`. */
export type DemoLang = 'ru' | 'en'

export interface DemoStrings {
  untitled: string
  docNameLabel: string
  words: (n: number) => string
  charsLabel: string
  draftSaved: string
  stylesFromFile: string
  modeLabel: string
  modeEdit: string
  modeEditHint: string
  modeFill: string
  modeFillHint: string
  modeView: string
  modeViewHint: string
  newDocument: string
  newDocumentName: string
  openOphx: string
  downloadOphx: string
  dropHint: string
  themeLabel: string
  languageLabel: string
  templates: string
  templateHint: string
  contents: string
  properties: string
  glossary: string
  keys: string
  glossaryEmpty: string
  expandPanel: string
  collapsePanel: string
  fields: string
  fieldsEmpty: string
  fieldEmpty: string
  convertFields: string
  convertDisabledHint: string
  goFill: string
  checkRequired: string
  hints: string
  hintsList: string[]
  loadEditorFailed: string
  notOphx: (name: string) => string
  openFailed: (name: string, message: string) => string
  corruptOrOld: string
  saveFailed: (message: string) => string
  unknownError: string
  confirmReplace: (title: string) => string
  noUnderscores: string
  fieldsCreated: (count: number) => string
  missingRequired: (labels: string) => string
  allRequiredDone: string
  noFields: string
  templateOpened: (title: string, count: number) => string
  fallbackName: string
  placeholder: string
}

function ruWords(n: number): string {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return `${n} слово`
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 10 || mod100 >= 20)) return `${n} слова`
  return `${n} слов`
}

export const STRINGS: Record<DemoLang, DemoStrings> = {
  en: {
    untitled: 'Untitled',
    docNameLabel: 'Document name',
    words: (n) => `${n} word${n === 1 ? '' : 's'}`,
    charsLabel: 'chars',
    draftSaved: 'draft saved',
    stylesFromFile: 'styles from file',
    modeLabel: 'Document mode',
    modeEdit: 'Edit',
    modeEditHint: 'Edit the whole document',
    modeFill: 'Fill',
    modeFillHint: 'Change only template fields',
    modeView: 'View',
    modeViewHint: 'Read only',
    newDocument: 'New',
    newDocumentName: 'New document',
    openOphx: 'Open .ophx',
    downloadOphx: 'Download .ophx',
    dropHint: 'Drop to open .ophx',
    themeLabel: 'CSS',
    languageLabel: 'Language',
    templates: 'Templates',
    templateHint: 'A template opens in Fill mode. These are simplified samples: review the text with a lawyer before signing.',
    contents: 'Contents',
    properties: 'Properties',
    glossary: 'Glossary',
    keys: 'Keys',
    glossaryEmpty: 'The glossary will appear here after the feature is implemented.',
    expandPanel: 'Expand panel',
    collapsePanel: 'Collapse panel',
    fields: 'Template fields',
    fieldsEmpty: 'No fields yet. Type <code class="rounded bg-gray-100 px-1 dark:bg-gray-800">____</code> where you need a fill-in and press the button below.',
    fieldEmpty: 'empty',
    convertFields: 'Turn ____ into fields',
    convertDisabledHint: 'Available in Edit mode',
    goFill: 'Switch to fill',
    checkRequired: 'Check required',
    hints: 'Hints',
    hintsList: [
      '<b># </b>, <b>## </b> at the start of a line — headings, <b>- </b> and <b>1. </b> — lists',
      '“Collapse” on the toolbar collapses the section under a heading',
      '“Contents” jumps to any heading',
      'You can drag an .ophx file straight onto the page',
      'The draft is saved in the browser automatically',
      '“Fill” — only fields change, the rest of the text is protected; <b>Tab</b> / <b>Shift+Tab</b> — next / previous field',
      '“View” disables editing, search and contents remain',
    ],
    loadEditorFailed: 'Failed to load the editor. Refresh the page.',
    notOphx: (name) => `“${name}” is not an .ophx file`,
    openFailed: (name, message) => `Failed to open “${name}”: ${message}`,
    corruptOrOld: 'corrupted or an old format',
    saveFailed: (message) => `Failed to save the file: ${message}`,
    unknownError: 'unknown error',
    confirmReplace: (title) => `Open template “${title}”? The current document will be replaced.`,
    noUnderscores: 'No “____” found. Put two or more underscores where you need a field and press again.',
    fieldsCreated: (count) => `Fields created: ${count}. Turn on Fill mode to complete the template.`,
    missingRequired: (labels) => `Required fields missing: ${labels}`,
    allRequiredDone: 'All required fields are filled',
    noFields: 'The document has no fields',
    templateOpened: (title, count) => `Template “${title}”: ${count} fields. Tab — next field.`,
    fallbackName: 'Document',
    placeholder: 'Start writing…',
  },
  ru: {
    untitled: 'Без названия',
    docNameLabel: 'Имя документа',
    words: ruWords,
    charsLabel: 'симв.',
    draftSaved: 'черновик сохранён',
    stylesFromFile: 'стилей из файла',
    modeLabel: 'Режим документа',
    modeEdit: 'Редактирование',
    modeEditHint: 'Править весь документ',
    modeFill: 'Заполнение',
    modeFillHint: 'Менять только поля шаблона',
    modeView: 'Просмотр',
    modeViewHint: 'Только чтение',
    newDocument: 'Новый',
    newDocumentName: 'Новый документ',
    openOphx: 'Открыть .ophx',
    downloadOphx: 'Скачать .ophx',
    dropHint: 'Отпустите, чтобы открыть .ophx',
    themeLabel: 'CSS',
    languageLabel: 'Язык',
    templates: 'Шаблоны',
    templateHint: 'Шаблон открывается в режиме «Заполнение». Это упрощённые образцы: перед подписанием проверьте текст с юристом.',
    contents: 'Содержание',
    properties: 'Свойства',
    glossary: 'Глоссарий',
    keys: 'Клавиши',
    glossaryEmpty: 'Глоссарий появится здесь после реализации функции.',
    expandPanel: 'Развернуть панель',
    collapsePanel: 'Свернуть панель',
    fields: 'Поля шаблона',
    fieldsEmpty: 'Полей пока нет. Напишите в тексте <code class="rounded bg-gray-100 px-1 dark:bg-gray-800">____</code> на месте, которое нужно заполнить, и нажмите кнопку ниже.',
    fieldEmpty: 'пусто',
    convertFields: 'Превратить ____ в поля',
    convertDisabledHint: 'Доступно в режиме «Редактирование»',
    goFill: 'Перейти к заполнению',
    checkRequired: 'Проверить обязательные',
    hints: 'Подсказки',
    hintsList: [
      '<b># </b>, <b>## </b> в начале строки — заголовки, <b>- </b> и <b>1. </b> — списки',
      '«Свернуть» на тулбаре сворачивает раздел под заголовком',
      '«Содержание» — переход к любому заголовку',
      'Файл .ophx можно перетащить прямо на страницу',
      'Черновик сохраняется в браузере автоматически',
      '«Заполнение» — меняются только поля, остальной текст защищён; <b>Tab</b> / <b>Shift+Tab</b> — к следующему / предыдущему полю',
      '«Просмотр» отключает правку, поиск и содержание остаются',
    ],
    loadEditorFailed: 'Не удалось загрузить редактор. Обновите страницу.',
    notOphx: (name) => `«${name}» — не файл .ophx`,
    openFailed: (name, message) => `Не удалось открыть «${name}»: ${message}`,
    corruptOrOld: 'файл повреждён или старого формата',
    saveFailed: (message) => `Не удалось сохранить файл: ${message}`,
    unknownError: 'неизвестная ошибка',
    confirmReplace: (title) => `Открыть шаблон «${title}»? Текущий документ будет заменён.`,
    noUnderscores: 'Не найдено ни одного «____». Поставьте два или больше подчёркиваний там, где нужно поле, и нажмите снова.',
    fieldsCreated: (count) => `Создано полей: ${count}. Чтобы заполнить шаблон, включите режим «Заполнение».`,
    missingRequired: (labels) => `Не заполнены обязательные поля: ${labels}`,
    allRequiredDone: 'Все обязательные поля заполнены',
    noFields: 'В документе нет полей',
    templateOpened: (title, count) => `Шаблон «${title}»: полей ${count}. Tab — к следующему полю.`,
    fallbackName: 'Документ',
    placeholder: 'Начните писать…',
  },
}

const LANG_KEY = 'investhold-ophx-lang'

export function readLang(): DemoLang {
  try {
    return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ru'
  } catch {
    return 'ru'
  }
}

export function writeLang(lang: DemoLang): void {
  try {
    localStorage.setItem(LANG_KEY, lang)
  } catch {
    // Storage may be unavailable.
  }
}

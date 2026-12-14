import { SECTIONS, REPEATS, blankItem } from './fields.js';

const UadJS = globalThis.UadJS;
const HAS_EXTENSION =
  typeof chrome !== 'undefined' && Boolean(chrome.tabs) && Boolean(chrome.runtime && chrome.runtime.id);

const els = {
  title: document.getElementById('title'),
  metaLine: document.getElementById('metaLine'),
  formatBadge: document.getElementById('formatBadge'),
  formLabel: document.getElementById('formLabel'),
  dirtyChip: document.getElementById('dirtyChip'),
  toolbar: document.getElementById('toolbar'),
  formSelect: document.getElementById('formSelect'),
  openBtn: document.getElementById('openBtn'),
  pdfBtn: document.getElementById('pdfBtn'),
  save26: document.getElementById('save26'),
  save36: document.getElementById('save36'),
  themeBtn: document.getElementById('themeBtn'),
  printHead: document.getElementById('printHead'),
  printTitle: document.getElementById('printTitle'),
  printMeta: document.getElementById('printMeta'),
  fileInput: document.getElementById('fileInput'),
  start: document.getElementById('start'),
  dropzone: document.getElementById('dropzone'),
  startStatus: document.getElementById('startStatus'),
  appbar: document.querySelector('.appbar'),
  content: document.querySelector('.content'),
  setupCard: document.getElementById('setupCard'),
  settingsBtn: document.getElementById('settingsBtn'),
  workspace: document.getElementById('workspace'),
  fieldSearch: document.getElementById('fieldSearch'),
  searchCount: document.getElementById('searchCount'),
  nav: document.getElementById('nav'),
  spillover: document.getElementById('spillover'),
  sections: document.getElementById('sections'),
  reportCard: document.getElementById('reportCard'),
  dropOverlay: document.getElementById('dropOverlay'),
  modal: document.getElementById('modal'),
  modalTitle: document.getElementById('modalTitle'),
  modalBody: document.getElementById('modalBody'),
  modalClose: document.getElementById('modalClose'),
  modalOpen: document.getElementById('modalOpen'),
  modalSave: document.getElementById('modalSave'),
  helpBtn: document.getElementById('helpBtn'),
  helpPanel: document.getElementById('helpPanel'),
  helpClose: document.getElementById('helpClose'),
  compareBtn: document.getElementById('compareBtn'),
  comparePanel: document.getElementById('comparePanel'),
  compareClose: document.getElementById('compareClose'),
  comparePicker: document.getElementById('comparePicker'),
  compareDrop: document.getElementById('compareDrop'),
  compareInput: document.getElementById('compareInput'),
  compareResult: document.getElementById('compareResult'),
  compareFile: document.getElementById('compareFile'),
  compareCount: document.getElementById('compareCount'),
  compareEmpty: document.getElementById('compareEmpty'),
  compareList: document.getElementById('compareList'),
  compareAgain: document.getElementById('compareAgain'),
  toast: document.getElementById('toast')
};

const state = {
  data: null,
  attachments: [],
  report: null,
  fileName: '',
  fileUrl: '',
  sourceFormat: '',
  formType: '',
  dirty: false,
  collapsed: new Set(),
  previewUrls: [],
  previewMap: new Map(),
  modalIndex: null,
  modalUrl: '',
  searchTerm: '',
  toastTimer: 0
};

const FORMAT_LABELS = {
  '2.6': 'UAD 2.6',
  '3.0': 'MISMO 3.0',
  '3.1': 'MISMO 3.1',
  '3.2': 'MISMO 3.2',
  '3.3': 'MISMO 3.3',
  '3.4': 'MISMO 3.4',
  '3.5': 'MISMO 3.5',
  '3.6': 'UAD 3.6'
};

const NOT_UAD = 'Could not read this file as a UAD appraisal. Open a UAD 2.6 or 3.6 .xml file.';

const MIME_EXTENSIONS = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/bmp': 'bmp',
  'image/tiff': 'tif',
  'image/svg+xml': 'svg',
  'application/pdf': 'pdf',
  'application/xml': 'xml',
  'text/xml': 'xml',
  'text/plain': 'txt',
  'application/zip': 'zip'
};

if (UadJS) {
  init();
} else {
  setStatus('The UAD library did not load. Reload this page.', true);
}

function syncAppbarHeight() {
  const height = Math.round(els.appbar.getBoundingClientRect().height);
  if (height) document.documentElement.style.setProperty('--appbar', `${height}px`);
}

function init() {
  els.fileInput.addEventListener('change', () => {
    const file = els.fileInput.files && els.fileInput.files[0];
    if (file) openFile(file);
    els.fileInput.value = '';
  });
  els.dropzone.addEventListener('click', () => els.fileInput.click());
  els.openBtn.addEventListener('click', () => els.fileInput.click());
  els.compareBtn.addEventListener('click', openCompare);
  els.compareClose.addEventListener('click', closeCompare);
  els.compareAgain.addEventListener('click', resetCompare);
  els.compareDrop.addEventListener('click', () => els.compareInput.click());
  els.compareInput.addEventListener('change', () => {
    const file = els.compareInput.files && els.compareInput.files[0];
    if (file) compareWith(file);
    els.compareInput.value = '';
  });
  els.comparePanel.addEventListener('click', (event) => {
    if (event.target === els.comparePanel) closeCompare();
  });
  els.save26.addEventListener('click', () => save('2.6'));
  els.save36.addEventListener('click', () => save('3.6'));
  els.pdfBtn.addEventListener('click', printReport);
  els.settingsBtn.addEventListener('click', openExtensionSettings);
  els.themeBtn.addEventListener('click', toggleTheme);
  window.addEventListener('beforeprint', beforePrint);
  window.addEventListener('afterprint', afterPrint);
  syncThemeLabel();

  els.sections.addEventListener('input', handleFieldEvent);
  els.sections.addEventListener('change', handleFieldEvent);
  els.sections.addEventListener('click', handleSectionClick);

  els.fieldSearch.addEventListener('input', debounce(applySearch, 120));

  els.modalClose.addEventListener('click', closeModal);
  els.modal.addEventListener('click', (event) => {
    if (event.target === els.modal) closeModal();
  });
  els.modalOpen.addEventListener('click', () => {
    if (state.modalIndex !== null) openAttachmentInTab(state.modalIndex);
  });
  els.modalSave.addEventListener('click', () => {
    if (state.modalIndex !== null) saveAttachment(state.modalIndex);
  });

  els.helpBtn.addEventListener('click', () => {
    els.helpPanel.hidden = false;
    els.helpClose.focus();
  });
  els.helpClose.addEventListener('click', () => {
    els.helpPanel.hidden = true;
  });
  els.helpPanel.addEventListener('click', (event) => {
    if (event.target === els.helpPanel) els.helpPanel.hidden = true;
  });

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      if (state.data) save(state.sourceFormat === '2.6' ? '2.6' : '3.6');
    }
    if (event.key === 'Escape' && !els.modal.hidden) closeModal();
    if (event.key === 'Escape' && !els.helpPanel.hidden) els.helpPanel.hidden = true;
    if (event.key === 'Escape' && !els.comparePanel.hidden) closeCompare();
  });

  window.addEventListener('beforeunload', (event) => {
    if (!state.dirty) return;
    event.preventDefault();
    event.returnValue = '';
  });

  window.addEventListener('scroll', onScroll, { passive: true });
  els.content.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', syncAppbarHeight);
  syncAppbarHeight();
  window.addEventListener('dragenter', onDragEnter);
  window.addEventListener('dragover', (event) => event.preventDefault());
  window.addEventListener('dragleave', onDragLeave);
  window.addEventListener('drop', onDrop);

  const themeParam = new URLSearchParams(window.location.search).get('theme');
  if (themeParam === 'dark' || themeParam === 'light') applyTheme(themeParam);

  refreshSetupState();
  handleQuery();
}

/* -------------------------------------------------------------------------- */
/* Theme and PDF                                                              */
/* -------------------------------------------------------------------------- */

function isDark() {
  return document.documentElement.dataset.theme === 'dark';
}

function syncThemeLabel() {
  els.themeBtn.setAttribute('aria-label', isDark() ? 'Switch to light mode' : 'Switch to dark mode');
}

function applyTheme(theme) {
  const dark = theme === 'dark';
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  localStorage.setItem('uad-theme', dark ? 'dark' : 'light');
  syncThemeLabel();
}

function toggleTheme() {
  applyTheme(isDark() ? 'light' : 'dark');
}

let printState = null;

function printReport() {
  if (!state.data) return;
  window.print();
}

function beforePrint() {
  if (!state.data || printState) return;
  printState = { collapsed: new Set(state.collapsed), search: state.searchTerm, title: document.title };
  state.collapsed.clear();
  state.searchTerm = '';
  els.sections.classList.remove('is-searching');
  renderSections();

  const base = state.fileName.replace(/\.xml$/i, '') || 'UAD report';
  const meta = [
    FORMAT_LABELS[state.sourceFormat] || state.sourceFormat,
    state.formType ? `${state.formType} form` : '',
    new Date().toLocaleDateString()
  ].filter(Boolean);
  els.printTitle.textContent = base;
  els.printMeta.textContent = meta.join(' · ');
  els.printHead.hidden = false;
  document.title = `${base}-report`;

  // A textarea cuts its text at the box edge on paper. Print the value as text.
  for (const area of els.sections.querySelectorAll('textarea.control-input')) {
    const text = document.createElement('div');
    text.className = 'print-text';
    text.textContent = area.value;
    area.after(text);
  }
}

function afterPrint() {
  if (!printState) return;
  state.collapsed = printState.collapsed;
  state.searchTerm = printState.search;
  document.title = printState.title;
  printState = null;
  renderSections();
  if (els.fieldSearch.value.trim()) applySearch();
}

/* -------------------------------------------------------------------------- */
/* Opening files                                                              */
/* -------------------------------------------------------------------------- */

async function handleQuery() {
  const params = new URLSearchParams(window.location.search);
  if (params.get('setup') === 'file-access') {
    showSetup(true);
    setStatus('Turn on file access, then open the file again.', true);
  }
  const fileUrl = params.get('fileUrl');
  if (fileUrl) await openUrl(fileUrl);
}

async function openUrl(url) {
  setStatus('Opening file…');
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const xml = await response.text();
    openText(xml, nameFromUrl(url), url);
  } catch (error) {
    setStatus(
      `Chrome cannot read this file. Turn on file access in the extension settings. (${error.message})`,
      true
    );
    showSetup(true);
  }
}

async function openFile(file) {
  setStatus(`Reading ${file.name}…`);
  await new Promise((resolve) => setTimeout(resolve, 15));
  try {
    const xml = await file.text();
    openText(xml, file.name);
  } catch (error) {
    setStatus(`Could not read this file. ${error.message}`, true);
  }
}

function openText(xml, fileName, fileUrl = '') {
  let parsed;
  try {
    parsed = UadJS.parseUad(xml, { silent: true });
  } catch (error) {
    console.warn('UAD parse failed:', error);
    showOpenError(NOT_UAD, fileName);
    return;
  }
  // Chrome sends every local .xml file here when it is the default app for
  // them, so a file that is not UAD must get a clear message.
  if (!parsed || !parsed.data) {
    showOpenError(NOT_UAD, fileName);
    return;
  }

  releasePreviewUrls();
  closeModal();
  state.data = parsed.data;
  state.attachments = parsed.attachments || [];
  state.report = parsed.report;
  state.fileName = fileName;
  state.fileUrl = fileUrl;
  state.sourceFormat = parsed.sourceFormat;
  state.formType = parsed.formType;
  state.dirty = false;
  state.searchTerm = '';
  els.fieldSearch.value = '';
  els.formSelect.value = 'auto';
  els.searchCount.textContent = '';

  setStatus('');
  els.start.hidden = true;
  els.workspace.hidden = false;
  els.toolbar.hidden = false;
  document.body.classList.add('is-viewing');
  syncAppbarHeight();
  els.reportCard.hidden = true;
  els.reportCard.replaceChildren();

  document.title = `${fileName} — UAD Viewer`;
  els.title.textContent = fileName;
  els.title.title = fileName;
  els.formatBadge.textContent = FORMAT_LABELS[parsed.sourceFormat] || parsed.sourceFormat;
  els.formLabel.textContent = parsed.formType ? `${parsed.formType} form` : '';
  els.metaLine.hidden = false;

  emphasizeSaveButton();
  updateDirty();
  renderNav();
  renderSections();
  els.content.scrollTop = 0;
  window.scrollTo({ top: 0 });

  // Links like viewer.html?fileUrl=…#section-attachments open on that section.
  const target = window.location.hash.slice(1);
  if (target) document.getElementById(target)?.scrollIntoView({ block: 'start' });
}

function nameFromUrl(url) {
  const raw = url.split('/').pop().split('?')[0].split('#')[0];
  try {
    return decodeURIComponent(raw) || 'Appraisal.xml';
  } catch {
    return raw || 'Appraisal.xml';
  }
}

function setStatus(message, isError = false) {
  els.startStatus.textContent = message;
  els.startStatus.classList.toggle('is-error', Boolean(isError));
}

function showOpenError(message, fileName) {
  setStatus(message, true);
  if (!els.workspace.hidden) showReportCard({ title: `Could not open ${fileName}`, message, isError: true });
}

function openExtensionSettings() {
  if (!HAS_EXTENSION) return;
  chrome.tabs.create({ url: `chrome://extensions/?id=${chrome.runtime.id}` });
}

async function refreshSetupState() {
  if (!HAS_EXTENSION || !chrome.extension || !chrome.extension.isAllowedFileSchemeAccess) {
    els.setupCard.hidden = true;
    els.settingsBtn.hidden = true;
    return;
  }
  const allowed = await new Promise((resolve) => {
    chrome.extension.isAllowedFileSchemeAccess((value) => resolve(Boolean(value)));
  });
  if (!allowed) showSetup(true);
}

function showSetup(show) {
  els.setupCard.hidden = !show;
  els.settingsBtn.hidden = !HAS_EXTENSION;
}

/* -------------------------------------------------------------------------- */
/* Rendering                                                                  */
/* -------------------------------------------------------------------------- */

function renderSections() {
  releasePreviewUrls();
  const nodes = SECTIONS.map((definition, index) => renderSection(definition, index));
  els.sections.replaceChildren(...nodes);
  if (state.searchTerm) applySearch();
}

function renderSection(definition, index) {
  const section = el('section', { class: 'card form-section', id: `section-${definition.id}` });
  if (state.collapsed.has(definition.id)) section.classList.add('is-collapsed');

  const head = el('div', { class: 'section-head' });
  const titleWrap = el('div', { class: 'section-title-wrap' });
  titleWrap.append(el('span', { class: 'section-num', text: String(index + 1).padStart(2, '0') }));
  titleWrap.append(el('h2', { text: definition.title }));
  const count = sectionCount(definition);
  if (count !== null) titleWrap.append(el('span', { class: 'count-pill', text: String(count) }));
  head.append(titleWrap);

  const toggle = el('button', {
    class: 'collapse-btn',
    type: 'button',
    title: 'Show or hide this section',
    text: state.collapsed.has(definition.id) ? '▸' : '▾'
  });
  toggle.dataset.collapse = definition.id;
  toggle.setAttribute('aria-expanded', String(!state.collapsed.has(definition.id)));
  head.append(toggle);
  section.append(head);

  const body = el('div', { class: 'section-body' });
  if (definition.intro) body.append(el('p', { class: 'section-intro', text: definition.intro }));

  if (definition.custom === 'attachments') {
    body.append(renderAttachments());
  } else {
    for (const group of definition.groups || []) body.append(renderGroup(group, ''));
    for (const id of definition.repeats || []) {
      if (REPEATS[id]) body.append(renderRepeat(REPEATS[id]));
    }
  }

  section.append(body);
  return section;
}

function sectionCount(definition) {
  const read = (base) => {
    const value = getAt(state.data, base);
    return Array.isArray(value) ? value.length : 0;
  };
  if (definition.id === 'subject') return read('subject.rentSchedule') || null;
  if (definition.id === 'improvements') return read('improvements.structures');
  if (definition.id === 'comparables') return read('salesComparison.comparables');
  if (definition.id === 'addenda') return read('addenda');
  if (definition.id === 'attachments') return state.attachments.length;
  if (definition.id === 'unmapped') {
    return (getAt(state.data, 'unmappedFields') || []).filter(
      (item) => !/^@@UADJS_B64_.*@@$/.test(String(item.value || ''))
    ).length;
  }
  return null;
}

function renderGroup(group, basePath) {
  const wrapper = el('div', { class: 'group' });
  wrapper.append(el('h3', { class: 'group-title', text: group.title }));
  const grid = el('div', { class: 'field-grid' });
  for (const field of group.fields) {
    const path = field.path || `${basePath}.${field.key}`;
    grid.append(renderField(field, path));
  }
  wrapper.append(grid);
  return wrapper;
}

function renderField(field, path) {
  const wrapper = el('label', { class: 'field' });
  wrapper.append(el('span', { class: 'field-label', text: field.label }));

  const raw = getAt(state.data, path);
  let control;

  if (field.type === 'select' || field.type === 'tri') {
    control = document.createElement('select');
    const options = field.type === 'tri' ? triOptions() : field.options || [];
    for (const option of options) control.append(new Option(option.label, option.value));
    const current = raw === null || raw === undefined ? '' : String(raw);
    if (current !== '' && !options.some((option) => option.value === current)) {
      control.append(new Option(`${current} (current)`, current));
    }
    control.value = current;
  } else if (field.type === 'textarea') {
    control = document.createElement('textarea');
    control.rows = 3;
    control.value = raw === null || raw === undefined ? '' : String(raw);
  } else {
    control = document.createElement('input');
    control.type = field.type === 'number' ? 'number' : 'text';
    if (field.type === 'number') control.step = 'any';
    if (Array.isArray(raw)) control.value = raw.join(', ');
    else control.value = raw === null || raw === undefined ? '' : String(raw);
    if (field.hint) control.placeholder = field.hint;
  }

  control.dataset.path = path;
  control.dataset.kind = field.type || 'text';
  control.className = 'control-input';
  wrapper.append(control);
  return wrapper;
}

function triOptions() {
  return [
    { value: '', label: 'Not set' },
    { value: 'true', label: 'Yes' },
    { value: 'false', label: 'No' }
  ];
}

function renderRepeat(definition) {
  const items = getAt(state.data, definition.base);
  const list = Array.isArray(items) ? items : [];
  const visible = list
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => !definition.hide || !definition.hide(item));
  const wrapper = el('div', { class: 'repeat' });

  const head = el('div', { class: 'repeat-head' });
  const title = el('h3', { class: 'group-title', text: definition.title });
  title.append(el('span', { class: 'count', text: String(visible.length) }));
  head.append(title);
  if (definition.addLabel) {
    head.append(button(definition.addLabel, 'btn secondary small', 'add', { def: definition.id }));
  }
  wrapper.append(head);

  if (visible.length === 0) {
    wrapper.append(el('p', { class: 'empty', text: definition.emptyText || 'Nothing here.' }));
    return wrapper;
  }

  visible.forEach(({ item, index }) => {
    const card = el('div', { class: 'repeat-item' });
    const cardHead = el('div', { class: 'repeat-item-head' });
    cardHead.append(el('h4', { text: definition.itemTitle(item, index) }));
    if (definition.addLabel) {
      cardHead.append(button('Remove', 'btn ghost small', 'remove', { def: definition.id, index: String(index) }));
    }
    card.append(cardHead);

    if (definition.pathLine) {
      const line = el('div', { class: 'path-line' });
      line.append(el('code', { text: item.path || '' }));
      if (item.format) line.append(el('span', { class: 'badge', text: item.format }));
      card.append(line);
    }

    if (definition.groups) {
      for (const group of definition.groups) card.append(renderGroup(group, `${definition.base}.${index}`));
    } else if (definition.fields) {
      const grid = el('div', { class: 'field-grid' });
      for (const field of definition.fields) {
        grid.append(renderField(field, `${definition.base}.${index}.${field.key}`));
      }
      card.append(grid);
    }

    if (definition.defects) card.append(renderDefects(definition.defects, index));
    wrapper.append(card);
  });

  return wrapper;
}

function renderDefects(definition, structureIndex) {
  const wrapper = el('div', { class: 'defects' });
  const head = el('div', { class: 'repeat-head' });
  head.append(el('h4', { text: definition.title }));
  head.append(button(definition.addLabel, 'btn secondary small', 'add-defect', { index: String(structureIndex) }));
  wrapper.append(head);

  const defects = getAt(state.data, `improvements.structures.${structureIndex}.defects`);
  const list = Array.isArray(defects) ? defects : [];
  if (list.length === 0) {
    wrapper.append(el('p', { class: 'empty', text: definition.emptyText }));
    return wrapper;
  }

  list.forEach((defect, defectIndex) => {
    const row = el('div', { class: 'defect-row' });
    const grid = el('div', { class: 'field-grid compact' });
    for (const field of definition.fields) {
      grid.append(
        renderField(field, `improvements.structures.${structureIndex}.defects.${defectIndex}.${field.key}`)
      );
    }
    row.append(grid);
    row.append(
      button('Remove', 'btn ghost small', 'remove-defect', {
        index: String(structureIndex),
        defect: String(defectIndex)
      })
    );
    wrapper.append(row);
  });
  return wrapper;
}

/* -------------------------------------------------------------------------- */
/* Attachments                                                                */
/* -------------------------------------------------------------------------- */

function renderAttachments() {
  const wrapper = el('div');
  if (state.attachments.length === 0) {
    wrapper.append(el('p', { class: 'empty', text: 'No embedded documents in this file.' }));
    return wrapper;
  }

  const introRow = el('div', { class: 'attachment-intro-row' });
  introRow.append(
    el('p', {
      class: 'attachment-intro',
      text: `${state.attachments.length} file(s) embedded as Base64. Open or save a copy. They are written back to the XML unchanged.`
    })
  );
  if (state.attachments.length > 1) {
    introRow.append(button('Save all files', 'btn secondary small', 'save-all-attachments'));
  }
  wrapper.append(introRow);

  if (state.sourceFormat === '2.6') {
    wrapper.append(
      el('p', {
        class: 'attachment-warning',
        text: 'UAD 3.6 keeps documents as separate files. A 3.6 save leaves these out of the XML. Save as 2.6 to keep them inside the file.'
      })
    );
  }

  const grid = el('div', { class: 'attachment-grid' });
  state.attachments.forEach((attachment, index) => grid.append(attachmentCard(attachment, index)));
  wrapper.append(grid);
  return wrapper;
}

function attachmentCard(attachment, index) {
  const card = el('article', { class: 'attachment-card' });
  const thumb = el('button', { class: 'thumb', type: 'button', title: `View ${attachmentName(attachment, index)}` });
  if (isImage(attachment)) {
    try {
      const image = document.createElement('img');
      image.src = previewUrl(attachment, index);
      image.alt = '';
      thumb.append(image);
    } catch {
      thumb.append(el('span', { class: 'file-type', text: 'IMG' }));
    }
  } else {
    thumb.append(el('span', { class: 'file-type', text: fileKind(attachment) }));
  }
  thumb.addEventListener('click', () => openAttachment(index));
  card.append(thumb);

  const body = el('div', { class: 'attachment-body' });
  body.append(el('span', { class: 'attachment-name', text: attachmentName(attachment, index) }));
  body.append(
    el('span', {
      class: 'attachment-meta',
      text: `${effectiveMime(attachment) || 'unknown type'} · ${formatSize(attachmentBase64(attachment))}`
    })
  );

  const actions = el('div', { class: 'attachment-actions' });
  actions.append(button('View', 'btn secondary small', 'view-attachment', { index: String(index) }));
  actions.append(button('Open', 'btn ghost small', 'open-attachment', { index: String(index) }));
  actions.append(button('Save', 'btn ghost small', 'save-attachment', { index: String(index) }));
  body.append(actions);
  card.append(body);
  return card;
}

function isImage(attachment) {
  return /^image\//i.test(effectiveMime(attachment));
}

function attachmentBase64(attachment) {
  return typeof attachment.base64 === 'string' ? attachment.base64 : '';
}

/**
 * Some files carry the MIME type as an attribute, which UAD.js does not read.
 * Fall back to the file signature in the Base64 payload.
 */
function effectiveMime(attachment) {
  const declared = (attachment.mimeType || '').toLowerCase();
  if (declared && declared !== 'application/octet-stream' && declared !== 'binary/octet-stream') {
    return attachment.mimeType;
  }
  const head = attachmentBase64(attachment).slice(0, 24);
  if (head.startsWith('iVBOR')) return 'image/png';
  if (head.startsWith('/9j/')) return 'image/jpeg';
  if (head.startsWith('R0lGOD')) return 'image/gif';
  if (head.startsWith('UklGR')) return 'image/webp';
  if (head.startsWith('SUkq') || head.startsWith('TU0A')) return 'image/tiff';
  if (head.startsWith('JVBER')) return 'application/pdf';
  if (head.startsWith('PD94bWwg') || head.startsWith('PHhtbA')) return 'application/xml';
  if (head.startsWith('UEsDB')) return 'application/zip';
  return '';
}

function attachmentName(attachment, index) {
  const type = effectiveMime(attachment).toLowerCase();
  const prefix = type.startsWith('image/')
    ? 'photo'
    : type === 'application/pdf'
      ? 'document'
      : /^text\//.test(type) || type.includes('xml')
        ? 'text'
        : 'file';
  const extension = MIME_EXTENSIONS[type] || 'bin';
  return `${prefix}-${index + 1}.${extension}`;
}

function fileKind(attachment) {
  const type = effectiveMime(attachment).toLowerCase();
  if (type === 'application/pdf') return 'PDF';
  if (type.includes('xml')) return 'XML';
  if (type.startsWith('text/')) return 'TXT';
  if (type.startsWith('image/')) return 'IMG';
  return 'FILE';
}

function formatSize(base64) {
  const bytes = Math.floor((base64.length * 3) / 4);
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  if (bytes >= 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${bytes} B`;
}

function base64ToBytes(base64) {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
  return bytes;
}

function attachmentBlob(attachment) {
  return new Blob([base64ToBytes(attachmentBase64(attachment))], {
    type: effectiveMime(attachment) || 'application/octet-stream'
  });
}

function previewUrl(attachment, index) {
  if (state.previewMap.has(index)) return state.previewMap.get(index);
  const url = URL.createObjectURL(attachmentBlob(attachment));
  state.previewUrls.push(url);
  state.previewMap.set(index, url);
  return url;
}

function releasePreviewUrls() {
  for (const url of state.previewUrls) URL.revokeObjectURL(url);
  state.previewUrls = [];
  state.previewMap.clear();
}

function openAttachment(index) {
  const attachment = state.attachments[index];
  if (!attachment) return;
  state.modalIndex = index;
  els.modalTitle.textContent = attachmentName(attachment, index);
  els.modalBody.replaceChildren();

  if (isImage(attachment)) {
    const image = document.createElement('img');
    image.src = previewUrl(attachment, index);
    image.alt = attachmentName(attachment, index);
    els.modalBody.append(image);
  } else if (isText(attachment)) {
    try {
      const text = new TextDecoder().decode(base64ToBytes(attachmentBase64(attachment)));
      const pre = document.createElement('pre');
      pre.textContent = text.slice(0, 20000) + (text.length > 20000 ? '\n…' : '');
      els.modalBody.append(pre);
    } catch (error) {
      els.modalBody.append(el('p', { class: 'empty', text: `Could not read this file. ${error.message}` }));
    }
  } else {
    els.modalBody.append(
      el('p', {
        class: 'empty',
        text: isPdf(attachment)
          ? 'This PDF opens in a browser tab. Use Open in tab or Save file.'
          : 'There is no preview for this file type. Use Open in tab or Save file.'
      })
    );
  }

  els.modal.hidden = false;
  els.modalClose.focus();
}

function isText(attachment) {
  const type = effectiveMime(attachment).toLowerCase();
  return type.startsWith('text/') || type.includes('xml') || type.includes('json');
}

function isPdf(attachment) {
  return effectiveMime(attachment).toLowerCase() === 'application/pdf';
}

function closeModal() {
  els.modal.hidden = true;
  els.modalBody.replaceChildren();
  state.modalIndex = null;
  if (state.modalUrl) {
    URL.revokeObjectURL(state.modalUrl);
    state.modalUrl = '';
  }
}

function openAttachmentInTab(index) {
  const attachment = state.attachments[index];
  if (!attachment) return;
  const url = URL.createObjectURL(attachmentBlob(attachment));
  const opened = window.open(url, '_blank', 'noopener');
  if (!opened) {
    URL.revokeObjectURL(url);
    showToast('The tab was blocked. Allow pop-ups for this page, or use Save.');
    return;
  }
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function saveAttachment(index) {
  const attachment = state.attachments[index];
  if (!attachment) return;
  downloadBlob(attachmentBlob(attachment), attachmentName(attachment, index));
  showToast(`Saved ${attachmentName(attachment, index)}`);
}

/* -------------------------------------------------------------------------- */
/* Compare                                                                    */
/* -------------------------------------------------------------------------- */

function openCompare() {
  if (!state.data) return;
  els.comparePanel.hidden = false;
  resetCompare();
  els.compareClose.focus();
}

function closeCompare() {
  els.comparePanel.hidden = true;
  resetCompare();
}

function resetCompare() {
  els.comparePicker.hidden = false;
  els.compareResult.hidden = true;
  els.compareFile.textContent = '';
  els.compareCount.textContent = '';
  els.compareEmpty.hidden = true;
  els.compareList.replaceChildren();
}

async function compareWith(file) {
  let parsed = null;
  try {
    parsed = UadJS.parseUad(await file.text(), { silent: true });
  } catch {
    parsed = null;
  }
  if (!parsed || !parsed.data) {
    showToast(`${file.name} is not a UAD appraisal.`);
    return;
  }
  renderCompare(file.name, diffRecords(state.data, parsed.data), parsed.sourceFormat);
}

function compareValue(record, path) {
  const raw = getAt(record, path);
  if (raw === null || raw === undefined) return '';
  if (Array.isArray(raw)) return raw.filter((value) => value !== null && value !== undefined && value !== '').join(', ');
  if (typeof raw === 'boolean') return raw ? 'Yes' : 'No';
  return String(raw).trim();
}

/** Flat list of mapped fields and their values, in report order. */
function collectFields(record) {
  const rows = [];
  for (const section of SECTIONS) {
    if (section.custom || section.id === 'unmapped') continue;

    for (const group of section.groups || []) {
      for (const field of group.fields) {
        rows.push({
          sectionId: section.id,
          sectionTitle: section.title,
          label: group.title && group.title !== section.title ? `${group.title} · ${field.label}` : field.label,
          path: field.path,
          value: compareValue(record, field.path)
        });
      }
    }

    for (const id of section.repeats || []) {
      const definition = REPEATS[id];
      if (!definition) continue;
      const items = getAt(record, definition.base);
      if (!Array.isArray(items)) continue;

      items.forEach((item, index) => {
        const name = definition.itemTitle(item, index);
        const add = (field, path) =>
          rows.push({
            sectionId: section.id,
            sectionTitle: section.title,
            label: `${name} · ${field.label}`,
            path,
            value: compareValue(record, path)
          });

        for (const field of definition.fields || []) add(field, `${definition.base}.${index}.${field.key}`);
        for (const group of definition.groups || []) {
          for (const field of group.fields) add(field, `${definition.base}.${index}.${field.key}`);
        }
        if (definition.defects) {
          const defects = getAt(record, `${definition.base}.${index}.defects`);
          if (!Array.isArray(defects)) return;
          defects.forEach((defect, defectIndex) => {
            for (const field of definition.defects.fields) {
              rows.push({
                sectionId: section.id,
                sectionTitle: section.title,
                label: `${name} · Defect ${defectIndex + 1} · ${field.label}`,
                path: `${definition.base}.${index}.defects.${defectIndex}.${field.key}`,
                value: compareValue(record, `${definition.base}.${index}.defects.${defectIndex}.${field.key}`)
              });
            }
          });
        }
      });
    }
  }
  return rows;
}

/** Fields whose value differs, plus fields only the other file has. */
function diffRecords(current, other) {
  const mine = collectFields(current);
  const theirs = new Map(collectFields(other).map((row) => [row.path, row]));
  const differences = [];

  for (const row of mine) {
    const match = theirs.get(row.path);
    theirs.delete(row.path);
    const otherValue = match ? match.value : '';
    if (row.value !== otherValue) differences.push({ ...row, otherValue });
  }

  for (const row of theirs.values()) {
    if (!row.value) continue;
    differences.push({ ...row, value: '', otherValue: row.value });
  }

  return differences;
}

function renderCompare(fileName, differences, format) {
  els.comparePicker.hidden = true;
  els.compareResult.hidden = false;
  els.compareFile.textContent = fileName;

  const kind = FORMAT_LABELS[format] || format || '';
  const count = differences.length;
  const parts = [kind, count ? `${count} field${count === 1 ? '' : 's'} differ` : 'no differences in the mapped fields'];
  els.compareCount.textContent = parts.filter(Boolean).join(' · ');
  els.compareEmpty.hidden = count > 0;
  els.compareEmpty.textContent = 'The two files match on every mapped field.';
  els.compareList.replaceChildren();
  if (!count) return;

  const sections = new Map();
  for (const item of differences) {
    if (!sections.has(item.sectionId)) sections.set(item.sectionId, { title: item.sectionTitle, items: [] });
    sections.get(item.sectionId).items.push(item);
  }

  for (const section of sections.values()) {
    const box = el('section', { class: 'compare-section' });
    const head = el('h3');
    head.append(el('span', { text: section.title }));
    head.append(el('span', { class: 'count-pill', text: String(section.items.length) }));
    box.append(head);
    for (const item of section.items) box.append(compareRow(item));
    els.compareList.append(box);
  }

  els.compareList.append(
    el('p', {
      class: 'compare-foot',
      text: 'Mapped fields only. Unmapped fields and embedded documents are not compared.'
    })
  );
}

function compareRow(item) {
  const row = el('div', { class: 'compare-row' });
  row.append(el('div', { class: 'compare-label', text: item.label }));
  const values = el('div', { class: 'compare-values' });
  values.append(compareCell('This file', item.value, 'is-this'));
  values.append(compareCell('Other file', item.otherValue, 'is-other'));
  row.append(values);
  return row;
}

function compareCell(tag, value, className) {
  const cell = el('div', { class: `compare-value ${className}` });
  cell.append(el('span', { class: 'compare-tag', text: tag }));
  cell.append(el('span', { class: value ? 'compare-text' : 'compare-text is-empty', text: value || 'Empty' }));
  return cell;
}

/* -------------------------------------------------------------------------- */
/* Editing                                                                    */
/* -------------------------------------------------------------------------- */

function handleFieldEvent(event) {
  const target = event.target;
  if (!(target instanceof HTMLElement) || !target.dataset.path) return;
  const isSelect = target.tagName === 'SELECT';
  if (event.type === 'input' && isSelect) return;
  if (event.type === 'change' && !isSelect) return;

  const kind = target.dataset.kind;
  let value;
  if (kind === 'number') value = target.value === '' ? null : Number(target.value);
  else if (kind === 'tri') value = target.value === '' ? null : target.value === 'true';
  else if (kind === 'list') {
    value = target.value
      .split(',')
      .map((part) => part.trim())
      .filter(Boolean);
  } else value = target.value;

  setAt(state.data, target.dataset.path, value);
  markDirty();
}

function handleSectionClick(event) {
  const target = event.target.closest('[data-collapse], [data-action]');
  if (!target) return;

  if (target.dataset.collapse) {
    toggleSection(target.dataset.collapse, target);
    return;
  }

  const action = target.dataset.action;
  if (action === 'view-attachment') {
    openAttachment(Number(target.dataset.index));
  } else if (action === 'open-attachment') {
    openAttachmentInTab(Number(target.dataset.index));
  } else if (action === 'save-attachment') {
    saveAttachment(Number(target.dataset.index));
  } else if (action === 'save-all-attachments') {
    state.attachments.forEach((attachment, index) => saveAttachment(index));
  } else if (action === 'add') {
    const definition = REPEATS[target.dataset.def];
    if (!definition) return;
    const items = getAt(state.data, definition.base);
    const list = Array.isArray(items) ? items : [];
    const item = blankItem(definition.id);
    if (definition.id === 'comparables') item.index = list.length + 1;
    list.push(item);
    setAt(state.data, definition.base, list);
    commitStructureChange();
  } else if (action === 'remove') {
    const definition = REPEATS[target.dataset.def];
    if (!definition) return;
    const list = getAt(state.data, definition.base);
    if (!Array.isArray(list)) return;
    list.splice(Number(target.dataset.index), 1);
    commitStructureChange();
  } else if (action === 'add-defect') {
    const structureIndex = Number(target.dataset.index);
    const defects = getAt(state.data, `improvements.structures.${structureIndex}.defects`);
    const list = Array.isArray(defects) ? defects : [];
    list.push(blankItem('defects'));
    setAt(state.data, `improvements.structures.${structureIndex}.defects`, list);
    commitStructureChange();
  } else if (action === 'remove-defect') {
    const structureIndex = Number(target.dataset.index);
    const defects = getAt(state.data, `improvements.structures.${structureIndex}.defects`);
    if (!Array.isArray(defects)) return;
    defects.splice(Number(target.dataset.defect), 1);
    commitStructureChange();
  }
}

function toggleSection(id, button) {
  if (state.collapsed.has(id)) state.collapsed.delete(id);
  else state.collapsed.add(id);
  const section = document.getElementById(`section-${id}`);
  const collapsed = state.collapsed.has(id);
  if (section) section.classList.toggle('is-collapsed', collapsed);
  button.textContent = collapsed ? '▸' : '▾';
  button.setAttribute('aria-expanded', String(!collapsed));
}

function commitStructureChange() {
  markDirty();
  const scrollY = window.scrollY;
  renderSections();
  renderNav();
  window.scrollTo({ top: scrollY });
}

function markDirty() {
  if (state.dirty) return;
  state.dirty = true;
  updateDirty();
}

function updateDirty() {
  els.dirtyChip.hidden = !state.dirty;
}

/* -------------------------------------------------------------------------- */
/* Saving                                                                     */
/* -------------------------------------------------------------------------- */

function save(target) {
  if (!state.data) return;
  const options = {
    target,
    attachments: state.attachments,
    spilloverToAddendum: els.spillover.checked,
    silent: true
  };
  if (target === '2.6' && els.formSelect.value !== 'auto') options.formType = els.formSelect.value;

  let result;
  try {
    result = UadJS.composeUad(state.data, options);
  } catch (error) {
    showReportCard({ title: 'Could not save', message: error.message, isError: true });
    return;
  }

  const name = outputName(target);
  const documentsLeftOut = target === '3.6' && state.sourceFormat !== '3.6' && state.attachments.length > 0;
  downloadBlob(new Blob([result.xml], { type: 'application/xml' }), name);
  state.dirty = false;
  updateDirty();
  showReportCard({
    title: `Saved UAD ${target}`,
    file: name,
    message: result.report.message,
    report: result.report,
    extraNote: documentsLeftOut
      ? 'This 3.6 file does not contain the embedded documents. Use Save next to each document to keep a copy.'
      : ''
  });
  showToast(`Saved ${name}`);
}

function outputName(target) {
  const base = state.fileName.replace(/\.xml$/i, '') || 'uad-report';
  return `${base}-uad-${target}.xml`;
}

function emphasizeSaveButton() {
  const primary = state.sourceFormat === '2.6' ? els.save26 : els.save36;
  for (const button of [els.save36, els.save26]) {
    button.classList.toggle('primary', button === primary);
    button.classList.toggle('secondary', button !== primary);
  }
}

function downloadBlob(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}

function showReportCard({ title, file = '', message = '', report = null, isError = false, extraNote = '' }) {
  els.reportCard.hidden = false;
  els.reportCard.classList.toggle('is-error', Boolean(isError));
  els.reportCard.replaceChildren();

  const head = el('div', { class: 'report-head' });
  const headText = el('div');
  headText.append(el('h2', { text: title }));
  if (file) headText.append(el('p', { class: 'report-file', text: file }));
  head.append(headText);
  const close = el('button', { class: 'btn ghost small', type: 'button', text: 'Close' });
  close.addEventListener('click', () => {
    els.reportCard.hidden = true;
    els.reportCard.replaceChildren();
  });
  head.append(close);
  els.reportCard.append(head);

  if (message) els.reportCard.append(el('p', { class: 'report-message', text: message }));
  if (extraNote) els.reportCard.append(el('p', { class: 'report-warning', text: extraNote }));

  if (report) {
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = `Save details: ${report.dropped.length} dropped, ${report.combined.length} moved to the addendum, ${report.missing.length} missing`;
    details.append(summary);

    const lists = el('div', { class: 'report-lists' });
    lists.append(reportList('Dropped fields', report.dropped, (item) => `${item.sourcePath}: ${item.reason}`));
    lists.append(
      reportList('Moved to the addendum', report.combined, (item) => `${[].concat(item.sourcePaths).join(', ')} → ${item.targetPath}`)
    );
    lists.append(reportList('Missing fields', report.missing, (item) => `${item.targetPath} (${item.severity})`));
    lists.append(reportList('Notes', report.notes, (item) => String(item)));
    details.append(lists);
    els.reportCard.append(details);
  }

  els.reportCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function reportList(title, items, format) {
  const box = el('div');
  const list = Array.isArray(items) ? items : [];
  box.append(el('h4', { text: `${title} (${list.length})` }));
  if (list.length === 0) {
    box.append(el('p', { class: 'empty', text: 'None.' }));
    return box;
  }
  const ul = document.createElement('ul');
  for (const item of list.slice(0, 20)) ul.append(el('li', { text: format(item) }));
  box.append(ul);
  if (list.length > 20) box.append(el('p', { class: 'empty', text: `and ${list.length - 20} more.` }));
  return box;
}

function showToast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    els.toast.hidden = true;
  }, 3500);
}

/* -------------------------------------------------------------------------- */
/* Navigation and search                                                      */
/* -------------------------------------------------------------------------- */

let scrollFrame = 0;

function onScroll() {
  if (scrollFrame) return;
  scrollFrame = requestAnimationFrame(() => {
    scrollFrame = 0;
    updateActiveSection();
  });
}

function renderNav() {
  els.nav.replaceChildren(
    ...SECTIONS.map((definition, index) => {
      const item = el('button', { class: 'nav-item', type: 'button' });
      item.append(el('span', { text: definition.title }));
      const count = sectionCount(definition);
      if (count !== null) item.append(el('span', { class: 'count', text: String(count) }));
      item.addEventListener('click', () => {
        if (els.fieldSearch.value) {
          els.fieldSearch.value = '';
          applySearch();
        }
        document.getElementById(`section-${definition.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveNav(item);
      });
      if (index === 0) item.classList.add('is-active');
      return item;
    })
  );
  updateActiveSection();
}

function updateActiveSection() {
  if (els.workspace.hidden) return;
  const items = [...els.nav.querySelectorAll('.nav-item')];
  let activeIndex = 0;
  SECTIONS.forEach((definition, index) => {
    const section = document.getElementById(`section-${definition.id}`);
    if (!section || section.hidden) return;
    if (section.getBoundingClientRect().top <= 100) activeIndex = index;
  });
  items.forEach((item, index) => item.classList.toggle('is-active', index === activeIndex));
}

function setActiveNav(active) {
  if (!active) return;
  for (const item of els.nav.querySelectorAll('.nav-item')) item.classList.toggle('is-active', item === active);
}

function applySearch() {
  const query = els.fieldSearch.value.trim().toLowerCase();
  state.searchTerm = query;
  els.sections.classList.toggle('is-searching', Boolean(query));
  let matches = 0;

  for (const section of els.sections.querySelectorAll('.form-section')) {
    let sectionMatches = 0;

    for (const field of section.querySelectorAll('.field')) {
      const label = field.querySelector('.field-label');
      const control = field.querySelector('.control-input');
      const value = control ? control.value : '';
      const hit =
        !query || (label && label.textContent.toLowerCase().includes(query)) || String(value).toLowerCase().includes(query);
      field.hidden = !hit;
      if (hit) {
        matches += 1;
        sectionMatches += 1;
      }
    }

    for (const group of section.querySelectorAll('.group')) {
      const any = [...group.querySelectorAll('.field')].some((field) => !field.hidden);
      group.hidden = Boolean(query) && !any;
    }

    for (const item of section.querySelectorAll('.repeat-item')) {
      const any = [...item.querySelectorAll('.field')].some((field) => !field.hidden);
      item.hidden = Boolean(query) && !any;
    }

    for (const repeat of section.querySelectorAll('.repeat')) {
      const fields = [...repeat.querySelectorAll('.field')];
      repeat.hidden = Boolean(query) && fields.length > 0 && !fields.some((field) => !field.hidden);
    }

    if (section.id === 'section-attachments') {
      let hits = 0;
      for (const card of section.querySelectorAll('.attachment-card')) {
        const hit = !query || card.textContent.toLowerCase().includes(query);
        card.hidden = !hit;
        if (hit) hits += 1;
      }
      section.hidden = Boolean(query) && hits === 0;
    } else {
      section.hidden = Boolean(query) && sectionMatches === 0;
    }
  }

  els.searchCount.textContent = query ? `${matches} field${matches === 1 ? '' : 's'} match` : '';
}

/* -------------------------------------------------------------------------- */
/* Drag and drop                                                              */
/* -------------------------------------------------------------------------- */

let dragDepth = 0;

function hasFiles(event) {
  return Array.from(event.dataTransfer?.types || []).includes('Files');
}

function onDragEnter(event) {
  if (!hasFiles(event)) return;
  event.preventDefault();
  dragDepth += 1;
  if (!els.comparePanel.hidden) {
    els.compareDrop.classList.add('is-dragging');
    return;
  }
  els.dropzone.classList.add('is-dragging');
  // The start screen already is the drop target. Dim the page only over a report.
  els.dropOverlay.hidden = !state.data;
}

function onDragLeave() {
  dragDepth = Math.max(0, dragDepth - 1);
  if (dragDepth === 0) {
    els.dropzone.classList.remove('is-dragging');
    els.compareDrop.classList.remove('is-dragging');
    els.dropOverlay.hidden = true;
  }
}

function onDrop(event) {
  event.preventDefault();
  dragDepth = 0;
  els.dropzone.classList.remove('is-dragging');
  els.compareDrop.classList.remove('is-dragging');
  els.dropOverlay.hidden = true;
  const file = event.dataTransfer?.files?.[0];
  if (!file) return;
  // A drop over the compare panel is the second file, not a new report.
  if (!els.comparePanel.hidden) compareWith(file);
  else openFile(file);
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function debounce(fn, delay) {
  let timer = 0;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
}

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else node[key] = value;
  }
  for (const child of [].concat(children)) node.append(child);
  return node;
}

function button(text, className, action, dataset = {}) {
  const node = el('button', { class: className, text, type: 'button' });
  node.dataset.action = action;
  for (const [key, value] of Object.entries(dataset)) node.dataset[key] = value;
  return node;
}

function getAt(object, path) {
  return path
    .split('.')
    .reduce((current, key) => (current === null || current === undefined ? undefined : current[key]), object);
}

function setAt(object, path, value) {
  const parts = path.split('.');
  let current = object;
  for (let index = 0; index < parts.length - 1; index += 1) {
    const key = parts[index];
    if (current[key] === null || current[key] === undefined) {
      current[key] = /^\d+$/.test(parts[index + 1]) ? [] : {};
    }
    current = current[key];
  }
  current[parts[parts.length - 1]] = value;
}

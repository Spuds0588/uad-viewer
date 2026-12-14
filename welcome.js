const HAS_EXTENSION =
  typeof chrome !== 'undefined' && Boolean(chrome.tabs) && Boolean(chrome.runtime && chrome.runtime.id);

const OS_LINKS = {
  win: { url: 'ms-settings:defaultapps', label: 'Open Windows default apps' },
  linux: { url: 'systemsettings://kcm_filetypes', label: 'Open file associations (KDE)' }
};

const OS_NOTES = {
  mac: 'macOS has no settings link for file types. Use Finder: right-click the file, then Get Info.',
  linux: 'On GNOME, open Settings → Default Applications instead.'
};

const settingsBtn = document.getElementById('settingsBtn');
const accessState = document.getElementById('accessState');
const osLink = document.getElementById('osLink');
const osNote = document.getElementById('osNote');
const osItems = [...document.querySelectorAll('.os-list li[data-os]')];

settingsBtn.addEventListener('click', () => {
  if (!HAS_EXTENSION) return;
  chrome.tabs.create({ url: `chrome://extensions/?id=${chrome.runtime.id}` });
});

async function currentOs() {
  if (HAS_EXTENSION && chrome.runtime.getPlatformInfo) {
    try {
      const info = await new Promise((resolve) => chrome.runtime.getPlatformInfo(resolve));
      if (info.os === 'win') return 'win';
      if (info.os === 'mac') return 'mac';
      if (info.os === 'linux' || info.os === 'openbsd') return 'linux';
    } catch {
      // Fall back to the user agent below.
    }
  }
  const ua = navigator.userAgent;
  if (/Windows/i.test(ua)) return 'win';
  if (/Mac OS X|Macintosh/i.test(ua)) return 'mac';
  return 'linux';
}

async function markCurrentOs() {
  const os = await currentOs();
  const item = osItems.find((li) => li.dataset.os === os);

  if (item) {
    item.classList.add('is-current');
    const tag = document.createElement('span');
    tag.className = 'os-tag';
    tag.textContent = 'This computer';
    item.querySelector('strong')?.append(tag);
    item.parentElement.prepend(item);
  }

  const link = OS_LINKS[os];
  if (link) {
    osLink.hidden = false;
    osLink.textContent = link.label;
    osLink.href = link.url;
  }

  if (OS_NOTES[os]) {
    osNote.textContent = OS_NOTES[os];
    osNote.hidden = false;
  }
}

async function checkAccess() {
  if (!HAS_EXTENSION || !chrome.extension?.isAllowedFileSchemeAccess) return;
  const allowed = await new Promise((resolve) => {
    chrome.extension.isAllowedFileSchemeAccess((value) => resolve(Boolean(value)));
  });
  accessState.textContent = allowed ? 'File access is on.' : 'File access is off.';
  accessState.classList.toggle('is-ok', allowed);
  settingsBtn.textContent = allowed ? 'Chrome extension settings' : 'Turn on file access';
}

// The user may come back from the settings page in the same tab.
window.addEventListener('focus', checkAccess);
markCurrentOs();
checkAccess();

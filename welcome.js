const HAS_EXTENSION =
  typeof chrome !== 'undefined' && Boolean(chrome.tabs) && Boolean(chrome.runtime && chrome.runtime.id);

const settingsBtn = document.getElementById('settingsBtn');
const accessState = document.getElementById('accessState');

settingsBtn.addEventListener('click', () => {
  if (!HAS_EXTENSION) return;
  chrome.tabs.create({ url: `chrome://extensions/?id=${chrome.runtime.id}` });
});

async function checkAccess() {
  if (!HAS_EXTENSION || !chrome.extension?.isAllowedFileSchemeAccess) return;
  const allowed = await new Promise((resolve) => {
    chrome.extension.isAllowedFileSchemeAccess((value) => resolve(Boolean(value)));
  });
  accessState.textContent = allowed ? 'File access is on.' : 'File access is off.';
  accessState.classList.toggle('is-ok', allowed);
  settingsBtn.textContent = allowed ? 'Extension settings' : 'Turn on file access';
}

// The user may come back from the settings page in the same tab.
window.addEventListener('focus', checkAccess);
checkAccess();

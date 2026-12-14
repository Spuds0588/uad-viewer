// UAD Viewer background worker.
//
// The usual way to open a file is to make Chrome the default app for .xml
// files. Chrome then navigates to the file, and this worker moves that
// navigation into the viewer. Chrome must have "Allow access to file URLs" on.
//
// The other way is the toolbar button: it opens the viewer, and the user drops
// a file on the page.

const VIEWER = 'viewer.html';
const WELCOME = 'welcome.html';

chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL(VIEWER) });
});

chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.tabs.create({ url: chrome.runtime.getURL(WELCOME) });
  }
});

function isAllowedFileAccess() {
  return new Promise((resolve) => {
    if (!chrome.extension?.isAllowedFileSchemeAccess) {
      resolve(false);
      return;
    }
    chrome.extension.isAllowedFileSchemeAccess((allowed) => resolve(Boolean(allowed)));
  });
}

chrome.webNavigation.onBeforeNavigate.addListener(async (details) => {
  if (details.frameId !== 0) return;
  const url = details.url;
  // Only local .xml files. The viewer page itself is chrome-extension://.
  if (!/^file:\/\/.*\.xml($|[?#])/i.test(url)) return;

  const allowed = await isAllowedFileAccess();
  const query = allowed
    ? `?fileUrl=${encodeURIComponent(url)}`
    : `?setup=file-access&fileUrl=${encodeURIComponent(url)}`;
  const target = chrome.runtime.getURL(VIEWER) + query;
  chrome.tabs.update(details.tabId, { url: target }, () => {
    // If the tab is already gone, open a new one instead of losing the click.
    if (chrome.runtime.lastError) chrome.tabs.create({ url: target });
  });
});

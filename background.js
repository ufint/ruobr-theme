// Opens a short feedback form when the extension is uninstalled.
// Works in Firefox (background scripts) and Chromium (MV3 service worker).
const api = typeof browser !== 'undefined' ? browser : chrome;
const UNINSTALL_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSeP27cvx-IY7u8hR89ssfDgZkIcy43gVZzS9wBpwaNHBzII4A/viewform';

function installUninstallPage() {
  try {
    const result = api.runtime.setUninstallURL(UNINSTALL_URL);
    if (result && typeof result.catch === 'function') result.catch(() => {});
  } catch (e) {}
}

installUninstallPage();
if (api.runtime.onInstalled) api.runtime.onInstalled.addListener(installUninstallPage);
if (api.runtime.onStartup) api.runtime.onStartup.addListener(installUninstallPage);

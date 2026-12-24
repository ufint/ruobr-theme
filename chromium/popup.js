const api = typeof browser !== 'undefined' ? browser : chrome;
document.getElementById('edit').onclick = async () => {
  const url = api.runtime.getURL('settings.html');
  try {
    // Chrome 116+: find an already open settings tab without the "tabs" permission.
    const [ctx] = await api.runtime.getContexts({
      contextTypes: ['TAB'],
      documentUrls: [url],
    });
    if (ctx && ctx.tabId != null) {
      await api.tabs.update(ctx.tabId, { active: true });
      if (ctx.windowId != null) await api.windows.update(ctx.windowId, { focused: true });
      window.close();
      return;
    }
  } catch (e) {}
  await api.tabs.create({ url });
  window.close();
};

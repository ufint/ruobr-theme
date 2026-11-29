const api = typeof browser !== 'undefined' ? browser : chrome;
document.getElementById('edit').onclick = async () => {
  const url = api.runtime.getURL('settings.html');
  try {
    const [t] = await api.tabs.query({ url });
    if (t) {
      await api.tabs.update(t.id, { active: true });
      await api.windows.update(t.windowId, { focused: true });
      window.close();
      return;
    }
  } catch (e) {}
  await api.tabs.create({ url });
  window.close();
};

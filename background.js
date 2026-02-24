const STORAGE_KEY = 'profiles';
const ACTIVE_KEY = 'activeProfile';

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'APPLY_PROFILE') {
    applyProfile(message.profileName).then(sendResponse);
    return true;
  }
});

async function applyProfile(name) {
  const data = await chrome.storage.local.get([STORAGE_KEY, ACTIVE_KEY]);
  const profiles = data[STORAGE_KEY] || {};
  const profile = profiles[name];
  if (!profile) return { ok: false, error: 'Profile not found' };

  const all = await chrome.management.getAll();
  const targetIds = new Set(profile.extensionIds);

  for (const ext of all) {
    if (!ext.enabled && targetIds.has(ext.id)) {
      await chrome.management.setEnabled(ext.id, true);
    } else if (ext.enabled && !targetIds.has(ext.id) && !ext.isApp && !ext.isTheme) {
      await chrome.management.setEnabled(ext.id, false);
    }
  }

  await chrome.storage.local.set({ [ACTIVE_KEY]: name });
  return { ok: true };
}

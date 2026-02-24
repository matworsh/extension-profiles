async function getEnabledExtensions() {
  const all = await chrome.management.getAll();
  return all.filter((e) => e.enabled && !e.isApp && !e.isTheme).map((e) => ({ id: e.id, name: e.name }));
}

async function loadProfiles() {
  const data = await chrome.storage.local.get(['profiles']);
  const profiles = data.profiles || {};
  renderProfiles(profiles);
}

function renderProfiles(profiles) {
  const list = document.getElementById('profile-list');
  list.innerHTML = '';

  Object.keys(profiles).forEach((name) => {
    const p = profiles[name];
    const div = document.createElement('div');
    div.className = 'profile-card';
    div.innerHTML = `
      <strong>${name}</strong>
      <div class="ext-list">${p.extensions.map((e) => e.name).join(', ')}</div>
      <div style="margin-top:8px;">
        <button data-delete="${name}" style="background:#ef4444;color:white;">Delete</button>
      </div>
    `;
    list.appendChild(div);
  });
}

document.getElementById('save').addEventListener('click', async () => {
  const name = document.getElementById('profile-name').value.trim();
  if (!name) return;
  const enabled = await getEnabledExtensions();

  const data = await chrome.storage.local.get(['profiles']);
  const profiles = data.profiles || {};
  profiles[name] = {
    extensionIds: enabled.map((e) => e.id),
    extensions: enabled
  };
  await chrome.storage.local.set({ profiles });
  document.getElementById('profile-name').value = '';
  loadProfiles();
});

document.getElementById('profile-list').addEventListener('click', async (e) => {
  const name = e.target.getAttribute('data-delete');
  if (!name) return;
  const data = await chrome.storage.local.get(['profiles']);
  const profiles = data.profiles || {};
  delete profiles[name];
  await chrome.storage.local.set({ profiles });
  loadProfiles();
});

loadProfiles();

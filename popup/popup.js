import { isPaidUser, openPaywall } from '../libs/extensionpay.js';

async function loadProfiles() {
  const data = await chrome.storage.local.get(['profiles', 'activeProfile']);
  const profiles = data.profiles || {};
  const active = data.activeProfile || '';
  const container = document.getElementById('profiles');
  const empty = document.getElementById('empty');

  container.innerHTML = '';
  const names = Object.keys(profiles);
  empty.style.display = names.length ? 'none' : 'block';

  names.forEach((name) => {
    const div = document.createElement('div');
    div.className = 'profile';
    div.innerHTML = `
      <div>${name}${active === name ? ' (active)' : ''}</div>
      <button class="btn" data-name="${name}">Apply</button>
    `;
    container.appendChild(div);
  });

  const paid = await isPaidUser();
  document.getElementById('upgrade').style.display = paid ? 'none' : 'block';
}

document.getElementById('profiles').addEventListener('click', (e) => {
  const name = e.target.getAttribute('data-name');
  if (!name) return;
  chrome.runtime.sendMessage({ type: 'APPLY_PROFILE', profileName: name }, () => {
    loadProfiles();
  });
});

document.getElementById('open-options').addEventListener('click', () => {
  chrome.runtime.openOptionsPage();
});

document.getElementById('upgrade').addEventListener('click', () => {
  openPaywall();
});

loadProfiles();

import { DEFAULT_SETTINGS, sanitizeSettings } from './timer-core.js';

const KEYS = Object.keys(DEFAULT_SETTINGS);
const $ = (id) => document.getElementById(id);

function fill(settings) {
  for (const k of KEYS) $(k).value = settings[k];
}

async function save(raw) {
  const clean = sanitizeSettings(raw);
  await chrome.storage.local.set({ settings: clean });
  fill(clean);
  $('msg').textContent = 'ذخیره شد';
  setTimeout(() => ($('msg').textContent = ''), 1500);
}

$('save').addEventListener('click', () => {
  save(Object.fromEntries(KEYS.map((k) => [k, $(k).value])));
});
$('defaults').addEventListener('click', () => save(DEFAULT_SETTINGS));

const { settings } = await chrome.storage.local.get('settings');
fill(sanitizeSettings(settings));

import { sanitizeSettings, phaseDurationMs, remainingMs, formatMMSS, dayKey } from './timer-core.js';

const $ = (id) => document.getElementById(id);
const LABELS = { work: 'کار', break: 'استراحت', longBreak: 'استراحت بلند' };
const fa = (v) => String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
let state = null;
let settings = sanitizeSettings();

const send = (type, extra = {}) => chrome.runtime.sendMessage({ type, ...extra });

function render() {
  if (!state) return;
  const ms = state.status === 'idle' ? phaseDurationMs(state.phase, settings) : remainingMs(state, Date.now());
  $('time').textContent = fa(formatMMSS(ms));
  $('phase').textContent = LABELS[state.phase];
  $('phase').className = `phase ${state.phase}`;
  $('main').textContent = state.status === 'running' ? 'توقف' : state.status === 'paused' ? 'ادامه' : 'شروع';
  const count = state.today.day === dayKey(new Date()) ? state.today.count : 0;
  $('today').textContent = `امروز: ${fa(count)} 🍅`;
  if (document.activeElement !== $('task')) $('task').value = state.task;
  document.title = state.status === 'running' ? `${fa(formatMMSS(ms))} پومودورو` : 'پومودورو';
}

async function load() {
  const data = await chrome.storage.local.get(['state', 'settings']);
  settings = sanitizeSettings(data.settings);
  state = data.state ?? { status: 'idle', phase: 'work', endsAt: null, remainingMs: null, completedWork: 0, task: '', today: { day: dayKey(new Date()), count: 0 } };
  render();
}

$('main').addEventListener('click', () => {
  send(state.status === 'running' ? 'pause' : state.status === 'paused' ? 'resume' : 'start');
});
$('skip').addEventListener('click', () => send('skip'));
$('reset').addEventListener('click', () => send('reset'));
$('reset-today').addEventListener('click', () => send('resetToday'));
$('task').addEventListener('change', (e) => send('setTask', { task: e.target.value }));
$('report').addEventListener('click', (e) => {
  e.preventDefault();
  chrome.tabs.create({ url: chrome.runtime.getURL('src/report.html') });
});
$('opts').addEventListener('click', (e) => { e.preventDefault(); chrome.runtime.openOptionsPage(); });

chrome.storage.onChanged.addListener((changes) => {
  if (changes.state) state = changes.state.newValue;
  if (changes.settings) settings = sanitizeSettings(changes.settings.newValue);
  render();
});

await load();
setInterval(render, 250);

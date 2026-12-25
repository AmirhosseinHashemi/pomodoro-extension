import {
  sanitizeSettings, nextPhase, phaseDurationMs, remainingMs, dayKey, pruneLog,
} from './timer-core.js';

const PHASE_ALARM = 'phase-end';
const BADGE_ALARM = 'badge-tick';

const initialState = () => ({
  status: 'idle', phase: 'work', endsAt: null, remainingMs: null,
  completedWork: 0, task: '', today: { day: dayKey(new Date()), count: 0 },
});

async function getSettings() {
  const { settings } = await chrome.storage.local.get('settings');
  return sanitizeSettings(settings);
}

async function getState() {
  const { state } = await chrome.storage.local.get('state');
  const s = state ?? initialState();
  const today = dayKey(new Date());
  if (s.today.day !== today) s.today = { day: today, count: 0 };
  return s;
}

async function setState(state) {
  await chrome.storage.local.set({ state });
  await updateBadge(state);
  return state;
}

async function updateBadge(state) {
  if (state.status === 'idle') {
    await chrome.action.setBadgeText({ text: '' });
    return;
  }
  const mins = Math.ceil(remainingMs(state, Date.now()) / 60000);
  await chrome.action.setBadgeText({ text: String(mins) });
  await chrome.action.setBadgeBackgroundColor({ color: state.phase === 'work' ? '#d9342b' : '#2e9e4f' });
}

async function startRunning(state, durationMs) {
  const endsAt = Date.now() + durationMs;
  await chrome.alarms.create(PHASE_ALARM, { when: endsAt });
  await chrome.alarms.create(BADGE_ALARM, { periodInMinutes: 1 });
  return setState({ ...state, status: 'running', endsAt, remainingMs: null });
}

async function goIdle(state) {
  await chrome.alarms.clear(PHASE_ALARM);
  await chrome.alarms.clear(BADGE_ALARM);
  return setState({ ...state, status: 'idle', endsAt: null, remainingMs: null });
}

async function ensureOffscreen() {
  if (await chrome.offscreen.hasDocument()) return;
  await chrome.offscreen.createDocument({
    url: 'src/offscreen.html', reasons: ['AUDIO_PLAYBACK'], justification: 'Play end-of-session sound',
  });
}

async function playSound() {
  try {
    await ensureOffscreen();
    await chrome.runtime.sendMessage({ type: 'play-sound' });
  } catch (e) {
    console.warn('sound failed', e);
  }
}

async function notify(title, message) {
  const level = await chrome.notifications.getPermissionLevel();
  if (level !== 'granted') console.warn('Notifications are disabled for this browser/extension:', level);
  return new Promise((resolve) => {
    chrome.notifications.create(
      `pomodoro-${Date.now()}`,
      { type: 'basic', iconUrl: chrome.runtime.getURL('icons/icon128.png'), title, message, priority: 2, requireInteraction: true },
      (id) => {
        if (chrome.runtime.lastError) console.error('Notification failed:', chrome.runtime.lastError.message);
        else console.log('Notification shown:', id);
        resolve();
      },
    );
  });
}

const LOG_KEEP_DAYS = 90;

async function appendLog(state) {
  const end = state.endsAt ?? Date.now();
  const durMs = state.phaseMs ?? 0;
  const start = state.startedAt ?? end - durMs;
  const { log = [] } = await chrome.storage.local.get('log');
  log.push({ day: dayKey(new Date(start)), phase: state.phase, start, end, durMs, task: state.task });
  await chrome.storage.local.set({ log: pruneLog(log, Date.now(), LOG_KEEP_DAYS) });
}

async function finishPhase() {
  const state = await getState();
  if (state.status !== 'running') return state;
  const settings = await getSettings();
  const wasWork = state.phase === 'work';
  await appendLog(state);
  const next = nextPhase(state.phase, state.completedWork, settings);
  const updated = {
    ...state, ...next,
    today: wasWork ? { ...state.today, count: state.today.count + 1 } : state.today,
  };
  const result = await goIdle(updated);
  await notify(
    wasWork ? 'جلسه‌ی کار تمام شد 🍅' : 'استراحت تمام شد',
    next.phase === 'work' ? 'وقت تمرکز است.'
      : next.phase === 'longBreak' ? 'یک استراحت بلند بگیر.' : 'یک استراحت کوتاه بگیر.',
  );
  await playSound();
  return result;
}

async function handle(msg) {
  const state = await getState();
  const settings = await getSettings();
  switch (msg.type) {
    case 'start': {
      const dur = phaseDurationMs(state.phase, settings);
      return startRunning({ ...state, startedAt: Date.now(), phaseMs: dur }, dur);
    }
    case 'pause': {
      if (state.status !== 'running') return state;
      const left = remainingMs(state, Date.now());
      await chrome.alarms.clear(PHASE_ALARM);
      await chrome.alarms.clear(BADGE_ALARM);
      return setState({ ...state, status: 'paused', endsAt: null, remainingMs: left });
    }
    case 'resume':
      if (state.status !== 'paused') return state;
      return startRunning(state, state.remainingMs);
    case 'reset':
      return goIdle({ ...state, phase: 'work' });
    case 'skip': {
      const next = nextPhase(state.phase, state.completedWork, settings);
      // skipping a work session does not count as a completed pomodoro
      const completedWork = state.phase === 'work' ? state.completedWork : next.completedWork;
      return goIdle({ ...state, phase: next.phase, completedWork });
    }
    case 'resetToday':
      return setState({ ...state, completedWork: 0, today: { day: dayKey(new Date()), count: 0 } });
    case 'setTask':
      return setState({ ...state, task: String(msg.task ?? '').slice(0, 200) });
    default:
      return state;
  }
}

async function reconcile() {
  const state = await getState();
  if (state.status === 'running') {
    if (state.endsAt <= Date.now()) await finishPhase();
    else {
      await chrome.alarms.create(PHASE_ALARM, { when: state.endsAt });
      await chrome.alarms.create(BADGE_ALARM, { periodInMinutes: 1 });
      await updateBadge(state);
    }
  } else {
    await updateBadge(state);
  }
}

chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === PHASE_ALARM) await finishPhase();
  else if (alarm.name === BADGE_ALARM) await updateBadge(await getState());
});

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  if (!msg || msg.type === 'play-sound') return false;
  handle(msg).then(sendResponse);
  return true;
});

chrome.runtime.onStartup.addListener(reconcile);
chrome.runtime.onInstalled.addListener(reconcile);

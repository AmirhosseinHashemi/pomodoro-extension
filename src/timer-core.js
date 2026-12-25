export const DEFAULT_SETTINGS = { workMin: 25, breakMin: 5, longBreakMin: 15, longEvery: 4 };

export function sanitizeSettings(raw) {
  const out = { ...DEFAULT_SETTINGS };
  if (!raw || typeof raw !== 'object') return out;
  for (const key of Object.keys(DEFAULT_SETTINGS)) {
    const n = Number(raw[key]);
    const max = key === 'longEvery' ? 20 : 180;
    if (Number.isInteger(n) && n >= 1 && n <= max) out[key] = n;
  }
  return out;
}

export function nextPhase(phase, completedWork, settings) {
  if (phase === 'work') {
    const done = completedWork + 1;
    return { phase: done % settings.longEvery === 0 ? 'longBreak' : 'break', completedWork: done };
  }
  return { phase: 'work', completedWork };
}

export function phaseDurationMs(phase, settings) {
  const min = phase === 'work' ? settings.workMin
    : phase === 'break' ? settings.breakMin : settings.longBreakMin;
  return min * 60000;
}

export function remainingMs(state, now) {
  if (state.status === 'paused') return state.remainingMs;
  return Math.max(0, state.endsAt - now);
}

export function formatMMSS(ms) {
  const total = Math.ceil(Math.max(0, ms) / 1000);
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}

export function dayKey(date) {
  const p = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${p(date.getMonth() + 1)}-${p(date.getDate())}`;
}

export function summarizeDay(log, day) {
  const entries = log.filter((e) => e.day === day).sort((a, b) => a.start - b.start);
  const work = entries.filter((e) => e.phase === 'work');
  const groups = new Map();
  for (const e of work) {
    const g = groups.get(e.task) ?? { task: e.task, ms: 0, count: 0 };
    g.ms += e.durMs;
    g.count += 1;
    groups.set(e.task, g);
  }
  return {
    entries,
    pomodoros: work.length,
    focusMs: work.reduce((t, e) => t + e.durMs, 0),
    breakMs: entries.filter((e) => e.phase !== 'work').reduce((t, e) => t + e.durMs, 0),
    firstStart: entries.length ? entries[0].start : null,
    lastEnd: entries.length ? Math.max(...entries.map((e) => e.end)) : null,
    byTask: [...groups.values()].sort((a, b) => b.ms - a.ms),
  };
}

export function pruneLog(log, now, keepDays) {
  const cutoff = now - keepDays * 86400000;
  return log.filter((e) => e.end >= cutoff);
}

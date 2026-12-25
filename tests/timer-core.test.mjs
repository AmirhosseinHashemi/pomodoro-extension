import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_SETTINGS, sanitizeSettings, nextPhase, phaseDurationMs,
  remainingMs, formatMMSS, dayKey,
} from '../src/timer-core.js';

test('work -> break', () => {
  assert.deepEqual(nextPhase('work', 0, DEFAULT_SETTINGS), { phase: 'break', completedWork: 1 });
});
test('4th work -> longBreak', () => {
  assert.deepEqual(nextPhase('work', 3, DEFAULT_SETTINGS), { phase: 'longBreak', completedWork: 4 });
});
test('break -> work keeps count', () => {
  assert.deepEqual(nextPhase('break', 1, DEFAULT_SETTINGS), { phase: 'work', completedWork: 1 });
  assert.deepEqual(nextPhase('longBreak', 4, DEFAULT_SETTINGS), { phase: 'work', completedWork: 4 });
});
test('sanitizeSettings falls back on invalid values', () => {
  assert.equal(sanitizeSettings({ workMin: 0 }).workMin, 25);
  assert.equal(sanitizeSettings({ workMin: 'abc' }).workMin, 25);
  assert.equal(sanitizeSettings({ workMin: -5 }).workMin, 25);
  assert.equal(sanitizeSettings({ workMin: 500 }).workMin, 25);
  assert.equal(sanitizeSettings({ workMin: '50' }).workMin, 50);
  assert.deepEqual(sanitizeSettings(undefined), DEFAULT_SETTINGS);
});
test('phaseDurationMs', () => {
  assert.equal(phaseDurationMs('work', DEFAULT_SETTINGS), 25 * 60000);
  assert.equal(phaseDurationMs('break', DEFAULT_SETTINGS), 5 * 60000);
  assert.equal(phaseDurationMs('longBreak', DEFAULT_SETTINGS), 15 * 60000);
});
test('formatMMSS', () => {
  assert.equal(formatMMSS(1499001), '25:00');
  assert.equal(formatMMSS(0), '00:00');
  assert.equal(formatMMSS(61000), '01:01');
});
test('remainingMs running / paused / past', () => {
  assert.equal(remainingMs({ status: 'running', endsAt: 10000 }, 4000), 6000);
  assert.equal(remainingMs({ status: 'paused', remainingMs: 777 }, 4000), 777);
  assert.equal(remainingMs({ status: 'running', endsAt: 1000 }, 4000), 0);
});
test('dayKey', () => {
  assert.equal(dayKey(new Date(2026, 11, 22)), '2026-12-22');
});

import { summarizeDay, pruneLog } from '../src/timer-core.js';

const M = 60000;
const sample = [
  { day: '2026-12-22', phase: 'work', start: 1000 * M, end: 1025 * M, durMs: 25 * M, task: 'API' },
  { day: '2026-12-22', phase: 'break', start: 1025 * M, end: 1030 * M, durMs: 5 * M, task: 'API' },
  { day: '2026-12-22', phase: 'work', start: 1030 * M, end: 1055 * M, durMs: 25 * M, task: 'API' },
  { day: '2026-12-22', phase: 'work', start: 1060 * M, end: 1085 * M, durMs: 25 * M, task: '' },
  { day: '2026-12-21', phase: 'work', start: 10 * M, end: 35 * M, durMs: 25 * M, task: 'old' },
];

test('summarizeDay totals and grouping', () => {
  const s = summarizeDay(sample, '2026-12-22');
  assert.equal(s.pomodoros, 3);
  assert.equal(s.focusMs, 75 * M);
  assert.equal(s.breakMs, 5 * M);
  assert.equal(s.firstStart, 1000 * M);
  assert.equal(s.lastEnd, 1085 * M);
  assert.deepEqual(s.byTask, [{ task: 'API', ms: 50 * M, count: 2 }, { task: '', ms: 25 * M, count: 1 }]);
  assert.equal(s.entries.length, 4);
  assert.equal(s.entries[0].start, 1000 * M);
});
test('summarizeDay on empty day', () => {
  const s = summarizeDay(sample, '2000-01-01');
  assert.equal(s.pomodoros, 0);
  assert.equal(s.firstStart, null);
  assert.deepEqual(s.byTask, []);
});
test('pruneLog drops entries older than N days', () => {
  const now = Date.UTC(2026, 11, 22);
  const day = 86400000;
  const log = [{ end: now - 100 * day }, { end: now - 10 * day }];
  assert.equal(pruneLog(log, now, 90).length, 1);
});

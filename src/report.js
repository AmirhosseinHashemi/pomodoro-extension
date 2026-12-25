import { summarizeDay, dayKey } from './timer-core.js';

const $ = (id) => document.getElementById(id);
const fa = (v) => String(v).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const PHASE = { work: 'تمرکز', break: 'استراحت', longBreak: 'استراحت بلند' };
const hhmm = (ts) => new Date(ts).toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit', hour12: false });
const dateFa = (day) => new Date(`${day}T12:00:00`).toLocaleDateString('fa-IR', { dateStyle: 'full' });
const mins = (ms) => Math.round(ms / 60000);
const dur = (ms) => {
  const m = mins(ms);
  const h = Math.floor(m / 60);
  return h ? `${fa(h)} ساعت و ${fa(m % 60)} دقیقه` : `${fa(m)} دقیقه`;
};
const label = (e) => (e.phase === 'work' ? e.task || 'بدون عنوان' : PHASE[e.phase]);

let log = [];
let day = dayKey(new Date());

function shiftDay(delta) {
  const d = new Date(`${day}T12:00:00`);
  d.setDate(d.getDate() + delta);
  return dayKey(d);
}

function reportText(s) {
  const lines = [`گزارش ${dateFa(day)}`, `پومودورو: ${fa(s.pomodoros)} | تمرکز: ${dur(s.focusMs)} | استراحت: ${dur(s.breakMs)}`, ''];
  for (const e of s.entries) lines.push(`${hhmm(e.start)} تا ${hhmm(e.end)}  ${e.phase === 'work' ? 'تمرکز' : 'استراحت'}: ${label(e)}`);
  if (s.byTask.length) {
    lines.push('', 'به تفکیک کار:');
    for (const t of s.byTask) lines.push(`- ${t.task || 'بدون عنوان'}: ${dur(t.ms)} (${fa(t.count)} پومودورو)`);
  }
  return lines.join('\n');
}

function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text !== undefined) n.textContent = text;
  return n;
}

function render() {
  const s = summarizeDay(log, day);
  $('date').textContent = dateFa(day);
  $('next').disabled = day >= dayKey(new Date());

  const cards = [
    [fa(s.pomodoros), 'پومودورو'],
    [dur(s.focusMs), 'زمان تمرکز'],
    [dur(s.breakMs), 'زمان استراحت'],
    [s.firstStart ? `${hhmm(s.firstStart)}–${hhmm(s.lastEnd)}` : '—', 'بازه‌ی فعالیت'],
  ];
  $('cards').replaceChildren(...cards.map(([v, l]) => {
    const c = el('div', 'card');
    c.append(el('b', '', v), el('span', '', l));
    return c;
  }));

  if (!s.entries.length) {
    $('timeline').replaceChildren(el('p', 'muted', 'برای این روز چیزی ثبت نشده است.'));
    $('tasks').replaceChildren();
    return;
  }

  $('timeline').replaceChildren(...s.entries.map((e) => {
    const r = el('div', `row ${e.phase}`);
    r.append(el('span', 'time', `${hhmm(e.start)} – ${hhmm(e.end)}`), el('span', 'what', label(e)), el('span', 'dur', dur(e.durMs)));
    return r;
  }));

  $('tasks').replaceChildren(...s.byTask.map((t) => {
    const r = el('div', 'task-line');
    r.append(el('span', '', t.task || 'بدون عنوان'), el('span', 'muted', `${dur(t.ms)} · ${fa(t.count)} پومودورو`));
    return r;
  }));
}

$('prev').addEventListener('click', () => { day = shiftDay(-1); render(); });
$('next').addEventListener('click', () => { day = shiftDay(1); render(); });
$('copy').addEventListener('click', async () => {
  await navigator.clipboard.writeText(reportText(summarizeDay(log, day)));
  $('msg').textContent = 'کپی شد';
  setTimeout(() => ($('msg').textContent = ''), 1500);
});
chrome.storage.onChanged.addListener((c) => { if (c.log) { log = c.log.newValue ?? []; render(); } });

({ log = [] } = await chrome.storage.local.get('log'));
render();

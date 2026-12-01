import { stripTitleEmojis } from './displayTitle.js';

export function localDate(now = new Date()) {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function currentWeek(now = new Date()) {
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  monday.setDate(monday.getDate() - (monday.getDay() + 6) % 7);
  return `Week of ${localDate(monday)}`;
}

export function defaultScheduleWeek(tasks, now = new Date()) {
  const week = currentWeek(now);
  return tasks.some(task => task.week === week) ? week : 'All';
}

export function selectedScheduleWeek(tasks, selection, revision, now) {
  if (selection && selection.revision === revision &&
      (selection.week === 'All' || tasks.some(task => task.week === selection.week))) return selection.week;
  return defaultScheduleWeek(tasks, now);
}

export function upcomingTasks(tasks, now = new Date()) {
  const today = localDate(now);
  const active = tasks.filter(task => !['Completed', 'Submitted'].includes(task.status));
  const current = active.filter(task => task.due >= today).sort((a, b) => a.due.localeCompare(b.due));
  return current.length ? current : active;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function formatWeekLabel(weekStr) {
  if (typeof weekStr !== 'string') return '';
  const trimmed = weekStr.trim();
  const match = /^Week of (\d{4}-\d{2}-\d{2})$/.exec(trimmed);
  if (!match) return trimmed;
  const date = new Date(`${match[1]}T12:00:00`);
  if (Number.isNaN(date.getTime())) return trimmed;
  const formatted = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' }).format(date);
  return `Week of ${formatted}`;
}

export function formatDayMeta(isoDate, todayIso = localDate()) {
  const raw = typeof isoDate === 'string' ? isoDate.trim() : '';
  if (!ISO_DATE_RE.test(raw)) {
    return {
      key: 'unscheduled',
      weekday: 'Flexible',
      shortWeekday: 'Flex',
      shortDate: '',
      pillLabel: 'Flexible',
      fullLabel: 'Flexible / Unscheduled',
      isToday: false,
    };
  }

  const date = new Date(`${raw}T12:00:00`);
  if (Number.isNaN(date.getTime())) {
    return {
      key: 'unscheduled',
      weekday: 'Flexible',
      shortWeekday: 'Flex',
      shortDate: '',
      pillLabel: 'Flexible',
      fullLabel: 'Flexible / Unscheduled',
      isToday: false,
    };
  }

  const weekday = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(date);
  const shortWeekday = new Intl.DateTimeFormat('en-US', { weekday: 'short' }).format(date);
  const shortDate = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date);
  const dayNum = date.getDate();

  return {
    key: raw,
    weekday,
    shortWeekday,
    shortDate,
    pillLabel: `${shortWeekday} ${dayNum}`,
    fullLabel: `${weekday}, ${shortDate}`,
    isToday: raw === todayIso,
  };
}

export function groupTasksByDay(tasks = [], todayIso = localDate()) {
  const buckets = new Map();
  for (const task of tasks) {
    const meta = formatDayMeta(task?.due, todayIso);
    let bucket = buckets.get(meta.key);
    if (!bucket) {
      bucket = { ...meta, tasks: [] };
      buckets.set(meta.key, bucket);
    }
    bucket.tasks.push(task);
  }

  return [...buckets.values()].sort((a, b) => {
    if (a.key === 'unscheduled' && b.key === 'unscheduled') return 0;
    if (a.key === 'unscheduled') return 1;
    if (b.key === 'unscheduled') return -1;
    return a.key.localeCompare(b.key);
  });
}

export function formatDisplayTitle(title, subject) {
  const raw = stripTitleEmojis(typeof title === 'string' ? title.trim() : '');
  const subj = typeof subject === 'string' ? subject.trim() : '';
  if (!raw || !subj) return raw;

  const escaped = subj.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = new RegExp(`^${escaped}\\s*(?::|—|-)\\s*(.+)$`, 'i').exec(raw);
  if (match && match[1].trim()) {
    return match[1].trim();
  }
  return raw;
}

export function isChessTask(task) {
  return /^chess$/i.test(task?.subject?.trim() || '') || /^chess\s*:/i.test(task?.title || '');
}

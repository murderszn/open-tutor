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

export function upcomingTasks(tasks, now = new Date()) {
  const today = localDate(now);
  const active = tasks.filter(task => !['Completed', 'Submitted'].includes(task.status));
  const current = active.filter(task => task.due >= today).sort((a,b) => a.due.localeCompare(b.due));
  return current.length ? current : active;
}

function minutes(value, field) {
  if (typeof value !== 'string' || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new Error(`${field}: ожидается время в формате HH:MM`);
  }
  return Number(value.slice(0, 2)) * 60 + Number(value.slice(3));
}

function clock(value) {
  return [Math.floor(value / 60), value % 60].map(n => String(n).padStart(2, '0')).join(':');
}

function interval(record, field) {
  const start = minutes(record?.start, field + '.start');
  const end = minutes(record?.end, field + '.end');
  if (end <= start) throw new Error(field + ': конец должен быть позже начала');
  return [start, end];
}

function positive(value, field) {
  if (!Number.isSafeInteger(value) || value < 1) throw new Error(field + ': ожидается целое число больше нуля');
  return value;
}

export function plan(data) {
  const [opening, closing] = interval(data?.period, 'period');
  const people = positive(data.people, 'people');
  const duration = positive(data.duration, 'duration');
  if (!Array.isArray(data.rooms)) throw new Error('rooms: ожидается массив аудиторий');
  const ids = new Set();
  const windows = [];
  for (const [index, room] of data.rooms.entries()) {
    const field = 'rooms[' + index + ']';
    const id = room?.id;
    if (typeof id !== 'string' || !/^[\p{L}\p{N}_-]{1,48}$/u.test(id) || ids.has(id)) {
      throw new Error(field + '.id: нужен уникальный код из букв, цифр, дефиса или подчёркивания');
    }
    ids.add(id);
    const capacity = positive(room.capacity, field + '.capacity');
    if (!Array.isArray(room.busy)) throw new Error(field + '.busy: ожидается массив занятий');
    const busy = room.busy.map((item, i) => interval(item, field + '.busy[' + i + ']'));
    if (capacity < people) continue;
    busy.sort((a, b) => a[0] - b[0]);
    let cursor = opening;
    function recordGap(end) {
      if (end - cursor >= duration) {
        windows.push({room: id, capacity, start: clock(cursor), end: clock(end),
          lastStart: clock(end - duration), minutes: end - cursor});
      }
    }
    for (const [start, end] of busy) {
      if (start >= closing) break;
      recordGap(start);
      cursor = Math.max(cursor, end);
    }
    recordGap(closing);
  }
  windows.sort((a, b) => a.start.localeCompare(b.start) || a.capacity - b.capacity ||
    (a.room < b.room ? -1 : Number(a.room > b.room)));
  return {period: {start: clock(opening), end: clock(closing)}, people, duration, windows};
}

export function markdown({period, people, duration, windows}) {
  const lines = ['# Свободные аудитории', '',
    `Период ${period.start}–${period.end} · группа ${people} чел. · встреча ${duration} мин.`, '',
    `Подходящих окон: **${windows.length}**.`, ''];
  if (windows.length) {
    lines.push('| Аудитория | Мест | С | До | Самое позднее начало | Минут свободно |',
      '| --- | ---: | --- | --- | --- | ---: |');
    for (const w of windows) lines.push(`| ${w.room} | ${w.capacity} | ${w.start} | ${w.end} | ${w.lastStart} | ${w.minutes} |`);
  } else lines.push('Попробуйте сократить встречу или изменить период поиска.');
  return lines.join('\n') + '\n';
}

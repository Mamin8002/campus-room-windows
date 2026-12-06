import test from 'node:test';
import assert from 'node:assert/strict';
import {plan} from '../src/planner.js';

const period = {start:'10:00', end:'11:00'};
const input = room => ({period, people:8, duration:15, rooms:[{id:'A', capacity:8, busy:[], ...room}]});

test('Пересечение, вложение и занятия за границами периода', () => {
  const busy = [['10:45','11:30'],['09:30','10:15'],['10:00','10:10'],['10:42','10:45']]
    .map(([start,end]) => ({start,end}));
  assert.deepEqual(plan(input({busy})).windows, [
    {room:'A', capacity:8, start:'10:15', end:'10:42', lastStart:'10:27', minutes:27}
  ]);
});

test('Недостаточная вместимость исключает аудиторию', () => {
  assert.deepEqual(plan(input({capacity:7})).windows, []);
});

test('Ошибки данных указывают поле, включая занятия в малой аудитории', () => {
  for (const [data, error] of [
    [input({busy:[{start:'10:60', end:'11:00'}], capacity:1}), /rooms\[0\].busy\[0\].start/],
    [input({busy:[{start:'10:40', end:'10:20'}]}), /конец/],
    [{...input(), duration:0}, /duration/],
    [{...input(), rooms:[...input().rooms, ...input().rooms]}, /уникальный/]
  ]) assert.throws(() => plan(data), error);
});

test('Для 256 расписаний все допустимые старты совпадают с поминутным перебором', () => {
  const time = minute => '10:' + String(minute).padStart(2, '0');
  for (let mask = 0; mask < 256; mask++) {
    const busy = [];
    for (let i = 0; i < 8; i++) {
      if (mask & (1 << i)) busy.push({start:time(i*4), end:time(i*4+7)});
    }
    const data = {...input({busy}), period:{start:time(0), end:time(40)}, duration:5};
    const available = plan(data).windows;
    for (let i = 0; i <= 35; i++) {
      const expected = busy.every(b => time(i+5) <= b.start || time(i) >= b.end);
      assert.equal(available.some(w => w.start <= time(i) && time(i) <= w.lastStart),
        expected, `маска ${mask}, старт ${time(i)}`);
    }
  }
});

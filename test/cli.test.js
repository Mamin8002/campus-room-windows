import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtemp, readFile, rm, writeFile, readdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

async function temp(t) {
  const dir = await mkdtemp(join(tmpdir(), 'room-test-'));
  t.after(() => rm(dir, {recursive:true, force:true}));
  return dir;
}
const run = (input, output) => spawnSync(process.execPath, ['src/cli.js', input, output], {encoding:'utf8'});

test('CLI пишет согласованные JSON и Markdown для учебного дня', async t => {
  const dir = await temp(t);
  const result = run('data/day.json', dir);
  assert.equal(result.status, 0, result.stderr);
  const {windows} = JSON.parse(await readFile(join(dir,'windows.json'), 'utf8'));
  const md = await readFile(join(dir, 'report.md'), 'utf8');
  assert.deepEqual(windows.map(w => [w.room, w.start, w.lastStart]), [
    ['Б-104','09:00','09:00'], ['А-201','11:00','11:55'], ['Г-112','11:40','12:45'],
    ['Б-104','14:00','14:45'], ['А-201','15:00','15:45']
  ]);
  assert.equal(md.split('\n').filter(line => /^\| [А-Я]-/.test(line)).length, windows.length);
  for (const w of windows) assert.ok(md.includes(`| ${w.room} | ${w.capacity} | ${w.start} | ${w.end} | ${w.lastStart} | ${w.minutes} |`));
});

test('Некорректный вход даёт ненулевой статус и диагностику до записи отчёта', async t => {
  const dir = await temp(t);
  const input = join(dir, 'invalid.json');
  await writeFile(input, '{}');
  const result = run(input, dir);
  assert.equal(result.status, 1);
  assert.match(result.stderr, /period.start/);
  assert.deepEqual(await readdir(dir), ['invalid.json']);
});

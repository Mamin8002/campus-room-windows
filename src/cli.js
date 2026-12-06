import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { plan, markdown } from './planner.js';

try {
  const args = process.argv.slice(2);
  if (args.length !== 2) throw new Error('Запуск: node src/cli.js расписание.json каталог-отчёта');
  const [input, output] = args;
  const report = plan(JSON.parse((await readFile(input, 'utf8')).replace(/^\uFEFF/, '')));
  await mkdir(output, {recursive: true});
  await writeFile(join(output, 'windows.json'), JSON.stringify(report, null, 2) + '\n');
  await writeFile(join(output, 'report.md'), markdown(report));
  console.log(`Найдено окон: ${report.windows.length}. Отчёты записаны в ${output}`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}

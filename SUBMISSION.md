# Проверка проекта «Свободные аудитории»

[Описание и локальный запуск](README.md) · [Декларация использования ИИ](AI_MODELS.md) · [Исходное задание](https://gitverse.ru/urfu_itis_tasks/project_2026).

## Quality CI

[Конфигурация](.github/workflows/quality.yml) · [Запуски основной ветки, свежий сверху](https://github.com/Mamin8002/campus-room-windows/actions/workflows/quality.yml?query=branch%3Amain) · [Успешная проверка версии программы 5ad3fb8](https://github.com/Mamin8002/campus-room-windows/actions/runs/47642523280).

Откройте обе задачи и раскройте шаг `node --test`. Первая проверка сравнивает допустимые старты с независимым перебором для 256 расписаний, а также проверяет вместимость, пересечения и границы. Вторая запускает CLI на примере и на повреждённом входе. У каждого теста в журнале есть имя и результат. В первом запуске прошли обе группы, замечаний к коду тесты не выявили. После добавления этой страницы тот же workflow автоматически проверяет финальный коммит.

## Project CI

[Конфигурация](.github/workflows/project.yml) · [Все запуски](https://github.com/Mamin8002/campus-room-windows/actions/workflows/project.yml) · [Успешная генерация для 5ad3fb8](https://github.com/Mamin8002/campus-room-windows/actions/runs/47642523184) · [Выпуск именно этого запуска](https://github.com/Mamin8002/campus-room-windows/releases/tag/report-47642523184-1) · [JSON именно этого запуска](https://github.com/Mamin8002/campus-room-windows/releases/download/report-47642523184-1/windows.json).

Для проверки финальной версии откройте [последний выпуск](https://github.com/Mamin8002/campus-room-windows/releases/latest). В описании видны таблица, SHA исходного коммита и ссылка на журнал генерации. В Assets находятся `report.md` и `windows.json`.

Проверка результата вручную: в [исходном расписании](data/day.json) А-201 занята до 11:00, а следующее занятие начинается в 13:10. Для встречи на 75 минут самое позднее начало — 11:55. Соответствующая строка есть в таблице и в JSON. В-310 в отчёт не попадает: её 12 мест меньше требуемых 18.

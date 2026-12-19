#!/usr/bin/env python3
"""Habit CLI — минималистичный трекер привычек в терминале."""

import json
import sys
from datetime import date, timedelta
from pathlib import Path

DATA = Path.home() / ".habits.json"


def load():
    if not DATA.exists():
        return {}
    try:
        data = json.loads(DATA.read_text(encoding="utf-8"))
    except (json.JSONDecodeError, OSError):
        print("⚠️ Файл ~/.habits.json повреждён — начинаю с чистого листа.")
        return {}
    if not isinstance(data, dict):
        print("⚠️ Файл ~/.habits.json имеет неверный формат — начинаю с чистого листа.")
        return {}
    return data


def save(data):
    DATA.write_text(
        json.dumps(data, indent=2, ensure_ascii=False),
        encoding="utf-8"
    )


def today():
    return date.today().isoformat()


def streak(days):
    days = set(days)
    n, d = 0, date.today()
    while d.isoformat() in days:
        n += 1
        d -= timedelta(days=1)
    return n


def cmd_add(name):
    data = load()
    if name in data:
        print(f"Привычка '{name}' уже есть.")
        return
    data[name] = []
    save(data)
    print(f"✅ Добавлено: {name}")


def cmd_done(name):
    data = load()
    if name not in data:
        print(f"Нет привычки '{name}'. Сначала: add {name}")
        return
    if today() in data[name]:
        print("Уже отмечено сегодня.")
        return
    data[name].append(today())
    save(data)
    print(f"🔥 '{name}' — отмечено! Серия: {streak(data[name])} дн.")


def cmd_list():
    data = load()
    if not data:
        print("Пока пусто. Добавь: add <название>")
        return
    for name, days in data.items():
        mark = "✅" if today() in days else "⬜"
        print(f"{mark} {name:<20} серия: {streak(days):>3} дн.  всего: {len(days)}")


def main():
    if len(sys.argv) < 2:
        print("Команды: add <имя> | done <имя> | list")
        return

    cmd, *args = sys.argv[1:]

    if cmd == "add":
        if not args:
            print("Укажи название: add <имя>")
            return
        cmd_add(" ".join(args))
    elif cmd == "done":
        if not args:
            print("Укажи название: done <имя>")
            return
        cmd_done(" ".join(args))
    elif cmd == "list":
        cmd_list()
    else:
        print("Неизвестная команда. Используй: add | done | list")


if __name__ == "__main__":
    main()
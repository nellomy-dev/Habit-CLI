
(() => {
"use strict";

const VERSION = "1.0.0";
const STORAGE = "habit_cli_data_v1";
const LANG_KEY = "habit_cli_language";

const history = document.getElementById("history");
const input = document.getElementById("command");
const fileInput = document.getElementById("fileInput");

let language = localStorage.getItem(LANG_KEY);
let habits = loadData();
let pending = null;
let waitingForLanguage = !language;

const schedules = [
 ["Once a day","Раз в день",1],
 ["Twice a day","Два раза в день",2],
 ["3 times a day","3 раза в день",3],
 ["4 times a day","4 раза в день",4],
 ["5 times a day","5 раз в день",5],
 ["Every 2 days","Каждые 2 дня",1],
 ["Every 3 days","Каждые 3 дня",1],
 ["Every 5 days","Каждые 5 дней",1],
 ["Every 7 days","Каждые 7 дней",1],
 ["Every weekday","Каждый будний день",1],
 ["Every weekend","Каждые выходные",1],
 ["Once a week","Раз в неделю",1],
 ["Twice a week","Два раза в неделю",2],
 ["3 times a week","3 раза в неделю",3],
 ["Once a month","Раз в месяц",1],
 ["Twice a month","Два раза в месяц",2],
 ["3 times a month","3 раза в месяц",3],
 ["Every 2 months","Раз в 2 месяца",1]
];

function loadData() {
    try {
        const d = JSON.parse(localStorage.getItem(STORAGE) || "[]");
        return Array.isArray(d) ? d : [];
    } catch {
        return [];
    }
}

function save() {
    localStorage.setItem(STORAGE, JSON.stringify(habits));
}

function localDate(date = new Date()) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
}

function clean(s) {
    return String(s).trim().replace(/\s+/g, " ");
}

function findHabit(name) {
    return habits.find(h => h.name.toLowerCase() === clean(name).toLowerCase());
}

function t(en, ru) {
    return language === "RU" ? ru : en;
}

function out(text = "", cls = "") {
    const div = document.createElement("div");
    div.className = "line " + cls;
    div.textContent = text;
    history.appendChild(div);
    history.scrollTop = history.scrollHeight;
}

function promptLine(text) {
    out("> " + text, "muted");
}

function usage() {
    out(t(
`Commands:
add <name>       Add a habit
done <name>      Mark completion
list             Show habits
delete <name>    Delete a habit
reset <name>     Reset history
stats            Show streaks
rename <old> | <new>
clear            Clear screen
version          Show version
help             Show help
about            About Habit CLI
export           Export TXT and JSON
import           Import JSON backup
search <name>    Search habits
schedule <name>  Choose a schedule
language         Change language
Commands are always in English.`,
`Команды:
add <название>       Добавить привычку
done <название>      Отметить выполнение
list                 Показать привычки
delete <название>    Удалить привычку
reset <название>     Сбросить историю
stats                Показать серии
rename <старое> | <новое>
clear                Очистить экран
version              Версия
help                 Справка
about                О программе
export               Экспорт TXT и JSON
import               Импорт JSON
search <название>    Поиск
schedule <название>  Выбрать расписание
language             Изменить язык
Команды всегда вводятся на английском.`));
}

function showLanguageOptions() {
    pending = { action: "language" };
    out(t("Choose a language:", "Выбери язык:"));
    out("1. English");
    out("2. Русский");
    out(t("Enter language number:", "Введи номер языка:"));
}

function chooseLanguage(answer) {
    const n = Number(answer);

    if (n !== 1 && n !== 2) {
        out(t("Invalid number. Choose 1 or 2.", "Неверный номер. Выбери 1 или 2."), "yellow");
        return;
    }

    language = n === 1 ? "EN" : "RU";
    localStorage.setItem(LANG_KEY, language);
    waitingForLanguage = false;
    pending = null;

    out(t("Language changed to English.", "Язык изменён на русский."), "green");
    usage();
}

function showSchedules(name) {
    const h = findHabit(name);

    if (!h) {
        out(t("Habit not found.", "Привычка не найдена."), "red");
        return;
    }

    pending = { action: "schedule", habit: h.name };
    out(t("Choose a schedule:", "Выбери расписание:"));

    schedules.forEach((s, i) => {
        out(`${i + 1}. ${s[0]}${language === "RU" ? " — " + s[1] : ""}`);
    });

    out(t("Enter schedule number:", "Введи номер расписания:"));
}

function chooseSchedule(answer) {
    const n = Number(answer);

    if (!Number.isInteger(n) || n < 1 || n > schedules.length) {
        out(t("Invalid number. Choose a number from the list.", "Неверный номер. Выбери номер из списка."), "yellow");
        return;
    }

    const h = findHabit(pending.habit);

    if (!h) {
        out(t("Habit not found.", "Привычка не найдена."), "red");
        pending = null;
        return;
    }

    const s = schedules[n - 1];
    h.schedule = s[0];
    h.perDay = s[2];
    save();

    out(t("Schedule saved: ", "Расписание сохранено: ") + s[0] + (language === "RU" ? " — " + s[1] : ""), "green");
    pending = null;
}

function addHabit(name) {
    name = clean(name);

    if (!name) {
        out("Usage: add <name>", "yellow");
        return;
    }

    if (findHabit(name)) {
        out(t("Habit already exists.", "Такая привычка уже существует."), "yellow");
        return;
    }

    habits.push({
        name,
        created: localDate(),
        schedule: "Once a day",
        perDay: 1,
        completions: {}
    });

    save();
    out(t("Added: ", "Добавлено: ") + name, "green");
}

function required(h) {
    return h.perDay || 1;
}

function markDone(name) {
    const h = findHabit(name);

    if (!h) {
        out(t("Habit not found.", "Привычка не найдена."), "red");
        return;
    }

    const key = localDate();
    const count = h.completions[key] || 0;

    if (count >= required(h)) {
        out(t("Already completed all tasks today.", "На сегодня все выполнения уже отмечены."), "yellow");
        return;
    }

    h.completions[key] = count + 1;
    save();

    out(t("Done! ", "Готово! ") + h.name + " (" + h.completions[key] + "/" + required(h) + ")", "green");
}

function list() {
    if (!habits.length) {
        out(t("No habits yet. Use add <name>.", "Привычек пока нет. Используй add <название>."), "muted");
        return;
    }

    habits.forEach(h => {
        const s = schedules.find(x => x[0] === h.schedule);
        out("• " + h.name + " [" + (h.completions[localDate()] || 0) + "/" + required(h) + "] — " + (s ? (language === "RU" ? s[0] + " — " + s[1] : s[0]) : h.schedule));
    });
}

function askConfirm(action, name) {
    pending = { action, name };
    out(t("Confirm with yes or no:", "Подтверди командой yes или no:") + " " + action + " " + name, "yellow");
}

function handleConfirm(answer) {
    if (answer === "no" || answer === "n") {
        out(t("Cancelled.", "Отменено."));
        pending = null;
        return;
    }

    if (answer !== "yes" && answer !== "y") {
        out(t("Type yes or no.", "Введи yes или no."), "yellow");
        return;
    }

    const { action, name } = pending;
    const h = findHabit(name);

    if (!h) {
        out(t("Habit not found.", "Привычка не найдена."), "red");
        pending = null;
        return;
    }

    if (action === "delete") {
        habits = habits.filter(x => x !== h);
        out(t("Deleted: ", "Удалено: ") + name);
    } else {
        h.completions = {};
        out(t("History reset: ", "История сброшена: ") + name);
    }

    save();
    pending = null;
}

function streak(h) {
    let n = 0;
    let d = new Date();
    d.setHours(12, 0, 0, 0);

    const todayKey = localDate(d);

    if ((h.completions[todayKey] || 0) < required(h)) {
        d.setDate(d.getDate() - 1);
    }

    for (let i = 0; i < 2000; i++) {
        const key = localDate(d);

        if ((h.completions[key] || 0) >= required(h)) n++;
        else break;

        d.setDate(d.getDate() - 1);
    }

    return n;
}

function exportData() {
    const json = JSON.stringify({ app: "Habit CLI", version: VERSION, habits }, null, 2);

    download("habit-cli-backup.json", json, "application/json");

    const lines = [
        "Habit CLI backup",
        "Version: " + VERSION,
        "",
        ...habits.map(h => h.name + " | " + h.schedule + " | streak: " + streak(h))
    ];

    download("habit-cli-habits.txt", lines.join("\n"), "text/plain");

    out(t("Exported JSON and TXT files.", "Экспортированы файлы JSON и TXT."), "green");
}

function download(name, data, type) {
    const blob = new Blob([data], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = name;
    a.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function importData() {
    fileInput.value = "";
    fileInput.click();
}

fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
        try {
            const data = JSON.parse(reader.result);
            const incoming = Array.isArray(data) ? data : data.habits;

            if (!Array.isArray(incoming) || !incoming.every(h => h && typeof h.name === "string" && h.completions && typeof h.completions === "object")) {
                throw new Error("Invalid backup");
            }

            pending = { action: "import", data: incoming };
            out(t("This replaces current habits. Type yes or no.", "Это заменит текущие привычки. Введи yes или no."), "yellow");
        } catch {
            out(t("Invalid JSON backup.", "Неверный JSON-файл."), "red");
        }
    };

    reader.readAsText(file);
});

function doImport(answer) {
    if (answer === "yes" || answer === "y") {
        habits = pending.data;
        save();
        out(t("Import successful.", "Импорт завершён."), "green");
    } else {
        out(t("Import cancelled.", "Импорт отменён."));
    }

    pending = null;
}

function run(raw) {
    const line = clean(raw);
    if (!line) return;

    promptLine(line);
    const lower = line.toLowerCase();

    if (waitingForLanguage) {
        if (lower === "en" || lower === "ru") {
            language = lower.toUpperCase();
            localStorage.setItem(LANG_KEY, language);
            waitingForLanguage = false;

            out(language === "RU" ? "Язык выбран: Русский" : "Language selected: English");
            usage();
            return;
        }

        out("Please type EN or RU / Введи EN или RU", "yellow");
        return;
    }

    if (pending) {
        if (pending.action === "language") {
            chooseLanguage(lower);
            return;
        }

        if (pending.action === "schedule") {
            chooseSchedule(lower);
            return;
        }

        if (pending.action === "import") {
            doImport(lower);
            return;
        }

        handleConfirm(lower);
        return;
    }

    if (lower === "help") {
        usage();
        return;
    }

    if (lower === "language") {
        showLanguageOptions();
        return;
    }

    if (lower === "version") {
        out("Habit CLI v" + VERSION + " — Android Edition");
        return;
    }

    if (lower === "about") {
        out("Habit CLI v" + VERSION + " — Android Edition");
        out("Local habit tracker. License: MIT.");
        out("Author: Not specified.");
        return;
    }

    if (lower === "clear") {
        history.innerHTML = "";
        return;
    }

    if (lower === "list") {
        list();
        return;
    }

    if (lower === "stats") {
        if (!habits.length) {
            out(t("No habits yet.", "Привычек пока нет."));
            return;
        }

        habits.forEach(h => out(h.name + " — " + streak(h) + " " + t("day streak", "дн. серия")));
        return;
    }

    if (lower === "export") {
        exportData();
        return;
    }

    if (lower === "import") {
        importData();
        return;
    }

    if (lower.startsWith("add ")) {
        addHabit(line.slice(4));
        return;
    }

    if (lower.startsWith("done ")) {
        markDone(line.slice(5));
        return;
    }

    if (lower.startsWith("delete ")) {
        const n = line.slice(7);

        if (findHabit(n)) askConfirm("delete", n);
        else out(t("Habit not found.", "Привычка не найдена."), "red");

        return;
    }

    if (lower.startsWith("reset ")) {
        const n = line.slice(6);

        if (findHabit(n)) askConfirm("reset", n);
        else out(t("Habit not found.", "Привычка не найдена."), "red");

        return;
    }

    if (lower.startsWith("search ")) {
        const q = line.slice(7).toLowerCase();
        const found = habits.filter(h => h.name.toLowerCase().includes(q));

        if (!found.length) out(t("No matches.", "Совпадений нет."));
        else found.forEach(h => out("• " + h.name));

        return;
    }

    if (lower.startsWith("rename ")) {
        const parts = line.slice(7).split("|");

        if (parts.length !== 2) {
            out("Usage: rename old name | new name", "yellow");
            return;
        }

        const old = clean(parts[0]);
        const neu = clean(parts[1]);
        const h = findHabit(old);

        if (!h) out(t("Habit not found.", "Привычка не найдена."), "red");
        else if (!neu || findHabit(neu)) out(t("New name is empty or already exists.", "Новое название пустое или уже занято."), "yellow");
        else {
            h.name = neu;
            save();
            out(t("Renamed successfully.", "Успешно переименовано."), "green");
        }

        return;
    }

    if (lower.startsWith("schedule ")) {
        showSchedules(line.slice(9));
        return;
    }

    out(t("Unknown command. Type help.", "Неизвестная команда. Введи help."), "red");
}

input.addEventListener("keydown", e => {
    if (e.key === "Enter") {
        const value = input.value;
        input.value = "";
        run(value);
    }
});

out("Habit CLI v" + VERSION + " — Android Edition");
out("Local storage enabled.");

if (!language) {
    out("Please choose language:");
    out("Type EN or RU");
} else {
    waitingForLanguage = false;
    out(language === "RU" ? "Язык: Русский" : "Language: English");
    usage();
}

input.focus();
document.addEventListener("click", () => input.focus());

})();

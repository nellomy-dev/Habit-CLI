(() => {
"use strict";

const VERSION = "1.1.0";
const STORAGE = "habit_cli_data_v1";
const LANG_KEY = "habit_cli_language";

const history = document.getElementById("history");
const suggest = document.getElementById("suggest");
const input = document.getElementById("command");
const fileInput = document.getElementById("fileInput");

/* ---------- Languages ---------- */

const LANGS = [
 ["EN", "English"],
 ["RU", "Русский"],
 ["UK", "Українська"],
 ["KK", "Қазақша"],
 ["ZH", "中文"],
 ["JA", "日本語"]
];

const S = {
 commandsHeader: {EN:"Commands:",RU:"Команды:",UK:"Команди:",KK:"Командалар:",ZH:"命令：",JA:"コマンド："},
 cmdsEnglish: {EN:"Commands are always in English.",RU:"Команды всегда вводятся на английском.",UK:"Команди завжди вводяться англійською.",KK:"Командалар әрқашан ағылшын тілінде енгізіледі.",ZH:"命令始终使用英文输入。",JA:"コマンドは常に英語で入力します。"},
 helpHint: {EN:"Type help for help.",RU:"Введи help для справки.",UK:"Введи help для довідки.",KK:"Анықтама үшін help енгізіңіз.",ZH:"输入 help 查看帮助。",JA:"help と入力するとヘルプが表示されます。"},
 langLine: {EN:"Language: {0}",RU:"Язык: {0}",UK:"Мова: {0}",KK:"Тіл: {0}",ZH:"语言：{0}",JA:"言語：{0}"},
 chooseLang: {EN:"Choose a language:",RU:"Выбери язык:",UK:"Обери мову:",KK:"Тілді таңдаңыз:",ZH:"请选择语言：",JA:"言語を選んでください："},
 enterLangNum: {EN:"Enter language number:",RU:"Введи номер языка:",UK:"Введи номер мови:",KK:"Тіл нөмірін енгізіңіз:",ZH:"请输入语言编号：",JA:"言語番号を入力してください："},
 badLangNum: {EN:"Invalid number. Choose 1-6.",RU:"Неверный номер. Выбери от 1 до 6.",UK:"Неправильний номер. Обери від 1 до 6.",KK:"Қате нөмір. 1-ден 6-ға дейін таңдаңыз.",ZH:"编号无效，请选择 1-6。",JA:"番号が正しくありません。1〜6 を選んでください。"},
 langChanged: {EN:"Language changed to English.",RU:"Язык изменён на русский.",UK:"Мову змінено на українську.",KK:"Тіл қазақ тіліне өзгертілді.",ZH:"语言已切换为中文。",JA:"言語を日本語に変更しました。"},
 aboutLine: {EN:"Local habit tracker. License: MIT.",RU:"Локальный трекер привычек. Лицензия: MIT.",UK:"Локальний трекер звичок. Ліцензія: MIT.",KK:"Жергілікті әдет трекері. Лицензия: MIT.",ZH:"本地习惯追踪器。许可证：MIT。",JA:"ローカル習慣トラッカー。ライセンス：MIT。"},
 authorLine: {EN:"Author: Not specified.",RU:"Автор: не указан.",UK:"Автор: не вказано.",KK:"Авторы: көрсетілмеген.",ZH:"作者：未指定。",JA:"作者：未指定。"},
 noHabits: {EN:"No habits yet. Use add <name>.",RU:"Привычек пока нет. Используй add <название>.",UK:"Звичок поки немає. Використай add <назва>.",KK:"Әдеттер әлі жоқ. add <атауы> қолданыңыз.",ZH:"还没有习惯。请使用 add <名称>。",JA:"習慣はまだありません。add <名前> を使ってください。"},
 noHabitsShort: {EN:"No habits yet.",RU:"Привычек пока нет.",UK:"Звичок поки немає.",KK:"Әдеттер әлі жоқ.",ZH:"还没有习惯。",JA:"習慣はまだありません。"},
 notFound: {EN:"Habit not found.",RU:"Привычка не найдена.",UK:"Звичку не знайдено.",KK:"Әдет табылмады.",ZH:"未找到该习惯。",JA:"習慣が見つかりません。"},
 exists: {EN:"Habit already exists.",RU:"Такая привычка уже существует.",UK:"Така звичка вже існує.",KK:"Мұндай әдет бұрыннан бар.",ZH:"该习惯已存在。",JA:"その習慣はすでにあります。"},
 added: {EN:"Added: {0}",RU:"Добавлено: {0}",UK:"Додано: {0}",KK:"Қосылды: {0}",ZH:"已添加：{0}",JA:"追加しました：{0}"},
 addUsage: {EN:"Usage: add <name>",RU:"Использование: add <название>",UK:"Використання: add <назва>",KK:"Қолданылуы: add <атауы>",ZH:"用法：add <名称>",JA:"使い方：add <名前>"},
 noSlash: {EN:"The name cannot contain /",RU:"Название не может содержать /",UK:"Назва не може містити /",KK:"Атауында / болмауы керек",ZH:"名称不能包含 /",JA:"名前に / は使えません"},
 doneOk: {EN:"Done! {0} ({1}/{2})",RU:"Готово! {0} ({1}/{2})",UK:"Готово! {0} ({1}/{2})",KK:"Дайын! {0} ({1}/{2})",ZH:"完成！{0} ({1}/{2})",JA:"完了！{0} ({1}/{2})"},
 allDoneToday: {EN:"Already completed all tasks today.",RU:"На сегодня все выполнения уже отмечены.",UK:"На сьогодні всі виконання вже позначено.",KK:"Бүгінге барлық орындаулар белгіленген.",ZH:"今天已全部完成。",JA:"今日の分はすべて完了しています。"},
 periodDone: {EN:"Already completed for this period.",RU:"За текущий период всё уже выполнено.",UK:"За поточний період усе вже виконано.",KK:"Ағымдағы кезеңге бәрі орындалды.",ZH:"本周期已完成。",JA:"この期間分はすでに完了しています。"},
 markedToday: {EN:"Already marked today. Come back tomorrow.",RU:"Сегодня уже отмечено. Возвращайся завтра.",UK:"Сьогодні вже позначено. Повертайся завтра.",KK:"Бүгін белгіленді. Ертең қайта келіңіз.",ZH:"今天已标记，明天再来吧。",JA:"今日はすでに記録済みです。また明日。"},
 notWeekday: {EN:"Today is not a weekday.",RU:"Сегодня не будний день.",UK:"Сьогодні не будній день.",KK:"Бүгін жұмыс күні емес.",ZH:"今天不是工作日。",JA:"今日は平日ではありません。"},
 notWeekend: {EN:"Today is not a weekend.",RU:"Сегодня не выходной.",UK:"Сьогодні не вихідний.",KK:"Бүгін демалыс күні емес.",ZH:"今天不是周末。",JA:"今日は週末ではありません。"},
 confirm: {EN:"Confirm with yes or no: {0} {1}",RU:"Подтверди командой yes или no: {0} {1}",UK:"Підтверди командою yes або no: {0} {1}",KK:"yes немесе no деп растаңыз: {0} {1}",ZH:"请输入 yes 或 no 确认：{0} {1}",JA:"yes か no で確認してください：{0} {1}"},
 cancelled: {EN:"Cancelled.",RU:"Отменено.",UK:"Скасовано.",KK:"Бас тартылды.",ZH:"已取消。",JA:"キャンセルしました。"},
 typeYesNo: {EN:"Type yes or no.",RU:"Введи yes или no.",UK:"Введи yes або no.",KK:"yes немесе no енгізіңіз.",ZH:"请输入 yes 或 no。",JA:"yes か no を入力してください。"},
 deleted: {EN:"Deleted: {0}",RU:"Удалено: {0}",UK:"Видалено: {0}",KK:"Жойылды: {0}",ZH:"已删除：{0}",JA:"削除しました：{0}"},
 historyReset: {EN:"History reset: {0}",RU:"История сброшена: {0}",UK:"Історію скинуто: {0}",KK:"Тарих тазартылды: {0}",ZH:"记录已重置：{0}",JA:"履歴をリセットしました：{0}"},
 exported: {EN:"Exported JSON and TXT files.",RU:"Экспортированы файлы JSON и TXT.",UK:"Експортовано файли JSON і TXT.",KK:"JSON және TXT файлдары экспортталды.",ZH:"已导出 JSON 和 TXT 文件。",JA:"JSON と TXT ファイルを出力しました。"},
 importReplace: {EN:"This replaces current habits. Type yes or no.",RU:"Это заменит текущие привычки. Введи yes или no.",UK:"Це замінить поточні звички. Введи yes або no.",KK:"Бұл қазіргі әдеттерді ауыстырады. yes немесе no енгізіңіз.",ZH:"这将替换当前的习惯。请输入 yes 或 no。",JA:"現在の習慣が置き換えられます。yes か no を入力してください。"},
 invalidJson: {EN:"Invalid JSON backup.",RU:"Неверный JSON-файл.",UK:"Недійсний файл JSON.",KK:"JSON файлы жарамсыз.",ZH:"JSON 备份无效。",JA:"JSON バックアップが無効です。"},
 importOk: {EN:"Import successful.",RU:"Импорт завершён.",UK:"Імпорт завершено.",KK:"Импорт аяқталды.",ZH:"导入成功。",JA:"読み込みが完了しました。"},
 importCancel: {EN:"Import cancelled.",RU:"Импорт отменён.",UK:"Імпорт скасовано.",KK:"Импорт тоқтатылды.",ZH:"已取消导入。",JA:"読み込みをキャンセルしました。"},
 noMatches: {EN:"No matches.",RU:"Совпадений нет.",UK:"Збігів немає.",KK:"Сәйкестік жоқ.",ZH:"没有匹配项。",JA:"一致するものはありません。"},
 renameUsage: {EN:"Usage: rename old name / new name",RU:"Использование: rename старое / новое",UK:"Використання: rename стара / нова",KK:"Қолданылуы: rename ескі / жаңа",ZH:"用法：rename 旧名 / 新名",JA:"使い方：rename 旧名 / 新名"},
 renameBad: {EN:"New name is empty or already exists.",RU:"Новое название пустое или уже занято.",UK:"Нова назва порожня або вже зайнята.",KK:"Жаңа атау бос немесе бұрыннан бар.",ZH:"新名称为空或已存在。",JA:"新しい名前が空か、すでに使われています。"},
 renamed: {EN:"Renamed successfully.",RU:"Успешно переименовано.",UK:"Успішно перейменовано.",KK:"Атауы сәтті өзгертілді.",ZH:"重命名成功。",JA:"名前を変更しました。"},
 chooseSchedule: {EN:"Choose a schedule:",RU:"Выбери расписание:",UK:"Обери розклад:",KK:"Кестені таңдаңыз:",ZH:"请选择计划：",JA:"スケジュールを選んでください："},
 enterScheduleNum: {EN:"Enter schedule number:",RU:"Введи номер расписания:",UK:"Введи номер розкладу:",KK:"Кесте нөмірін енгізіңіз:",ZH:"请输入计划编号：",JA:"スケジュール番号を入力してください："},
 badScheduleNum: {EN:"Invalid number. Choose a number from the list.",RU:"Неверный номер. Выбери номер из списка.",UK:"Неправильний номер. Обери номер зі списку.",KK:"Қате нөмір. Тізімнен нөмір таңдаңыз.",ZH:"编号无效，请从列表中选择。",JA:"番号が正しくありません。リストから選んでください。"},
 scheduleSaved: {EN:"Schedule saved: {0}",RU:"Расписание сохранено: {0}",UK:"Розклад збережено: {0}",KK:"Кесте сақталды: {0}",ZH:"计划已保存：{0}",JA:"スケジュールを保存しました：{0}"},
 scheduleWarn: {EN:"The streak will be recalculated for the new schedule and may change. Continue? yes/no",RU:"Серия будет пересчитана по новому расписанию и может измениться. Продолжить? yes/no",UK:"Серію буде перераховано за новим розкладом, і вона може змінитися. Продовжити? yes/no",KK:"Қатар жаңа кесте бойынша қайта есептеледі және өзгеруі мүмкін. Жалғастыру керек пе? yes/no",ZH:"连续记录将按新计划重新计算，可能会变化。继续吗？yes/no",JA:"連続記録は新しいスケジュールで再計算され、変わる場合があります。続けますか？ yes/no"},
 streakFmt: {EN:"{0} {1} streak",RU:"{0} {1} серия",UK:"{0} {1} серія",KK:"Қатарынан {0} {1}",ZH:"连续{0}{1}",JA:"{0}{1}連続"},
 unknownCmd: {EN:"Unknown command. Type help.",RU:"Неизвестная команда. Введи help.",UK:"Невідома команда. Введи help.",KK:"Белгісіз команда. help енгізіңіз.",ZH:"未知命令。请输入 help。",JA:"不明なコマンドです。help と入力してください。"},

 cmd_add: {EN:"Add a habit",RU:"Добавить привычку",UK:"Додати звичку",KK:"Әдетті қосу",ZH:"添加习惯",JA:"習慣を追加"},
 cmd_done: {EN:"Mark completion",RU:"Отметить выполнение",UK:"Позначити виконання",KK:"Орындалғанын белгілеу",ZH:"标记完成",JA:"完了を記録"},
 cmd_list: {EN:"Show habits",RU:"Показать привычки",UK:"Показати звички",KK:"Әдеттерді көрсету",ZH:"显示习惯",JA:"習慣を表示"},
 cmd_delete: {EN:"Delete a habit",RU:"Удалить привычку",UK:"Видалити звичку",KK:"Әдетті жою",ZH:"删除习惯",JA:"習慣を削除"},
 cmd_reset: {EN:"Reset history",RU:"Сбросить историю",UK:"Скинути історію",KK:"Тарихты тазарту",ZH:"重置记录",JA:"履歴をリセット"},
 cmd_stats: {EN:"Show streaks",RU:"Показать серии",UK:"Показати серії",KK:"Қатарларды көрсету",ZH:"显示连续记录",JA:"連続記録を表示"},
 cmd_rename: {EN:"Rename: old / new",RU:"Переименовать: старое / новое",UK:"Перейменувати: стара / нова",KK:"Атын өзгерту: ескі / жаңа",ZH:"重命名：旧名 / 新名",JA:"名前変更：旧 / 新"},
 cmd_clear: {EN:"Clear screen",RU:"Очистить экран",UK:"Очистити екран",KK:"Экранды тазарту",ZH:"清屏",JA:"画面をクリア"},
 cmd_version: {EN:"Show version",RU:"Версия",UK:"Версія",KK:"Нұсқа",ZH:"显示版本",JA:"バージョン表示"},
 cmd_help: {EN:"Show help",RU:"Справка",UK:"Довідка",KK:"Анықтама",ZH:"显示帮助",JA:"ヘルプ表示"},
 cmd_about: {EN:"About Habit CLI",RU:"О программе",UK:"Про програму",KK:"Бағдарлама туралы",ZH:"关于",JA:"このアプリについて"},
 cmd_export: {EN:"Export TXT and JSON",RU:"Экспорт TXT и JSON",UK:"Експорт TXT і JSON",KK:"TXT және JSON экспорты",ZH:"导出 TXT 和 JSON",JA:"TXTとJSONを出力"},
 cmd_import: {EN:"Import JSON backup",RU:"Импорт JSON",UK:"Імпорт JSON",KK:"JSON импорты",ZH:"导入 JSON 备份",JA:"JSONバックアップを読み込み"},
 cmd_search: {EN:"Search habits",RU:"Поиск",UK:"Пошук",KK:"Іздеу",ZH:"搜索习惯",JA:"習慣を検索"},
 cmd_schedule: {EN:"Choose a schedule",RU:"Выбрать расписание",UK:"Обрати розклад",KK:"Кесте таңдау",ZH:"选择计划",JA:"スケジュールを選択"},
 cmd_language: {EN:"Change language",RU:"Изменить язык",UK:"Змінити мову",KK:"Тілді өзгерту",ZH:"切换语言",JA:"言語を変更"}
};

// Streak units: day, week, month, period (N-day / N-month cycles), weekend.
const UNITS = {
 EN: ["day", "week", "month", "period", "weekend"],
 RU: ["дн.", "нед.", "мес.", "пер.", "вых."],
 UK: ["дн.", "тиж.", "міс.", "пер.", "вих."],
 KK: ["күн", "апта", "ай", "кезең", "демалыс"],
 ZH: ["天", "周", "个月", "个周期", "个周末"],
 JA: ["日", "週間", "か月", "期間", "週末"]
};

const COMMANDS = ["add", "done", "list", "delete", "reset", "stats", "rename", "clear", "version", "help", "about", "export", "import", "search", "schedule", "language"];
const NAME_COMMANDS = ["done", "delete", "reset", "rename", "schedule", "search"];
const CONFIRM_ACTIONS = ["delete", "reset", "import", "scheduleConfirm"];

/* ---------- Schedules ---------- */

const schedules = [
 ["Once a day", {unit:"day",quota:1}],
 ["Twice a day", {unit:"day",quota:2}],
 ["3 times a day", {unit:"day",quota:3}],
 ["4 times a day", {unit:"day",quota:4}],
 ["5 times a day", {unit:"day",quota:5}],
 ["Every 2 days", {unit:"days",span:2,quota:1}],
 ["Every 3 days", {unit:"days",span:3,quota:1}],
 ["Every 5 days", {unit:"days",span:5,quota:1}],
 ["Every 7 days", {unit:"days",span:7,quota:1}],
 ["Every weekday", {unit:"day",quota:1,dow:[1,2,3,4,5]}],
 ["Every weekend", {unit:"weekend",quota:1,dow:[0,6]}],
 ["Once a week", {unit:"week",quota:1}],
 ["Twice a week", {unit:"week",quota:2}],
 ["3 times a week", {unit:"week",quota:3}],
 ["Once a month", {unit:"month",quota:1}],
 ["Twice a month", {unit:"month",quota:2}],
 ["3 times a month", {unit:"month",quota:3}],
 ["Every 2 months", {unit:"months",span:2,quota:1}]
];

// Local names, same order as `schedules`.
const SCHEDULE_NAMES = {
 RU: ["Раз в день","Два раза в день","3 раза в день","4 раза в день","5 раз в день","Каждые 2 дня","Каждые 3 дня","Каждые 5 дней","Каждые 7 дней","Каждый будний день","Каждые выходные","Раз в неделю","Два раза в неделю","3 раза в неделю","Раз в месяц","Два раза в месяц","3 раза в месяц","Раз в 2 месяца"],
 UK: ["Раз на день","Двічі на день","3 рази на день","4 рази на день","5 разів на день","Кожні 2 дні","Кожні 3 дні","Кожні 5 днів","Кожні 7 днів","Кожного буднього дня","Кожні вихідні","Раз на тиждень","Двічі на тиждень","3 рази на тиждень","Раз на місяць","Двічі на місяць","3 рази на місяць","Раз на 2 місяці"],
 KK: ["Күніне бір рет","Күніне екі рет","Күніне 3 рет","Күніне 4 рет","Күніне 5 рет","Әр 2 күн сайын","Әр 3 күн сайын","Әр 5 күн сайын","Әр 7 күн сайын","Әр жұмыс күні","Әр демалыс күндері","Аптасына бір рет","Аптасына екі рет","Аптасына 3 рет","Айына бір рет","Айына екі рет","Айына 3 рет","Әр 2 ай сайын"],
 ZH: ["每天一次","每天两次","每天3次","每天4次","每天5次","每2天","每3天","每5天","每7天","每个工作日","每个周末","每周一次","每周两次","每周3次","每月一次","每月两次","每月3次","每2个月"],
 JA: ["1日1回","1日2回","1日3回","1日4回","1日5回","2日ごと","3日ごと","5日ごと","7日ごと","平日","週末","週1回","週2回","週3回","月1回","月2回","月3回","2か月ごと"]
};

/* ---------- State ---------- */

let language = localStorage.getItem(LANG_KEY);
if (!LANGS.some(l => l[0] === language)) language = null;

let habits = loadData();
let pending = null;

/* ---------- Helpers ---------- */

function tr(key, ...args) {
    const e = S[key];
    const s = (e && (e[language] || e.EN)) || key;
    return s.replace(/\{(\d+)\}/g, (_, i) => (args[Number(i)] ?? ""));
}

function langName(code) {
    const l = LANGS.find(x => x[0] === code);
    return l ? l[1] : code;
}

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

// "/" is the separator in "rename old / new", so it is not allowed in names any more.
function migrateNames() {
    let changed = false;

    habits.forEach(h => {
        if (h && typeof h.name === "string" && h.name.includes("/")) {
            h.name = h.name.replace(/\//g, "\\");
            changed = true;
        }
    });

    return changed;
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
    const W = 12;
    const lines = [tr("commandsHeader")];

    COMMANDS.forEach(c => lines.push(c.padEnd(W, "-") + tr("cmd_" + c)));
    lines.push(tr("cmdsEnglish"));

    out(lines.join("\n"));
}

/* ---------- Language ---------- */

function showLanguageOptions(first) {
    pending = { action: "language" };

    out(first ? "Choose a language / Выбери язык:" : tr("chooseLang"));
    LANGS.forEach((l, i) => out((i + 1) + ". " + l[1]));
    out(first ? "1-" + LANGS.length : tr("enterLangNum"));
}

function chooseLanguage(answer) {
    let idx = LANGS.findIndex(l => l[0].toLowerCase() === answer);

    if (idx < 0) {
        const n = Number(answer);
        if (Number.isInteger(n) && n >= 1 && n <= LANGS.length) idx = n - 1;
    }

    if (idx < 0) {
        out(tr("badLangNum"), "yellow");
        return;
    }

    language = LANGS[idx][0];
    localStorage.setItem(LANG_KEY, language);
    pending = null;

    out(tr("langChanged"), "green");
    usage();
}

/* ---------- Schedules ---------- */

function scheduleLabel(i) {
    const loc = SCHEDULE_NAMES[language];
    return loc ? schedules[i][0] + " — " + loc[i] : schedules[i][0];
}

function showSchedules(name) {
    const h = findHabit(name);

    if (!h) {
        out(tr("notFound"), "red");
        return;
    }

    pending = { action: "schedule", habit: h.name };
    out(tr("chooseSchedule"));

    schedules.forEach((s, i) => out(`${i + 1}. ${scheduleLabel(i)}`));

    out(tr("enterScheduleNum"));
}

function hasHistory(h) {
    return Object.values(h.completions || {}).some(n => Number(n) > 0);
}

function applySchedule(h, idx) {
    h.schedule = schedules[idx][0];
    h.perDay = schedules[idx][1].quota;
    h.anchor = localDate();
    save();

    out(tr("scheduleSaved", scheduleLabel(idx)), "green");
}

function chooseSchedule(answer) {
    const n = Number(answer);

    if (!Number.isInteger(n) || n < 1 || n > schedules.length) {
        out(tr("badScheduleNum"), "yellow");
        return;
    }

    const h = findHabit(pending.habit);

    if (!h) {
        out(tr("notFound"), "red");
        pending = null;
        return;
    }

    const idx = n - 1;

    if (schedules[idx][0] === h.schedule) {
        out(tr("scheduleSaved", scheduleLabel(idx)), "green");
        pending = null;
        return;
    }

    if (hasHistory(h)) {
        pending = { action: "scheduleConfirm", habit: h.name, index: idx };
        out(tr("scheduleWarn"), "yellow");
        return;
    }

    applySchedule(h, idx);
    pending = null;
}

function handleScheduleConfirm(answer) {
    if (answer === "no" || answer === "n") {
        out(tr("cancelled"));
        pending = null;
        return;
    }

    if (answer !== "yes" && answer !== "y") {
        out(tr("typeYesNo"), "yellow");
        return;
    }

    const h = findHabit(pending.habit);

    if (!h) out(tr("notFound"), "red");
    else applySchedule(h, pending.index);

    pending = null;
}

/* ---------- Periods and streaks ---------- */

function dayNum(key) {
    const [y, m, d] = key.split("-").map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

function monthNum(key) {
    const [y, m] = key.split("-").map(Number);
    return y * 12 + (m - 1);
}

function ruleOf(h) {
    const s = schedules.find(x => x[0] === h.schedule);
    return s ? s[1] : { unit: "day", quota: h.perDay || 1 };
}

function anchorOf(h) {
    return h.anchor || h.created || localDate();
}

// Index of the period (day / week / month / N-day or N-month cycle) that contains the date.
function periodIndex(h, rule, key) {
    switch (rule.unit) {
        case "days":
            return Math.floor((dayNum(key) - dayNum(anchorOf(h))) / rule.span);
        case "week":
        case "weekend":
            // Weeks run Monday to Sunday (1970-01-05 is day number 4).
            return Math.floor((dayNum(key) - 4) / 7);
        case "month":
            return monthNum(key);
        case "months":
            return Math.floor((monthNum(key) - monthNum(anchorOf(h))) / rule.span);
        default:
            return dayNum(key);
    }
}

function periodCounts(h, rule) {
    const counts = {};

    for (const [key, n] of Object.entries(h.completions || {})) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) continue;
        const p = periodIndex(h, rule, key);
        counts[p] = (counts[p] || 0) + (Number(n) || 0);
    }

    return counts;
}

function progress(h) {
    const rule = ruleOf(h);
    const counts = periodCounts(h, rule);
    return { done: counts[periodIndex(h, rule, localDate())] || 0, quota: rule.quota };
}

function streak(h) {
    const rule = ruleOf(h);
    const counts = periodCounts(h, rule);
    const current = periodIndex(h, rule, localDate());
    let n = 0;

    for (let p = current, i = 0; i < 5000; p--, i++) {
        // Days that are not scheduled (weekends for "Every weekday") neither count nor break the streak.
        if (rule.unit === "day" && rule.dow && !rule.dow.includes((((p + 4) % 7) + 7) % 7)) continue;

        if ((counts[p] || 0) >= rule.quota) n++;
        else if (p !== current) break; // the current period may still be completed
    }

    return n;
}

function unitLabel(h) {
    const idx = { day: 0, week: 1, month: 2, days: 3, months: 3, weekend: 4 }[ruleOf(h).unit] ?? 0;
    return (UNITS[language] || UNITS.EN)[idx];
}

/* ---------- Habit commands ---------- */

function addHabit(name) {
    name = clean(name);

    if (!name) {
        out(tr("addUsage"), "yellow");
        return;
    }

    if (name.includes("/")) {
        out(tr("noSlash"), "yellow");
        return;
    }

    if (findHabit(name)) {
        out(tr("exists"), "yellow");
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
    out(tr("added", name), "green");
}

function markDone(name) {
    const h = findHabit(name);

    if (!h) {
        out(tr("notFound"), "red");
        return;
    }

    const rule = ruleOf(h);

    if (rule.dow && !rule.dow.includes(new Date().getDay())) {
        out(tr(rule.unit === "weekend" ? "notWeekend" : "notWeekday"), "yellow");
        return;
    }

    const key = localDate();
    const todayCount = h.completions[key] || 0;
    const p = progress(h);

    if (p.done >= rule.quota) {
        out(tr(rule.unit === "day" ? "allDoneToday" : "periodDone"), "yellow");
        return;
    }

    // Weekly / monthly / multi-day schedules count different days, so one mark per day.
    if (rule.unit !== "day" && todayCount >= 1) {
        out(tr("markedToday"), "yellow");
        return;
    }

    h.completions[key] = todayCount + 1;
    save();

    out(tr("doneOk", h.name, p.done + 1, rule.quota), "green");
}

function list() {
    if (!habits.length) {
        out(tr("noHabits"), "muted");
        return;
    }

    habits.forEach(h => {
        const idx = schedules.findIndex(x => x[0] === h.schedule);
        const p = progress(h);
        out("• " + h.name + " [" + p.done + "/" + p.quota + "] — " + (idx >= 0 ? scheduleLabel(idx) : h.schedule));
    });
}

function askConfirm(action, name) {
    pending = { action, name };
    out(tr("confirm", action, name), "yellow");
}

function handleConfirm(answer) {
    if (answer === "no" || answer === "n") {
        out(tr("cancelled"));
        pending = null;
        return;
    }

    if (answer !== "yes" && answer !== "y") {
        out(tr("typeYesNo"), "yellow");
        return;
    }

    const { action, name } = pending;
    const h = findHabit(name);

    if (!h) {
        out(tr("notFound"), "red");
        pending = null;
        return;
    }

    if (action === "delete") {
        habits = habits.filter(x => x !== h);
        out(tr("deleted", name));
    } else {
        h.completions = {};
        out(tr("historyReset", name));
    }

    save();
    pending = null;
}

/* ---------- Export / import ---------- */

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

    out(tr("exported"), "green");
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

            pending = {
                action: "import",
                data: incoming.map(h => ({ ...h, name: h.name.replace(/\//g, "\\") }))
            };
            out(tr("importReplace"), "yellow");
            renderSuggestions();
        } catch {
            out(tr("invalidJson"), "red");
        }
    };

    reader.readAsText(file);
});

function doImport(answer) {
    if (answer === "yes" || answer === "y") {
        habits = pending.data;
        save();
        out(tr("importOk"), "green");
    } else {
        out(tr("importCancel"));
    }

    pending = null;
}

/* ---------- Suggestions ---------- */

function getSuggestions() {
    const raw = input.value.replace(/^\s+/, "");
    let items = [];

    if (pending) {
        if (!CONFIRM_ACTIONS.includes(pending.action)) return [];

        const q = raw.toLowerCase();
        items = ["yes", "no"].filter(x => x.startsWith(q)).map(x => ({ full: x, typed: q.length }));
    } else {
        if (!raw) return [];

        const m = raw.match(/^(\S+)\s+([\s\S]*)$/);

        if (!m) {
            const q = raw.toLowerCase();
            items = COMMANDS.filter(c => c.startsWith(q)).map(c => ({ full: c, typed: q.length }));
        } else {
            const cmd = m[1].toLowerCase();
            if (!NAME_COMMANDS.includes(cmd)) return [];

            const rest = m[2];
            if (cmd === "rename" && rest.includes("/")) return [];

            const q = rest.replace(/\s+/g, " ").toLowerCase();

            items = habits
                .filter(h => h.name.toLowerCase().startsWith(q))
                .map(h => {
                    const full = cmd + " " + h.name;
                    return {
                        full,
                        typed: cmd.length + 1 + q.length,
                        apply: cmd === "rename" ? full + " / " : full
                    };
                });
        }
    }

    // A single suggestion that equals what is already typed is just noise.
    if (items.length === 1 && (items[0].apply || items[0].full).toLowerCase() === raw.replace(/\s+/g, " ").toLowerCase()) {
        return [];
    }

    return items;
}

function renderSuggestions() {
    const items = getSuggestions();

    suggest.innerHTML = "";
    suggest.hidden = !items.length;

    items.forEach(it => {
        const row = document.createElement("div");
        row.className = "suggest-item";

        const typed = document.createElement("span");
        typed.className = "typed";
        typed.textContent = it.full.slice(0, it.typed);

        const rest = document.createElement("span");
        rest.className = "rest";
        rest.textContent = it.full.slice(it.typed);

        row.appendChild(typed);
        row.appendChild(rest);

        // Keep the keyboard open when a suggestion is tapped.
        row.addEventListener("mousedown", e => e.preventDefault());
        row.addEventListener("click", () => {
            input.value = it.apply || it.full;
            input.focus();
            renderSuggestions();
        });

        suggest.appendChild(row);
    });
}

/* ---------- Command runner ---------- */

function run(raw) {
    const line = clean(raw);
    if (!line) return;

    promptLine(line);
    const lower = line.toLowerCase();

    if (pending) {
        if (pending.action === "language") {
            chooseLanguage(lower);
            return;
        }

        if (pending.action === "schedule") {
            chooseSchedule(lower);
            return;
        }

        if (pending.action === "scheduleConfirm") {
            handleScheduleConfirm(lower);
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
        showLanguageOptions(false);
        return;
    }

    if (lower === "version") {
        out("Habit CLI v" + VERSION + " — Android Edition");
        return;
    }

    if (lower === "about") {
        out("Habit CLI v" + VERSION + " — Android Edition");
        out(tr("aboutLine"));
        out(tr("authorLine"));
        return;
    }

    if (lower === "clear") {
        history.innerHTML = "";
        out(tr("helpHint"), "muted");
        return;
    }

    if (lower === "list") {
        list();
        return;
    }

    if (lower === "stats") {
        if (!habits.length) {
            out(tr("noHabitsShort"));
            return;
        }

        habits.forEach(h => out(h.name + " — " + tr("streakFmt", streak(h), unitLabel(h))));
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
        else out(tr("notFound"), "red");

        return;
    }

    if (lower.startsWith("reset ")) {
        const n = line.slice(6);

        if (findHabit(n)) askConfirm("reset", n);
        else out(tr("notFound"), "red");

        return;
    }

    if (lower.startsWith("search ")) {
        const q = line.slice(7).toLowerCase();
        const found = habits.filter(h => h.name.toLowerCase().includes(q));

        if (!found.length) out(tr("noMatches"));
        else found.forEach(h => out("• " + h.name));

        return;
    }

    if (lower.startsWith("rename ")) {
        const parts = line.slice(7).split("/");

        if (parts.length !== 2) {
            out(tr("renameUsage"), "yellow");
            return;
        }

        const old = clean(parts[0]);
        const neu = clean(parts[1]);
        const h = findHabit(old);

        if (!h) out(tr("notFound"), "red");
        else if (!neu || findHabit(neu)) out(tr("renameBad"), "yellow");
        else {
            h.name = neu;
            save();
            out(tr("renamed"), "green");
        }

        return;
    }

    if (lower.startsWith("schedule ")) {
        showSchedules(line.slice(9));
        return;
    }

    out(tr("unknownCmd"), "red");
}

input.addEventListener("input", renderSuggestions);

input.addEventListener("keydown", e => {
    if (e.key === "Enter") {
        const value = input.value;
        input.value = "";
        run(value);
        renderSuggestions();
    }
});

/* ---------- Start ---------- */

if (migrateNames()) save();

out("Habit CLI v" + VERSION + " — Android Edition");
out("Local storage enabled.");

if (!language) {
    showLanguageOptions(true);
} else {
    out(tr("langLine", langName(language)));
    usage();
}

input.focus();
document.addEventListener("click", () => input.focus());

})();

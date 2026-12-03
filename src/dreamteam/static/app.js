"use strict";

/* ---------------------------------------------------------------- i18n */
const I18N = {
  ru: {
    goal: "Цель", budget: "Бюджет", budget_hint: "Потрачено / лимит бюджета", agents: "Агенты", team: "Команда",
    hire: "+ Нанять", everyone: "Все сообщения",
    broadcast_hint: "лента роя и сообщение всем", tab_board: "Доска", tab_feed: "Лента", tab_files: "Файлы",
    tab_mcp: "MCP", tab_triggers: "Триггеры", search: "Поиск задач…", new_task: "+ Задача", chat: "Чат",
    activity: "Активность", type_message: "Сообщение… (Ctrl+Enter — отправить)", send: "Отправить",
    pause: "Пауза", resume: "Продолжить", paused: "Рой на паузе",
    wrap_up: "Завершать", wrap_up_hint: "Попросить команду закругляться: агенты завершат свои задачи с тем, что есть, без новых вычислений и фоновых процессов",
    wrap_up_on_hint: "Режим завершения включён — нажмите, чтобы выключить",
    wrap_up_banner: "Режим завершения: агенты завершают свои задачи с тем, что есть; новые вычисления и фоновые процессы не запускаются",
    no_goal: "Цель не задана — нажмите, чтобы задать",
    goal_active: "в работе", goal_done: "достигнута", s_todo: "К работе", s_in_progress: "В работе", s_waiting: "Ожидание",
    s_review: "Ревью", s_done: "Готово", s_failed: "Провалено", s_cancelled: "Отменено", s_closed: "Закрыто",
    a_idle: "свободен", a_working: "работает", a_paused: "пауза", a_error: "ошибка", a_retired: "покинул рой",
    empty: "пусто", blocked_by: "ждёт", task: "Задача", title: "Заголовок", goal_field: "Цель задачи",
    goal_hint: "Зачем нужна задача и что считается успехом", description: "Описание", status: "Статус",
    assignee: "Исполнитель", reviewer: "Ревьюер", priority: "Приоритет", tags: "Теги (через запятую)",
    depends_on: "Зависит от задач (номера через запятую)", parent: "Родительская задача", none: "— нет —",
    crew_members: "Групповая задача: участников", crew_members_hint: "пусто или 0 — обычная задача; 2–8",
    directions: "Направления", directions_hint: "по одному в строке", directions_add_hint: "новые, по одному в строке",
    subtasks: "Подзадачи", crew_line: "Групповая задача: до {n} участников, сейчас работают {m}",
    user: "пользователь (вы)", save: "Сохранить", cancel: "Отмена", create: "Создать", close: "Закрыть",
    result: "Итог", discussion: "Обсуждение", history: "История", write_post: "Написать в обсуждение… (@Имя — упомянуть, Ctrl+Enter — отправить)",
    post: "Опубликовать", reply: "Ответить", replying_to: "Ответ для", reply_to_post: "Перейти к посту, на который это ответ",
    approve: "Принять", reject: "Вернуть",
    review_comment: "Комментарий к ревью", p0: "низкий", p1: "обычный", p2: "высокий", p3: "критичный",
    set_goal: "Глобальная цель роя", goal_title: "Цель", goal_desc: "Подробности, критерии успеха, ограничения",
    goal_summary: "Итог роя", reopen: "Вернуть в работу", reopen_comment: "Что ещё нужно сделать?",
    hire_title: "Нанять агента", hire_btn: "Нанять", role: "Роль", instructions: "Инструкции", model: "Профиль модели",
    name_optional: "Имя (необязательно)", settings: "Настройки роя", max_cost: "Бюджет, $ (0 — без лимита)",
    max_agents: "Максимум агентов", retire: "Уволить", retire_confirm: "Вывести агента из роя?",
    no_messages: "Сообщений пока нет", no_activity: "Активности пока нет", created_by: "Создал(а)", updated: "изменено",
    approve_mcp: "Одобрить", reject_mcp: "Отклонить", tools: "Инструменты", no_mcp: "MCP-серверов пока нет. Агенты создают их сами через mcp_create.",
    no_triggers: "Активных триггеров нет", delete: "Удалить", owner: "Владелец", fired: "срабатываний",
    mcp_hint: "Подключить рой к Claude Code:", mcp_token_hint: "<token> — токен хаба (его напечатала команда dreamteam sandbox, или ваш DREAMTEAM_HUB_TOKEN).", copy_hint: "Нажмите, чтобы скопировать", saved: "Сохранено", copied: "Скопировано",
    tab_traces: "Трейсы", traces: "Трейсы", sessions: "Все сессии", session_stopped: "Сессия остановлена: агенты не работают, доска только для просмотра.",
    session_not_started: "Сессия ещё не запускалась: агенты появятся и возьмутся за цель после запуска.",
    goal_pending: "при запуске", goal_pending_hint: "Рой получит эту цель, когда вы запустите сессию.",
    start_session: "Запустить сессию",
    open_task: "Открыть", disconnected: "Нет связи с хабом — переподключаюсь…", live: "Живые обновления подключены",
    review_needed: "Задача ждёт ревью",
    review_drop: "На ревью задача уходит сама, когда исполнитель её завершает",
    review_you: "ждёт вашего ревью", review_needed_you: "Задача ждёт вашего ревью",
    stack_toggle: "Подзадачи: готово {done} из {total}", crew_chip: "Групповая задача: работают {m} из {n}",
    review_instead: "Вы можете принять или вернуть её вместо ревьюера.", review_reason: "Напишите в комментарии, что исправить.",
    reviewer_auto: "— (выберет доска)",
    role_new: "Новая роль — её нет в каталоге: опишите обязанности в инструкциях.",
    instructions_hint: "необязательно для роли из каталога", model_auto: "— профиль роли или сессии", role_model: "профиль роли: {model}",
    goal_split_hint: "первая строка — заголовок, остальные строки — описание (перед подробностями ниже)",
    required: "Заполните обязательные поля", required_task: "Заполните заголовок и цель задачи",
    invalid_limits: "Бюджет должен быть ≥ 0, а максимум агентов — целым числом ≥ 1",
    discard_changes: "Закрыть без сохранения? Введённый текст пропадёт.",
    close_open_subtasks: "У задачи #{id} открыты подзадачи: {ids}. {fate}Закрыть всё равно?",
    close_open_directions: "У групповой задачи #{id} открыты направления: {ids}. {fate}Закрыть всё равно?",
    close_fate_cancel: "Без исполнителя, отменятся вместе с ней: {ids}. ",
    close_fate_told: "Останутся открытыми, их исполнители получат уведомление: {ids}. ",
    close_fate_yours: "Останутся открытыми ваши: {ids}. ", close_fate_open: "Останутся открытыми: {ids}. ",
    edit: "Изменить", md_source: "Исходный текст", md_formatted: "Форматированный вид",
    truncated: "(обрезано)", system: "система", theme: "Тема: светлая / тёмная", language: "Язык интерфейса",
    collapse_team: "Свернуть панель команды", expand_team: "Развернуть панель команды",
    k_wake: "пробуждение", k_thinking: "размышление", k_text: "ответ", k_tool_call: "вызов инструмента",
    k_tool_result: "результат", k_error: "ошибка", k_nudge: "напоминание", k_compacted: "сжатие контекста",
    mcp_active: "работает", mcp_pending: "ждёт одобрения", mcp_failed: "ошибка", mcp_rejected: "отклонён",
    mcp_available: "в библиотеке", mcp_removed: "удалён",
    origin_workspace: "создан роем", origin_config: "из конфига", origin_library: "из библиотеки",
    scope_private: "личный", scope_task: "для задачи", scope_swarm: "для всего роя",
    reject_reason: "Причина отказа (необязательно)", trigger_delete_confirm: "Удалить триггер #{id}?",
    periodic: "повторяющийся", trigger_held: "отложено: {n} до {time}", feed_trigger_held: " (пробуждение отложено до {time})",
    retired_chat: "Агент покинул рой — написать ему нельзя",
    f_title: "заголовок", f_goal: "цель", f_description: "описание", f_status: "статус", f_assignee: "исполнитель",
    f_reviewer: "ревьюер", f_priority: "приоритет", f_tags: "теги", f_depends_on: "зависимости", f_result: "итог",
    f_parent_id: "родитель", f_crew: "групповая задача (участников)", crew_ordinary: "обычная задача",
    op_create: "создал(а) файл", op_write: "перезаписал(а) файл", op_edit: "изменил(а) файл",
    locked_by: "Заблокирован: {owner}", select_file: "Выберите файл слева", workspace: "workspace",
    upload_file: "Загрузить файл", uploading: "Загрузка…", upload_done: "Файл {name} загружен",
    upload_failed: "Не удалось загрузить файл: {error}",
    download_file: "Скачать",
    unlock: "Снять блокировку",
    unlock_confirm: "Снять блокировку, которую поставил(а) {owner}, с {path}? Участников, которые ждут этот файл, разбудят.",
    ws_folder: "Папка сессии", ws_default: "своя папка", ws_adopted: "папка проекта", ws_moved: "перенесена", ws_missing_badge: "папки нет",
    ws_default_hint: "Собственная папка workspace сессии; удаляется вместе с сессией.",
    ws_adopted_hint: "Существующая папка (ваш проект): агенты работают с её файлами и коммитят в текущую ветку её репозитория. При удалении сессии папка остаётся.",
    // the session folder from the web UI (folders.js, docs/SPEC.md §18.4 "Folders on both pages")
    // (the cd_* texts: console.CD_TEXTS, a test compares them)
    ws_moved_hint: "Сессия перенесена в эту папку («Сменить папку…» или /cd). При удалении сессии папка остается.",
    ws_missing: "Папка сессии не найдена: {path}. Сессия не запустится, пока папку не вернут на место или не выберут другую:",
    fo_browse: "Обзор…",
    fo_checking: "Проверяю папку…",
    fo_check_failed: "Не удалось проверить папку: {error}. Хаб проверит ее при создании или переносе.",
    conn_lost: "Нет связи с хабом",
    fo_src_folder: "Папка найдена: ее файлы скопируются в папку новой сессии.",
    fo_src_zip: "Архив .zip найден: его содержимое скопируется в папку новой сессии.",
    fo_new_missing: "Папки нет: она будет создана, и сессия начнет в ней с чистого листа.",
    fo_new_empty: "Папка пустая: сессия начнет в ней с чистого листа.",
    fo_new_files: "Папка с файлами: агенты будут работать с ними и коммитить в текущую ветку «{branch}».",
    fo_new_files_plain: "Папка с файлами: агенты будут работать с ними.",
    fo_git_init: "В ней нет git-репозитория: он будет создан (git init и первый коммит ее файлов).",
    fo_unchanged: "Сессия уже работает в этой папке.",
    fo_branch: "Текущая ветка: «{branch}».",
    fo_mcp: "Вместе с сессией переедут ее MCP-серверы: {names}.",
    fp_title: "Папка на компьютере хаба",
    fp_root_home: "Домашняя папка",
    fp_root_drive: "Диск {name}",
    fp_root_system: "Корень (/)",
    fp_recent: "Недавние папки",
    fp_root_api: "Папка API: {name}",
    fp_root_api_hint: "из [api] folders в настройках",
    fp_root_dreamteam: "Домашняя папка DreamTeam",
    fp_up: "Наверх",
    fp_repo: "git",
    fp_empty: "пустая",
    fp_noaccess: "нет доступа",
    fp_link: "ссылка",
    fp_busy: "занята сессией «{title}»",
    fp_creating: "создается сессия",
    fp_current: "папка этой сессии",
    fp_refused: "нельзя выбрать",
    fp_loading: "Загрузка…",
    fp_none: "Здесь нет папок.",
    fp_truncated: "Показаны {n} папок; остальные откройте, введя путь.",
    fp_partial: "Отметки есть не у всех папок: папка отвечает медленно.",
    fp_fallback: "Папки {path} нет: открыта ближайшая существующая.",
    fp_choose: "Выбрать эту папку",
    fp_cannot: "Эту папку выбрать нельзя: {why}",
    fp_busy_why: "в ней работает сессия «{title}»",
    fp_nav_why: "это корень диска или файловой системы",
    fp_new: "Новая папка…",
    fp_new_ok: "Выбрать",
    fp_new_hint: "Папка будет создана, когда сессия начнет в ней работать.",
    fp_new_bad: "Нужно только имя новой папки, а такое имя для папки на компьютере хаба не подходит.",
    cf_button: "Сменить папку…",
    cf_title: "Папка сессии «{title}»",
    cf_now: "Сейчас: {path} ({kind})",
    cf_other: "Другая папка",
    cf_default: "Вернуть в свою папку",
    cf_hint: "Пустая или новая папка: файлы сессии и история git переедут туда. Папка с файлами: агенты будут работать с ее файлами и коммитить в текущую ветку; прежняя папка останется как есть.",
    cf_go: "Сменить папку",
    cf_moving: "Переношу…",
    cf_api: "Сессию создал клиент HTTP API, и она работает прямо в папке «{root}» из [api] folders: после смены папки это обычная ваша сессия, и проверки той папки к ней больше не относятся.",
    ws_missing_back: "Папка сессии не найдена: {path}. Сессия не запустится, пока папку не вернут на место.",
    cd_ask: "Перенести сессию «{title}» в {path}? {text}",
    cd_ask_default: "Вернуть сессию «{title}» в ее собственную папку {path}? {text}",
    cd_text_missing: "Папки нет — она будет создана; файлы и история git переедут.",
    cd_text_empty: "Папка пустая: файлы и история git переедут.",
    cd_text_files: "Папка не пустая: агенты будут работать с ее файлами и коммитить в текущую ветку (прежняя папка {old} останется как есть).",
    cd_text_fresh: "Папка пустая: сессия начнет в ней с чистого листа (новый git-репозиторий); ваша папка {old} останется как есть, переедут только MCP-серверы сессии.",
    cd_text_lost: "Прежней папки {old} нет — переносить нечего: сессия продолжит в новой папке.",
    cd_text_back: "В папке остались прежние файлы сессии: агенты вернутся к ним; папка {old} останется как есть.",
    cd_text_running: "Сессия запущена: агенты остановятся на время переноса и продолжат работу.",
    cd_unchanged: "Сессия «{title}» уже работает в {path}.",
    cd_moved: "Сессия «{title}» теперь работает в {path}: файлы перенесены.",
    cd_now: "Сессия «{title}» теперь работает в {path}.",
    cd_adopted: "Сессия «{title}» теперь работает с файлами папки {path}.",
    cd_created: "Сессия «{title}» работает в новой папке {path}.",
    cd_git_moved: "git: история перенесена вместе с файлами.",
    cd_git_existing: "git: коммиты агентов пойдут в текущую ветку репозитория этой папки.",
    cd_git_initialized: "git: в папке создан новый репозиторий (git init).",
    cd_git_disabled: "git выключен в настройках — коммитов не будет.",
    cd_git_none: "git не установлен — коммитов не будет.",
    cd_mcp_moved: "MCP-серверы сессии перенесены: {names}.",
    cd_old_kept: "Прежняя папка {path} осталась на месте.",
    cd_old_mcp_committed: "Прежняя папка {path} осталась на месте; MCP-серверы сессии ({paths}) убраны из нее, удаление закоммичено там ({commit}).",
    cd_old_mcp_uncommitted: "Прежняя папка {path} осталась на месте, но MCP-серверы сессии ({paths}) убраны из нее, и это удаление там не закоммичено ({error}): закоммитьте его или верните файлы (git checkout -- {paths}).",
    cd_old_missing: "Прежней папки {path} не было — переносить было нечего.",
    cd_start_error: "Сессия не запустилась снова: {error}",
    "reason_budget": "исчерпан бюджет — увеличьте его в настройках", "reason_paused by the user": "по вашему решению",
    // a member's question that pauses the swarm (send_message pause_swarm), a clarify planner waiting for your answers
    reason_question: "ждёт вашего ответа",
    paused_question: "Рой на паузе: {name} ждёт вашего ответа на вопрос #{id} — ответ получат все участники. Нажмите, чтобы ответить; «Продолжить» снимает паузу без ответа",
    resume_no_answer: "Продолжить без ответа: агент выберет вариант сам",
    q_chat_hint: "Ваше следующее сообщение — ответ на вопрос #{id}: его получат все участники, и рой продолжит работу.",
    q_still_waiting: "Рой всё ещё ждёт вашего ответа агенту {name} (вопрос #{id})",
    clarify_wait: "{name} ждёт ваших ответов на вопросы по цели — ответьте в чате",
    tab_jobs: "Процессы",
    jobs_empty: "Фоновых процессов нет. Процесс появляется, когда команда агента работает дольше своего тайм-аута, запущена в фоне или оставляет работать запущенные процессы.",
    job_running: "работает {t}", job_origin_timeout: "ушёл в фон по тайм-ауту", job_origin_background: "запущен в фоне",
    job_origin_detached: "оставлен командой", job_ended_code: "завершён: код {code}", job_ended: "завершён", job_stopped: "остановлен",
    job_stopped_owner: "остановлен владельцем", job_stopped_user: "остановлен вами", job_stopped_lifetime: "остановлен по пределу времени",
    job_stopped_session: "остановлен вместе с сессией", job_stopped_retired: "остановлен: агент ушёл из роя", job_lost: "потерян при сбое",
    job_output: "Вывод", job_hide: "Скрыть вывод", job_stop: "Остановить", job_stop_confirm: "Остановить процесс {id} и всё, что он запустил?",
    job_log_hint: "Открыть журнал на вкладке «Файлы»", job_took: "проработал {t}", agent_jobs: "фоновых процессов: {n}",
    job_silent: "{t} без вывода", job_silent_hint: "Процесс давно ничего не выводит и, возможно, завис: посмотрите его вывод и остановите, если он застрял.",
    ev_job_started: "{who}: фоновый процесс {id} — {command}", ev_job_ended: "{who}: процесс {id} {result} ({t})",
    ev_session_started: "сессия запущена", ev_session_stopped: "сессия остановлена", ev_session_stopped_user: "сессия остановлена вами",
    ev_session_stopped_done: "сессия остановлена: цель достигнута", ev_session_stopped_budget: "сессия остановлена: бюджет исчерпан",
    ev_session_stopped_shutdown: "сессия остановлена вместе с хабом", ev_session_stopped_restart: "сессия остановлена для перезапуска",
    ev_session_stopped_failed: "сессия не запустилась",
    dur_s: "{n} с", dur_min: "{n} мин", dur_h: "{h} ч {m} мин",
    sg_jobs: "Фоновые процессы", sf_jobs: "Фоновых процессов на участника", sf_jobs_total: "Фоновых процессов на сессию",
    sf_job_minutes: "Предел жизни фонового процесса, мин (0 — без предела)", sf_cpu: "Потоков вычислений на команду (auto или число)",
    sf_steps: "Шагов за пробуждение", sf_context: "Окно контекста, токенов", sf_tool_out: "Лимит вывода инструмента (симв.)",
    sf_nudge: "Напоминание простаивающим, с", sf_parallel: "Параллельных вызовов LLM",
    sf_plan_steps: "Подсказка планирующему агенту после шагов", sf_plan_minutes: "Подсказка планирующему агенту после, мин",
    sf_plan_hint: "взявшему задачу планирования, если он ещё не создал ни одной задачи; 0 — выключено",
    sf_file_settle: "Триггер file_changed ждёт тишины файла, с",
    sf_file_settle_hint: "срабатывает, когда файл столько секунд не меняется или менявшие его агенты закончили ход; 0 — при каждом изменении",
    sf_file_max_wait: "Триггер file_changed ждёт не дольше, с",
    sf_file_max_wait_hint: "у файла, который всё ещё меняется, — через столько секунд после первого изменения; 0 — без предела",
    sf_trigger_wake: "Повторяющийся триггер будит не чаще, с",
    sf_trigger_wake_hint: "Срабатывания между пробуждениями приходят одним уведомлением; 0 — будить при каждом",
    sf_hint: "Пустое поле — значение из общих настроек (оно показано серым). Изменения действуют сразу: шаги — со следующего пробуждения агента, остальное — со следующей команды или вызова.",
    sf_context_hint: "окно контекста, заданное в профиле модели, важнее", sf_context_profile: "сейчас действует окно профиля «{profile}»: {n}",
    sf_general_only: "Остальные параметры (фоновые процессы, агенты) задаются в общих настройках.",
    sf_bad_int: "«{field}»: нужно целое число ≥ {min}", sf_bad_num: "«{field}»: нужно число ≥ {min}",
    sg_network: "Сеть", sf_network: "Интернет для команд агентов", sf_inherit: "как в общих настройках ({value})",
    net_on: "есть", net_off: "нет", net_badge: "Без интернета", sf_bad_choice: "«{field}»: выберите значение из списка",
    sg_clarify: "Уточнение цели", sf_clarify: "Сначала уточнять цель", b_on: "вкл", b_off: "выкл",
    sf_clarify_hint: "Вкл: важный вопрос агента ставит рой на паузу до вашего ответа, а новая задача планирования начинается с вопросов вам. Уже созданная задача планирования не меняется.",
    net_hint_docker: "Команды агентов, их фоновые процессы и MCP-серверы идут от отдельного пользователя, чью сеть закрывает файрвол контейнера. LLM и localhost работают.",
    net_hint_netns: "Команды агентов, их фоновые процессы и MCP-серверы работают в общем для них сетевом пространстве Linux, где есть только свой localhost: сервер, запущенный одной командой, виден другим, а localhost самой машины — нет. LLM работает.",
    net_hint_env: "Здесь это не строгая изоляция: прокси указывают на закрытый порт, pip, uv, npm и git переведены в офлайн, удалённые MCP-серверы не подключаются, но программа, которая этого не учитывает (сырой сокет, веб-команды Windows PowerShell 5.1), выйдет в сеть. Строго — в Docker (dreamteam sandbox) и на Linux.",
    net_hint_container: "Песочница запущена без файрвола, поэтому здесь это не строгая изоляция: только прокси и офлайн-настройки pip, uv, npm и git. Перезапустите dreamteam sandbox: если есть сессия без интернета, контейнер запустится с файрволом.",
    net_hint_unknown: "Команды агентов, их фоновые процессы и MCP-серверы без интернета, LLM работает: строго — в Docker (dreamteam sandbox) и на Linux, на Windows и macOS — только прокси и офлайн-настройки.",
    sf_bad_auto: "«{field}»: auto или целое число ≥ 0", sf_load_failed: "Не удалось загрузить параметры сессии: {error}",
    sf_not_loaded: "Параметры сессии (фоновые процессы, агенты) не загрузились — откройте окно ещё раз.",
    sf_saved_part: "Параметры сессии сохранены, бюджет и максимум агентов — нет",
    // skills: the Skills tab, the attach dialog, the library of a standalone run, the feed
    tab_skills: "Скиллы", sk_attach: "Подключить скилл",
    sk_tab_hint: "Скиллы видны всем агентам сессии. У сессии своя копия: изменения в библиотеке или в ~/.claude/skills доходят до неё, только когда вы нажмёте «Обновить».",
    sk_empty: "К сессии не подключено ни одного скилла. «Подключить скилл» — из библиотеки, Claude Code, папки, .zip или Git; скиллы ролей подключаются сами.",
    sk_detach: "Отключить", sk_detach_confirm: "Отключить скилл «{name}»? Агенты получат уведомление.",
    sk_save: "Сохранить в библиотеку", sk_nosave: "Не сохранять", sk_nosave_reason: "Почему не сохранять (необязательно)",
    sk_replace_lib: "В библиотеке уже есть другой скилл «{name}». Заменить его?",
    sk_update: "Обновить", sk_update_hint: "Источник скилла изменился: скопировать его заново (агенты получат уведомление)",
    sk_source_gone: "источника нет", sk_source_gone_hint: "Источника скилла больше нет; копия сессии остаётся.",
    sk_lib_pending: "ждёт вашего решения", sk_lib_saved: "в библиотеке", sk_lib_rejected: "не сохранён",
    sk_role: "роль: {role}", sk_by_role: "от роли {role}", sk_owner: "автор: {owner}",
    sk_manual: "только по запросу", sk_manual_hint: "disable-model-invocation: агенты берут его, только когда вы попросите",
    sk_files: "файлов: {n} · {size}", sk_show: "Показать", sk_hide: "Скрыть", sk_files_title: "Файлы",
    sk_pkgs: "Пакеты", sk_pkgs_ready: "готовы", sk_pkgs_installing: "ставятся…", sk_pkgs_queued: "в очереди",
    sk_pkgs_other: "ставит другой процесс DreamTeam", sk_pkgs_failed: "ошибка", sk_pkgs_manual: "вручную",
    sk_pkgs_log: "Журнал", sk_pkgs_hide_log: "Скрыть журнал", sk_pkgs_reinstall: "Переустановить",
    sk_reason_off: "установка выключена в настройках", sk_reason_proposals: "выключено для скиллов, в которые могут писать агенты (их предложения, .claude/skills проекта)", sk_reason_network: "в сессии нет сети: для скиллов, в которые могут писать агенты (их предложения, .claude/skills проекта), ничего не ставится",
    sk_reason_unavailable: "на этой машине нет: {detail}", sk_reason_python: "нужен Python {need}, а окружения используют {have}",
    sk_reason_unsupported: "не поддерживается: {detail}",
    sk_attach_title: "Подключить скилл", sk_attach_none: "Все скиллы библиотеки и Claude Code уже подключены.", sk_attach_btn: "Подключить",
    sk_agent_writable: "из workspace: агенты могут его менять", sk_changed_outside: "изменён вне DreamTeam",
    sk_attach_anyway: "Скилл «{name}»: {why}. Подключить всё равно?", sk_add_new: "Добавить новый: папка, zip или Git",
    sk_in_lib: "в библиотеке", sk_diff_lib: "в библиотеке другой",
    sk_library: "Библиотека скиллов", sk_lib_delete: "Удалить из библиотеки",
    sk_lib_delete_confirm: "Удалить скилл «{name}» из библиотеки? Сессии, к которым он подключён, сохранят свою копию.",
    sk_lib_deleted: "Скилл «{name}» удалён из библиотеки", sk_lib_empty: "Библиотека пуста ({dir}).", sk_role_skills: "скиллы роли:",
    ev_skill_attached: "{who} подключил(а) скилл {name}", ev_skill_updated: "{who} обновил(а) скилл {name}",
    ev_skill_detached: "{who} отключил(а) скилл {name}", ev_skill_proposed: "{who} предложил(а) скилл {name}",
    ev_skill_saved: "{who} сохранил(а) {name} в библиотеку", ev_skill_not_saved: "{who} не стал(а) сохранять {name} в библиотеку",
    ev_skill_saved_of: "{who} сохранил(а) в библиотеку скилл {name} (автор: {owner})",
    ev_skill_not_saved_of: "{who} не стал(а) сохранять в библиотеку скилл {name} (автор: {owner})",
    ev_via: " (через {via})", via_mcp: "MCP", "via_launcher-mcp": "MCP лаунчера",
    ev_skill_deps_ready: "установлены пакеты скилла {name} ({files}{t})", ev_skill_deps_failed: "не удалось установить пакеты скилла {name}: {error}",
    ev_skill_deps_installing: "ставятся пакеты скилла {name} ({files})",
    // the add form (skills.js, shared with the home page)
    sk_src_folder: "Папка", sk_src_zip: "Zip", sk_src_git: "Git", sk_folder_ph: "Путь к папке или .zip на компьютере сервера",
    sk_folder_sandbox: "Хаб работает в песочнице Docker: это путь внутри контейнера. Папку со своего компьютера проще загрузить как .zip.",
    sk_git_hint: "Ветка и подпапка: URL#ветка:папка; ссылки GitHub и GitLab на tree/blob тоже подходят.",
    sk_add: "Добавить", sk_add_attach: "Добавить и подключить", sk_pick: "В источнике несколько скиллов — выберите нужные:",
    sk_pick_go: "Взять выбранные", sk_cancel: "Отмена", sk_replace_q: "В библиотеке уже есть другие скиллы с этими именами: {names}. Заменить?",
    sk_zip_big: "Архив больше {mb} МБ ([skills] max_archive_mb).", sk_need_source: "Укажите папку, файл или URL.",
    sk_importing: "Загружаю…", sk_imported: "В библиотеке: {names}.", sk_attached: "Подключён: {name}.", sk_attached_same: "Уже подключён: {name}.",
    sk_skipped: "Пропущено {path}: {error}", sk_pkgs_preview: "Установится автоматически: {packages} ({files}).",
    sk_pkgs_trust: "Установка запускает собственный код пакетов с вашими правами (вне песочницы Docker).",
    sk_pkgs_unsupported: "Его {files} не ставится автоматически: {reason}; нужное агенты поставят сами.",
    sk_pkgs_off: "Установка пакетов выключена в настройках.",
    // the thread mode (docs/SPEC.md §22.8): the tabs, the feed of posts, the open post, #1's vote, the composers
    tab_thread: "Тред", tab_events: "События", search_posts: "Поиск по треду…", new_post: "+ Объявление",
    clarify_wait_thread: "{name} ждет ваших ответов на вопросы по цели (#2) — ответьте в чате",
    mode_board: "доска задач", mode_thread: "тред", sf_mode_line: "Режим работы: {mode} — выбирается при создании сессии",
    sg_thread: "Тред", sf_goal_rule: "Решение о цели",
    goal_rule_democracy: "демократия — больше половины ИИ-агентов за", goal_rule_veto: "вето — все ИИ-агенты за, никто против",
    sf_digest: "Сводка подписок, с",
    sf_digest_hint: "Бездействующий агент получает накопленные уведомления подписок одним пробуждением, не чаще раза в столько секунд",
    sf_plan_hint_thread: "Только при уточнении цели: когда напомнить спрашивающему агенту задать вопросы или написать в #2; 0 — выключено",
    sf_clarify_thread_hint: "Вкл: важный вопрос агента ставит рой на паузу до вашего ответа, а обсуждение #2 начинается с вопросов вам. Уже опубликованный #2 не меняется.",
    rule_democracy: "демократия", rule_veto: "вето", rule_user: "решение пользователя",
    th_empty: "Объявлений пока нет", th_no_match: "Ничего не найдено", th_select: "Выберите объявление слева",
    th_loading: "Загрузка…", th_kind_goal: "цель", th_kind_plan: "план", th_news: "Есть новое с вашего последнего просмотра",
    th_likes: "нравится", th_dislikes: "не нравится", th_comments_n: "комментариев",
    th_like: "Нравится", th_dislike: "Не нравится", th_withdraw: "Снять голос",
    th_own_vote: "Свое объявление или комментарий оценить нельзя",
    th_goal_closed: "Цель достигнута: голосование по #1 закрыто, пока цель не вернут в работу",
    th_edited: "изменено {time}", th_votes: "Голоса", th_comments: "Комментарии ({n})", th_no_comments: "Комментариев пока нет",
    th_write_comment: "Комментарий… (@Имя — упомянуть, Ctrl+Enter — отправить)", th_comment_btn: "Комментировать",
    th_reply_to: "Перейти к комментарию, на который это ответ",
    th_new_post: "Новое объявление", th_edit_post: "Изменить объявление #{id}", th_text: "Текст",
    th_text_hint: "Markdown; @Имя — упомянуть участника", th_title_required: "Укажите заголовок объявления",
    th_rule_line: "Решение о цели: {rule}", th_vote_bar: "за: {for} из {counted}, нужно {needed}",
    th_counted: "Голоса ИИ-агентов", th_not_counted: "Показаны, но не учитываются", th_no_vote: "не голосовал(а)",
    th_decided_vote: "Цель достигнута голосованием ({rule})", th_decided_user: "Цель достигнута решением пользователя",
    goal_vote_short: "{for}/{counted} за, нужно {needed}",
    edit_goal: "Изменить цель", mark_goal_reached: "Цель достигнута", reopen_goal: "Вернуть цель в работу",
    complete_ask: "Отметить цель достигнутой? Голосование по #1 закроется, агенты получат уведомление.",
    goal_summary_opt: "Итог, необязательно",
    goal_rewrite_note: "Посты #1 и #2 будут переписаны, голоса за цель сброшены",
    goal_rewrite_ask: "Посты #1 и #2 будут переписаны, голоса за цель сброшены. Продолжить?",
    th_subs: "Подписки", sub_kind_feed: "лента", sub_kind_post: "пост", sub_kind_file: "файлы", sub_kind_reactions: "реакции",
    sub_mode_wake: "будит", sub_mode_digest: "сводкой", sub_by: "только {name}", sub_auto: "авто", sub_workspace: "вся папка",
    ev_post_created: "{who} опубликовал(а) #{id} «{title}»", ev_post_created_system: "системный пост #{id} «{title}»",
    ev_post_updated: "{who} изменил(а) #{id}", ev_post_rewritten: "#{id} переписан по цели",
    ev_post_votes_reset: "#{id}: голоса сброшены", ev_post_comment: "{who} к #{post} (c{cid}): «{text}»",
    ev_vote_like: "{who} ставит «нравится» {target}", ev_vote_dislike: "{who} ставит «не нравится» {target}",
    ev_vote_none: "{who} снимает голос с {target}",
    ev_sub_created: "{who} следит за {target} ({mode})", ev_sub_changed: "{who} следит за {target}: режим сменен на {mode}",
    ev_sub_removed: "{who} отписывается от s{id}", ev_subs_dropped: "{who}: удалено подписок: {n}",
    ev_sub_feed: "лентой", ev_sub_reactions: "реакциями", ev_sub_workspace: "рабочей папкой",
    ev_files_committed: "{who}: коммит ({kind}), файлов: {n}", ev_commit_shell: "shell", ev_commit_job: "процесс {id}",
    ev_commit_jobs: "процессы {ids}", ev_commit_held: "отложенные новые файлы",
    ev_goal_vote: "цель достигнута голосованием ({rule})", ev_goal_user: "цель завершена пользователем",
  },
  en: {
    goal: "Goal", budget: "Budget", budget_hint: "Spent / budget limit", agents: "Agents", team: "Team",
    hire: "+ Hire", everyone: "All messages",
    broadcast_hint: "swarm feed and message to all", tab_board: "Board", tab_feed: "Feed", tab_files: "Files",
    tab_mcp: "MCP", tab_triggers: "Triggers", search: "Search tasks…", new_task: "+ Task", chat: "Chat",
    activity: "Activity", type_message: "Message… (Ctrl+Enter to send)", send: "Send",
    pause: "Pause", resume: "Resume", paused: "The swarm is paused",
    wrap_up: "Wrap up", wrap_up_hint: "Ask the team to wrap up: the agents finish their tasks with what they have, with no new computations or background jobs",
    wrap_up_on_hint: "Wrap-up mode is on: click to switch it off",
    wrap_up_banner: "Wrap-up mode: the agents finish their tasks with what they have; no new computations or background jobs start",
    no_goal: "No goal yet — click to set one",
    goal_active: "active", goal_done: "achieved", s_todo: "To do", s_in_progress: "In progress", s_waiting: "Waiting",
    s_review: "Review", s_done: "Done", s_failed: "Failed", s_cancelled: "Cancelled", s_closed: "Closed",
    a_idle: "idle", a_working: "working", a_paused: "paused", a_error: "error", a_retired: "retired",
    empty: "empty", blocked_by: "blocked by", task: "Task", title: "Title", goal_field: "Task goal",
    goal_hint: "Why the task exists and what counts as success", description: "Description", status: "Status",
    assignee: "Assignee", reviewer: "Reviewer", priority: "Priority", tags: "Tags (comma-separated)",
    depends_on: "Depends on tasks (ids, comma-separated)", parent: "Parent task", none: "— none —",
    crew_members: "Crew task: members", crew_members_hint: "empty or 0: an ordinary task; 2–8",
    directions: "Directions", directions_hint: "one per line", directions_add_hint: "new ones, one per line",
    subtasks: "Subtasks", crew_line: "Crew task: up to {n} members, {m} working now",
    user: "user (you)", save: "Save", cancel: "Cancel", create: "Create", close: "Close",
    result: "Result", discussion: "Discussion", history: "History", write_post: "Write to the discussion… (@Name to mention, Ctrl+Enter to post)",
    post: "Post", reply: "Reply", replying_to: "Replying to", reply_to_post: "Go to the post this replies to",
    approve: "Approve", reject: "Return",
    review_comment: "Review comment", p0: "low", p1: "normal", p2: "high", p3: "critical",
    set_goal: "Global goal of the swarm", goal_title: "Goal", goal_desc: "Details, success criteria, constraints",
    goal_summary: "Swarm summary", reopen: "Reopen", reopen_comment: "What else has to be done?",
    hire_title: "Hire an agent", hire_btn: "Hire", role: "Role", instructions: "Instructions", model: "Model profile",
    name_optional: "Name (optional)", settings: "Swarm settings", max_cost: "Budget, $ (0 = unlimited)",
    max_agents: "Max agents", retire: "Retire", retire_confirm: "Remove this agent from the swarm?",
    no_messages: "No messages yet", no_activity: "No activity yet", created_by: "Created by", updated: "updated",
    approve_mcp: "Approve", reject_mcp: "Reject", tools: "Tools", no_mcp: "No MCP servers yet. Agents build them with mcp_create.",
    no_triggers: "No active triggers", delete: "Delete", owner: "Owner", fired: "fired",
    mcp_hint: "Connect the swarm to Claude Code:", mcp_token_hint: "<token> is the hub's token (the one dreamteam sandbox printed, or your DREAMTEAM_HUB_TOKEN).", copy_hint: "Click to copy", saved: "Saved", copied: "Copied",
    tab_traces: "Traces", traces: "Traces", sessions: "All sessions", session_stopped: "The session is stopped: agents are not working, the board is read-only.",
    session_not_started: "The session has not been started yet: the agents appear and take up the goal once you start it.",
    goal_pending: "on start", goal_pending_hint: "The swarm gets this goal when you start the session.",
    start_session: "Start the session",
    open_task: "Open", disconnected: "Lost connection to the hub — reconnecting…", live: "Live updates connected",
    review_needed: "Task waits for review",
    review_drop: "A task goes to review by itself when its assignee completes it",
    review_you: "waits for your review", review_needed_you: "The task waits for your review",
    stack_toggle: "Subtasks: {done} of {total} done", crew_chip: "Crew task: {m} of {n} working",
    review_instead: "You can approve or return it instead of the reviewer.", review_reason: "Write in the comment what to fix.",
    reviewer_auto: "— (the board picks)",
    role_new: "A new role, not in the catalog: describe its responsibilities in the instructions.",
    instructions_hint: "optional for a catalog role", model_auto: "— the role's or the session's profile", role_model: "role profile: {model}",
    goal_split_hint: "the first line is the title, the other lines the description (before the details below)",
    required: "Fill in the required fields", required_task: "Fill in the title and the task goal",
    invalid_limits: "The budget must be ≥ 0 and max agents a whole number ≥ 1",
    discard_changes: "Close without saving? Your text will be lost.",
    close_open_subtasks: "Task #{id} has open subtasks: {ids}. {fate}Close anyway?",
    close_open_directions: "Crew task #{id} has open directions: {ids}. {fate}Close anyway?",
    close_fate_cancel: "Unassigned, cancelled with it: {ids}. ",
    close_fate_told: "Stay open, their holders are told: {ids}. ",
    close_fate_yours: "Stay open, yours: {ids}. ", close_fate_open: "Stay open: {ids}. ",
    edit: "Edit", md_source: "Source", md_formatted: "Formatted",
    truncated: "(truncated)", system: "system", theme: "Theme: light / dark", language: "Interface language",
    collapse_team: "Collapse the team panel", expand_team: "Expand the team panel",
    k_wake: "wake-up", k_thinking: "thinking", k_text: "reply", k_tool_call: "tool call",
    k_tool_result: "tool result", k_error: "error", k_nudge: "nudge", k_compacted: "context compacted",
    mcp_active: "active", mcp_pending: "pending approval", mcp_failed: "failed", mcp_rejected: "rejected",
    mcp_available: "in the library", mcp_removed: "removed",
    origin_workspace: "built by the swarm", origin_config: "from the config", origin_library: "from the library",
    scope_private: "private", scope_task: "task", scope_swarm: "whole swarm",
    reject_reason: "Reason (optional)", trigger_delete_confirm: "Delete trigger #{id}?",
    periodic: "periodic", trigger_held: "held: {n} until {time}", feed_trigger_held: " (wake-up held until {time})",
    retired_chat: "This agent has left the swarm — you cannot message them",
    f_title: "title", f_goal: "goal", f_description: "description", f_status: "status", f_assignee: "assignee",
    f_reviewer: "reviewer", f_priority: "priority", f_tags: "tags", f_depends_on: "dependencies", f_result: "result",
    f_parent_id: "parent", f_crew: "crew", crew_ordinary: "ordinary task",
    op_create: "created file", op_write: "rewrote file", op_edit: "edited file",
    locked_by: "Locked by {owner}", select_file: "Select a file on the left", workspace: "workspace",
    upload_file: "Upload file", uploading: "Uploading…", upload_done: "Uploaded {name}",
    upload_failed: "Upload failed: {error}",
    download_file: "Download",
    unlock: "Unlock",
    unlock_confirm: "Remove {owner}'s lock on {path}? The members waiting for this file are woken.",
    ws_folder: "Session folder", ws_default: "own folder", ws_adopted: "project folder", ws_moved: "moved", ws_missing_badge: "missing",
    ws_default_hint: "The session's own workspace folder; deleted with the session.",
    ws_adopted_hint: "An existing folder (your project): the agents work with its files and commit to the current branch of its repository. Deleting the session keeps the folder.",
    // the session folder from the web UI (folders.js, docs/SPEC.md §18.4 "Folders on both pages")
    // (the cd_* texts: console.CD_TEXTS, a test compares them)
    ws_moved_hint: "The session was moved to this folder (Change folder… or /cd). Deleting the session keeps the folder.",
    ws_missing: "The session folder is missing: {path}. The session cannot start until the folder is back or another one is chosen:",
    fo_browse: "Browse…",
    fo_checking: "Checking the folder…",
    fo_check_failed: "Could not check the folder: {error}. The hub checks it when the session is created or moved.",
    conn_lost: "No connection to the hub",
    fo_src_folder: "Folder found: its files are copied into the new session's folder.",
    fo_src_zip: "A .zip found: its contents are copied into the new session's folder.",
    fo_new_missing: "The folder does not exist: it will be created, and the session starts there afresh.",
    fo_new_empty: "The folder is empty: the session starts there afresh.",
    fo_new_files: "A folder with files: the agents will work with them and commit to its current branch “{branch}”.",
    fo_new_files_plain: "A folder with files: the agents will work with them.",
    fo_git_init: "It has no git repository: one will be created (git init and a first commit of its files).",
    fo_unchanged: "The session already works in this folder.",
    fo_branch: "Current branch: “{branch}”.",
    fo_mcp: "The session's MCP servers move along: {names}.",
    fp_title: "A folder on the hub's computer",
    fp_root_home: "Home folder",
    fp_root_drive: "Drive {name}",
    fp_root_system: "Root (/)",
    fp_recent: "Recent folders",
    fp_root_api: "API folder: {name}",
    fp_root_api_hint: "from [api] folders in the settings",
    fp_root_dreamteam: "DreamTeam home",
    fp_up: "Up",
    fp_repo: "git",
    fp_empty: "empty",
    fp_noaccess: "no access",
    fp_link: "link",
    fp_busy: "taken by session “{title}”",
    fp_creating: "a session is being created",
    fp_current: "this session's folder",
    fp_refused: "cannot be chosen",
    fp_loading: "Loading…",
    fp_none: "No folders here.",
    fp_truncated: "{n} folders are shown; open the others by typing the path.",
    fp_partial: "Not every folder is marked: the folder answers slowly.",
    fp_fallback: "{path} does not exist: the nearest existing folder is open.",
    fp_choose: "Choose this folder",
    fp_cannot: "This folder cannot be chosen: {why}",
    fp_busy_why: "session “{title}” works in it",
    fp_nav_why: "it is a drive or file system root",
    fp_new: "New folder…",
    fp_new_ok: "Choose",
    fp_new_hint: "The folder is made when the session starts working in it.",
    fp_new_bad: "Give just the new folder's name; this one cannot name a folder on the hub's computer.",
    cf_button: "Change folder…",
    cf_title: "Folder of session “{title}”",
    cf_now: "Now: {path} ({kind})",
    cf_other: "Another folder",
    cf_default: "Back to its own folder",
    cf_hint: "An empty or new folder: the session's files and git history move there. A folder with files: the agents work with its files and commit to its current branch; the previous folder stays as it is.",
    cf_go: "Change folder",
    cf_moving: "Moving…",
    cf_api: "An HTTP API client created this session, and it works right in the folder “{root}” of [api] folders: after the change it is an ordinary session of yours, and that folder's checks no longer apply.",
    ws_missing_back: "The session folder is missing: {path}. The session cannot start until the folder is back.",
    cd_ask: "Move session \"{title}\" to {path}? {text}",
    cd_ask_default: "Move session \"{title}\" back to its own folder {path}? {text}",
    cd_text_missing: "The folder does not exist — it will be created; the files and the git history move there.",
    cd_text_empty: "The folder is empty: the files and the git history move there.",
    cd_text_files: "The folder is not empty: the agents will work with its files and commit to its current branch (the previous folder {old} stays as it is).",
    cd_text_fresh: "The folder is empty: the session starts afresh there (a new git repository); your folder {old} stays as it is, only the session's MCP servers move.",
    cd_text_lost: "The current folder {old} does not exist, so nothing moves: the session carries on in the new folder.",
    cd_text_back: "The session's previous files are still there: the agents go back to them; {old} stays as it is.",
    cd_text_running: "The session is running: its agents stop during the move and then carry on.",
    cd_unchanged: "Session \"{title}\" already works in {path}.",
    cd_moved: "Session \"{title}\" now works in {path}: its files moved there.",
    cd_now: "Session \"{title}\" now works in {path}.",
    cd_adopted: "Session \"{title}\" now works with the files of {path}.",
    cd_created: "Session \"{title}\" works in the new folder {path}.",
    cd_git_moved: "git: the history moved along with the files.",
    cd_git_existing: "git: the agents commit to the current branch of this folder's repository.",
    cd_git_initialized: "git: a new repository was created in the folder (git init).",
    cd_git_disabled: "git is off in the settings: no commits.",
    cd_git_none: "git is not installed: no commits.",
    cd_mcp_moved: "The session's MCP servers moved along: {names}.",
    cd_old_kept: "The previous folder {path} stays where it is.",
    cd_old_mcp_committed: "The previous folder {path} stays where it is; the session's MCP servers ({paths}) left it, and their removal is committed there ({commit}).",
    cd_old_mcp_uncommitted: "The previous folder {path} stays where it is, but the session's MCP servers ({paths}) left it and their removal is not committed there ({error}): commit it, or restore them with git checkout -- {paths}.",
    cd_old_missing: "The previous folder {path} did not exist: nothing was moved.",
    cd_start_error: "The session did not start again: {error}",
    "reason_budget": "the budget is spent — raise it in the settings", "reason_paused by the user": "paused by you",
    reason_question: "waiting for your answer",
    paused_question: "The swarm is paused: {name} waits for your answer to question #{id}; every member will get it. Click to answer; Resume goes on without an answer",
    resume_no_answer: "Resume without an answer: the agent takes its own default",
    q_chat_hint: "Your next message answers question #{id}: every member gets it, and the swarm goes on.",
    q_still_waiting: "The swarm still waits for your answer to {name} (question #{id})",
    clarify_wait: "{name} waits for your answers about the goal: reply in the chat",
    tab_jobs: "Jobs",
    jobs_empty: "No background jobs. A job appears when an agent's command runs past its timeout, is started in the background or leaves processes running.",
    job_running: "running {t}", job_origin_timeout: "went to the background at its timeout", job_origin_background: "started in the background",
    job_origin_detached: "left running by its command", job_ended_code: "ended: exit code {code}", job_ended: "ended", job_stopped: "stopped",
    job_stopped_owner: "stopped by its owner", job_stopped_user: "stopped by you", job_stopped_lifetime: "stopped at the time limit",
    job_stopped_session: "stopped with the session", job_stopped_retired: "stopped: its agent left the swarm", job_lost: "lost in a crash",
    job_output: "Output", job_hide: "Hide output", job_stop: "Stop", job_stop_confirm: "Stop job {id} and everything it started?",
    job_log_hint: "Open the log in the Files tab", job_took: "ran {t}", agent_jobs: "background jobs: {n}",
    job_silent: "no output for {t}", job_silent_hint: "It has printed nothing for a long time and may hang: look at its output, and stop it if it is stuck.",
    ev_job_started: "{who}: background job {id} — {command}", ev_job_ended: "{who}: job {id} {result} ({t})",
    ev_session_started: "session started", ev_session_stopped: "session stopped", ev_session_stopped_user: "session stopped by you",
    ev_session_stopped_done: "session stopped: the goal is achieved", ev_session_stopped_budget: "session stopped: the budget is spent",
    ev_session_stopped_shutdown: "session stopped with the hub", ev_session_stopped_restart: "session stopped to start again",
    ev_session_stopped_failed: "session did not start",
    dur_s: "{n} s", dur_min: "{n} min", dur_h: "{h} h {m} min",
    sg_jobs: "Background jobs", sf_jobs: "Background jobs per member", sf_jobs_total: "Background jobs per session",
    sf_job_minutes: "Background job time limit, min (0 = none)", sf_cpu: "Compute threads per command (auto or a number)",
    sf_steps: "Steps per wake-up", sf_context: "Context window, tokens", sf_tool_out: "Tool output limit (chars)",
    sf_nudge: "Nudge idle agents after, s", sf_parallel: "Parallel LLM calls",
    sf_plan_steps: "Hint the planner after steps", sf_plan_minutes: "Hint the planner after, min",
    sf_plan_hint: "to the member holding the planning task while it has created no task; 0 = off",
    sf_file_settle: "file_changed trigger waits for a quiet file, s",
    sf_file_settle_hint: "fires once the file has not changed this long or the agents who changed it have ended their turns; 0 = at every change",
    sf_file_max_wait: "file_changed trigger waits at most, s",
    sf_file_max_wait_hint: "for a file that keeps changing: this long after its first change; 0 = no limit",
    sf_trigger_wake: "Repeating trigger wakes at most every, s",
    sf_trigger_wake_hint: "Fires in between arrive in one notice; 0 wakes at every fire",
    sf_hint: "An empty field takes the value of the general settings (shown in grey). Changes apply at once: the steps from the agent's next wake-up, the rest from the next command or call.",
    sf_context_hint: "a context window set in the model profile wins", sf_context_profile: "the profile “{profile}” sets {n} now",
    sf_general_only: "The other parameters (background jobs, agents) are set in the general settings.",
    sf_bad_int: "“{field}”: a whole number ≥ {min} is needed", sf_bad_num: "“{field}”: a number ≥ {min} is needed",
    sg_network: "Network", sf_network: "Internet for the agents' commands", sf_inherit: "as in the general settings ({value})",
    net_on: "on", net_off: "off", net_badge: "No internet", sf_bad_choice: "“{field}”: pick a value from the list",
    sg_clarify: "Clarifying the goal", sf_clarify: "Clarify the goal first", b_on: "on", b_off: "off",
    sf_clarify_hint: "On: an agent's critical question pauses the swarm until you answer, and a new planning task starts with questions to you. A planning task already on the board stays as it is.",
    net_hint_docker: "The agents' commands, their background jobs and MCP servers run as a separate user whose network the container's firewall closes. The LLM and localhost work.",
    net_hint_netns: "The agents' commands, their background jobs and MCP servers share a separate Linux network namespace that has only its own localhost: a server one command starts is reachable from the others, the machine's own localhost is not. The LLM works.",
    net_hint_env: "Not strict isolation here: proxies point at a closed port, pip, uv, npm and git are set offline and remote MCP servers are not connected, but a program that ignores this (a raw socket, Windows PowerShell 5.1's web cmdlets) still gets out. Strict in Docker (dreamteam sandbox) and on Linux.",
    net_hint_container: "The sandbox was started without its firewall, so this is not strict isolation here: only proxies and offline settings of pip, uv, npm and git. Restart dreamteam sandbox: with a session without network, the container starts with the firewall.",
    net_hint_unknown: "The agents' commands, their background jobs and MCP servers get no internet, the LLM keeps it: strictly in Docker (dreamteam sandbox) and on Linux; on Windows and macOS only proxies and offline settings.",
    sf_bad_auto: "“{field}”: auto or a whole number ≥ 0", sf_load_failed: "Could not load the session parameters: {error}",
    sf_not_loaded: "The session parameters (background jobs, agents) did not load: open the dialog again.",
    sf_saved_part: "The session parameters are saved, the budget and max agents are not",
    tab_skills: "Skills", sk_attach: "Attach a skill",
    sk_tab_hint: "Every agent of the session sees these skills. The session keeps its own copy: a change in the library or in ~/.claude/skills reaches it only when you press Update.",
    sk_empty: "No skill is attached to this session. Attach one from the library, Claude Code, a folder, a .zip or Git; the roles' skills come by themselves.",
    sk_detach: "Detach", sk_detach_confirm: "Detach skill “{name}”? The members are told.",
    sk_save: "Save to library", sk_nosave: "Don't save", sk_nosave_reason: "Why not save it (optional)",
    sk_replace_lib: "The library already has another skill “{name}”. Replace it?",
    sk_update: "Update", sk_update_hint: "The skill's source changed: copy it again (the members are told)",
    sk_source_gone: "source gone", sk_source_gone_hint: "The skill's source no longer exists; the session's copy stays.",
    sk_lib_pending: "waits for your decision", sk_lib_saved: "saved to the library", sk_lib_rejected: "not saved",
    sk_role: "role: {role}", sk_by_role: "brought by role {role}", sk_owner: "by {owner}",
    sk_manual: "only when asked", sk_manual_hint: "disable-model-invocation: agents use it only when you ask",
    sk_files: "files: {n} · {size}", sk_show: "Show", sk_hide: "Hide", sk_files_title: "Files",
    sk_pkgs: "Packages", sk_pkgs_ready: "ready", sk_pkgs_installing: "installing…", sk_pkgs_queued: "queued",
    sk_pkgs_other: "in another DreamTeam process", sk_pkgs_failed: "failed", sk_pkgs_manual: "manual",
    sk_pkgs_log: "Show log", sk_pkgs_hide_log: "Hide log", sk_pkgs_reinstall: "Reinstall",
    sk_reason_off: "installation is off in the settings", sk_reason_proposals: "off for skills agents can write (their proposals, the project's .claude/skills)", sk_reason_network: "the session has no network: nothing is installed for skills agents can write (their proposals, the project's .claude/skills)",
    sk_reason_unavailable: "{detail} is not available on this machine", sk_reason_python: "it needs Python {need}, the environments use {have}",
    sk_reason_unsupported: "not supported: {detail}",
    sk_attach_title: "Attach a skill", sk_attach_none: "Every skill of the library and Claude Code is attached already.", sk_attach_btn: "Attach",
    sk_agent_writable: "from the workspace (agents can write here)", sk_changed_outside: "changed outside DreamTeam",
    sk_attach_anyway: "Skill “{name}”: {why}. Attach it anyway?", sk_add_new: "Add a new one: folder, zip or Git",
    sk_in_lib: "in the library", sk_diff_lib: "different in the library",
    sk_library: "Skills library", sk_lib_delete: "Delete from the library",
    sk_lib_delete_confirm: "Delete skill “{name}” from the library? Sessions it is attached to keep their copy.",
    sk_lib_deleted: "Skill “{name}” deleted from the library", sk_lib_empty: "The library is empty ({dir}).", sk_role_skills: "role skills:",
    ev_skill_attached: "{who} attached skill {name}", ev_skill_updated: "{who} updated skill {name}",
    ev_skill_detached: "{who} detached skill {name}", ev_skill_proposed: "{who} proposed skill {name}",
    ev_skill_saved: "{who} saved {name} to the library", ev_skill_not_saved: "{who} did not save {name} to the library",
    ev_skill_saved_of: "{who} saved {owner}'s skill {name} to the library",
    ev_skill_not_saved_of: "{who} did not save {owner}'s skill {name} to the library",
    ev_via: " (via {via})", via_mcp: "MCP", "via_launcher-mcp": "the launcher MCP",
    ev_skill_deps_ready: "installed the packages of skill {name} ({files}{t})", ev_skill_deps_failed: "could not install the packages of skill {name}: {error}",
    ev_skill_deps_installing: "installing the packages of skill {name} ({files})",
    sk_src_folder: "Folder", sk_src_zip: "Zip", sk_src_git: "Git", sk_folder_ph: "A folder or .zip path on the server's computer",
    sk_folder_sandbox: "The hub runs in the Docker sandbox: this is a path inside the container. A folder on your computer is easier to upload as a .zip.",
    sk_git_hint: "A branch and a subfolder: URL#branch:folder; GitHub and GitLab tree/blob links work too.",
    sk_add: "Add", sk_add_attach: "Add and attach", sk_pick: "The source holds several skills: pick the ones to take:",
    sk_pick_go: "Take the selected", sk_cancel: "Cancel", sk_replace_q: "The library already has other skills named {names}. Replace them?",
    sk_zip_big: "The archive is larger than {mb} MB ([skills] max_archive_mb).", sk_need_source: "Give a folder, a file or a URL.",
    sk_importing: "Importing…", sk_imported: "In the library: {names}.", sk_attached: "Attached: {name}.", sk_attached_same: "Already attached: {name}.",
    sk_skipped: "Left out {path}: {error}", sk_pkgs_preview: "Installs automatically: {packages} ({files}).",
    sk_pkgs_trust: "Installing runs the packages' own install code with your rights (outside the Docker sandbox).",
    sk_pkgs_unsupported: "Its {files} is not installed automatically: {reason}; agents install what they need themselves.",
    sk_pkgs_off: "Package installation is off in the settings.",
    tab_thread: "Thread", tab_events: "Events", search_posts: "Search the thread…", new_post: "+ Post",
    clarify_wait_thread: "{name} waits for your answers about the goal (#2): reply in the chat",
    mode_board: "task board", mode_thread: "thread", sf_mode_line: "Work mode: {mode}, chosen when the session is created",
    sg_thread: "Thread", sf_goal_rule: "Goal decision",
    goal_rule_democracy: "democracy: more than half of the AI agents for it", goal_rule_veto: "veto: all AI agents for it, none against",
    sf_digest: "Subscription digest, s",
    sf_digest_hint: "An idle agent gets what its subscriptions gathered in one wake-up, at most once per this many seconds",
    sf_plan_hint_thread: "Only while the goal is clarified: when to remind the asking agent to ask its questions or to comment on #2; 0 = off",
    sf_clarify_thread_hint: "On: an agent's critical question pauses the swarm until you answer, and the discussion #2 starts with questions to you. A #2 already posted stays as it is.",
    rule_democracy: "democracy", rule_veto: "veto", rule_user: "the user's decision",
    th_empty: "No posts yet", th_no_match: "Nothing found", th_select: "Select a post on the left",
    th_loading: "Loading…", th_kind_goal: "goal", th_kind_plan: "plan", th_news: "New since you last opened it",
    th_likes: "likes", th_dislikes: "dislikes", th_comments_n: "comments",
    th_like: "Like", th_dislike: "Dislike", th_withdraw: "Withdraw the vote",
    th_own_vote: "You cannot vote on your own post or comment",
    th_goal_closed: "The goal is reached: #1 is closed for votes until the goal is reopened",
    th_edited: "edited {time}", th_votes: "Votes", th_comments: "Comments ({n})", th_no_comments: "No comments yet",
    th_write_comment: "Comment… (@Name to mention, Ctrl+Enter to send)", th_comment_btn: "Comment",
    th_reply_to: "Go to the comment this replies to",
    th_new_post: "New post", th_edit_post: "Edit post #{id}", th_text: "Text",
    th_text_hint: "Markdown; @Name mentions a member", th_title_required: "Give the post a title",
    th_rule_line: "Goal decision: {rule}", th_vote_bar: "for: {for} of {counted}, needs {needed}",
    th_counted: "Votes of the AI agents", th_not_counted: "Shown, not counted", th_no_vote: "no vote",
    th_decided_vote: "Goal reached by vote ({rule})", th_decided_user: "Goal reached by the user's decision",
    goal_vote_short: "{for} of {counted} for, needs {needed}",
    edit_goal: "Edit the goal", mark_goal_reached: "Mark goal reached", reopen_goal: "Reopen the goal",
    complete_ask: "Mark the goal reached? The vote on #1 closes and the members are told.",
    goal_summary_opt: "Summary, optional",
    goal_rewrite_note: "Posts #1 and #2 will be rewritten and the goal votes cleared",
    goal_rewrite_ask: "Posts #1 and #2 will be rewritten and the goal votes cleared. Go on?",
    th_subs: "Subscriptions", sub_kind_feed: "feed", sub_kind_post: "post", sub_kind_file: "files", sub_kind_reactions: "reactions",
    sub_mode_wake: "wake", sub_mode_digest: "digest", sub_by: "only {name}", sub_auto: "auto", sub_workspace: "whole workspace",
    ev_post_created: "{who} posted #{id} \"{title}\"", ev_post_created_system: "system post #{id} \"{title}\"",
    ev_post_updated: "{who} edited #{id}", ev_post_rewritten: "#{id} rewritten for the goal",
    ev_post_votes_reset: "#{id}: votes reset", ev_post_comment: "{who} on #{post} (c{cid}): \"{text}\"",
    ev_vote_like: "{who} likes {target}", ev_vote_dislike: "{who} dislikes {target}",
    ev_vote_none: "{who} withdrew the vote on {target}",
    ev_sub_created: "{who} follows {target} ({mode})", ev_sub_changed: "{who} follows {target}: changed to {mode}",
    ev_sub_removed: "{who} unfollows s{id}", ev_subs_dropped: "{who}: subscriptions removed: {n}",
    ev_sub_feed: "the feed", ev_sub_reactions: "the reactions", ev_sub_workspace: "the workspace",
    ev_files_committed: "{who}: commit ({kind}), files: {n}", ev_commit_shell: "shell", ev_commit_job: "job {id}",
    ev_commit_jobs: "jobs {ids}", ev_commit_held: "held new files",
    ev_goal_vote: "goal reached by vote ({rule})", ev_goal_user: "goal completed by the user",
  },
};

const COLUMNS = ["todo", "in_progress", "waiting", "review", "done", "closed"];
const ALL_STATUSES = ["todo", "in_progress", "waiting", "review", "done", "failed", "cancelled"];
const OPEN_STATUSES = new Set(["todo", "in_progress", "waiting", "review"]);
const TERMINAL_STATUSES = new Set(["done", "failed", "cancelled"]);
const STACK_DOTS = 12;   // a parent card's toggle shows a dot for at most this many direct subtasks, then +N
// the largest `crew` of a crew task (models.CREW_MAX): only the crew field's placeholder names it, the board checks it
const CREW_MAX = 8;
// a card with no stack (cardHtml(task) of one argument, a task that is a card with nothing under it)
const EMPTY_CARD = Object.freeze({ rows: Object.freeze([]), direct: Object.freeze([]), forced: false, matches: new Set() });
const ACTIVITY_PROSE = new Set(["text", "thinking", "compacted"]);   // activity kinds the LLM wrote: shown as Markdown
// the feed asks the server only for these types: agent.activity / agent.usage would crowd everything else out
const FEED_TYPES = ["task.*", "message.*", "goal.*", "agent.hired", "agent.retired", "file.*", "trigger.*", "mcp.*", "swarm.*", "job.*", "skill.*", "session.*"];
const FEED_SKIP = new Set(["agent.activity", "agent.usage", "notification", "agent.status", "agent.compacted"]);
// the forum's events the thread tab shows and «События» leaves out (docs/SPEC.md §22.8)
const THREAD_ONLY = new Set(["post.comment", "post.updated", "post.vote", "subscription.changed", "files.committed"]);
const DND_TYPE = "application/x-dreamteam-task";
const MAX_SEEN = 5000;
const MAX_NODES = 800;
const RAIL_QUERY = "(max-width: 1279px)";
const NARROW_QUERY = "(max-width: 900px)";
const JOB_TAIL = 200;        // lines of a job's output the Jobs tab shows
const JOB_REFRESH = 3000;    // ms: an open output of a running job (and the running times) is refreshed this often
const S = {
  state: null, lang: "ru", tab: "board", chatWith: null, dtab: "chat", fileDir: ".", fileEntries: [], openFile: null,
  search: "", feed: [], feedMaxId: 0, activityMaxId: 0, seenEvents: new Set(), userInbox: [], replyTo: null,
  openTaskId: null, taskBase: null, lastPostId: 0, ws: null, wsRetry: 0, wsEverOpen: false, dragging: null,
  earlier: false, earlierText: "",   // made by an earlier version: the launcher's message (showEarlier)
  boardDirty: false, appliedSeq: 0, modalInitial: null, markingRead: new Set(), drafts: {},
  jobOpen: new Set(), jobOutputs: {}, jobLoading: new Set(),   // Jobs tab: ids whose output is shown, its text
  fileText: "", fileSource: false,   // Files tab: the open file's text; a Markdown file shown as its source
  // Skills tab: GET /api/skills (source digests, the attach dialog's lists, the standalone library), the cards and
  // dialog rows shown open (name or ref → their files and SKILL.md), the install logs shown ("name|python" → text)
  skillData: null, skillShown: {}, attachShown: {}, libShown: {}, skillLogs: {}, skillLibOpen: false,
  // the board's stacks of subtasks: parents the user opened (kept across renders), stacks a search opened that the
  // user closed while that search holds, the parents the user had open when the search began, a press on the toggle or
  // the stack (dragstart cannot tell where it began)
  expanded: new Set(), unforced: new Set(), preSearch: new Set(), noDrag: false,
  // a thread session (docs/SPEC.md §22.8): the mode the page is laid out for (null: not yet), the open post and its
  // GET /api/posts/{id} answer, the comment drafts by post, the comment being answered, comment id -> its post
  mode: null, openPostId: null, postData: null, postSeq: 0, threadDrafts: {}, threadReply: null, commentPost: new Map(),
  pendingComment: null,   // the comment to scroll to once the open post has loaded (a `cN` link)
};

/* ---------------------------------------------------------------- utils */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => Array.from(el.querySelectorAll(sel));
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
/** esc() for an attribute value read back exactly (dataset): the HTML parser turns a raw CR into LF. */
function escAttr(value) {
  return esc(value).replace(/\r/g, "&#13;").replace(/\n/g, "&#10;");
}
function t(key, vars) {
  let text = (I18N[S.lang] && I18N[S.lang][key]) || I18N.en[key] || key;
  if (vars) text = text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m));
  return text;
}
/** Translation of a dynamic key (`prefix + value`), falling back to the raw value when there is none. */
function tv(prefix, value) { return I18N.en[prefix + value] ? t(prefix + value) : String(value ?? ""); }
function store(key, value) { try { if (value === undefined) return localStorage.getItem(key); localStorage.setItem(key, value); } catch (e) { return null; } return null; }
function setHtml(el, html) { if (el && el._html !== html) { el.innerHTML = html; el._html = html; } }
function clearHtml(el) { if (el) { el.innerHTML = ""; el._html = ""; } }
function fmtTime(ts) {
  if (!ts) return "";
  const d = new Date(ts * 1000);
  const today = new Date();
  const hm = d.toLocaleTimeString(S.lang === "ru" ? "ru-RU" : "en-GB", { hour: "2-digit", minute: "2-digit" });
  return d.toDateString() === today.toDateString() ? hm : d.toLocaleDateString(S.lang === "ru" ? "ru-RU" : "en-GB") + " " + hm;
}
/** Colours of the members: the palette of the terminal UI (tui/theme.py AGENT_PALETTE) and the same choice
 * (crc32 of the case-folded name), so an agent has one colour in the terminal and in the browser. */
const AGENT_PALETTE = "#5f87d7 #2aa198 #9c6ade #d33682 #859900 #268bd2 #b58900 #6c71c4 #3a9e6e #c0607e #4f97a3 #a0794f".split(" ");
let CRC_TABLE = null;
function crc32(text) {
  if (!CRC_TABLE) {
    CRC_TABLE = new Uint32Array(256);
    for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; CRC_TABLE[n] = c >>> 0; }
  }
  let crc = 0xffffffff;
  for (const byte of new TextEncoder().encode(text)) crc = CRC_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}
function agentColor(name) { return AGENT_PALETTE[crc32(String(name).split(/\s+/).filter(Boolean).join(" ").toLowerCase()) % AGENT_PALETTE.length]; }
function initials(name) { return String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join(""); }
function avatar(name, cls = "") {
  if (name === "user") return `<span class="avatar user ${cls}">U</span>`;
  return `<span class="avatar ${cls}" style="--c:${agentColor(name)}">${esc(initials(name))}</span>`;
}
function displayName(name) { return name === "user" ? t("user") : name === null || name === undefined ? t("system") : name; }
function reEscape(text) { return String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }
function norm(text) { return String(text ?? "").replace(/\r\n?/g, "\n"); }
function short(text, n = 160) { text = String(text || "").replace(/\s+/g, " "); return text.length > n ? text.slice(0, n - 1) + "…" : text; }

let mentionMemo = { key: null, re: null };   // the mention regex of the last list of names (md() calls it per text run)
/** Wraps `@Full Name` mentions of known members (and `@user`) in already escaped HTML. */
function highlightMentions(html, names) {
  const list = (names || members(true).map((a) => a.name)).concat(["user"]).filter(Boolean);
  const key = list.join("\u0001");
  if (mentionMemo.key !== key) {
    const alts = Array.from(new Set(list)).sort((a, b) => b.length - a.length).map((n) => reEscape(esc(n)).replace(/\s+/g, "\\s+"));
    mentionMemo = { key, re: new RegExp(`(^|[^\\p{L}\\p{N}_&])@(${alts.join("|")})(?![\\p{L}\\p{N}_])`, "giu") };
  }
  return html.replace(mentionMemo.re, '$1<span class="mention">@$2</span>');
}
/** The work mode of the session (the snapshot's `swarm.mode`, docs/SPEC.md §22.8): "board" | "thread"; missing (an
 * older hub, no snapshot yet) is a board. */
function sessionMode(sw = S.state && S.state.swarm) { return sw && sw.mode === "thread" ? "thread" : "board"; }
function isThread() { return sessionMode() === "thread"; }
/** Task links (`#12`) and mentions in already escaped HTML; in a thread session `#12` opens post #12 (#1 and #2 alike)
 * and `c31` opens the post of comment c31 and scrolls to it. */
function decorate(html, names, mode = sessionMode()) {
  if (mode === "thread") {
    const linked = html.replace(/(^|[\s(\[,:])#(\d+)\b/g, '$1<button type="button" class="link" data-open-post="$2">#$2</button>')
      .replace(/(^|[\s(\[,:])c(\d+)\b/g, '$1<button type="button" class="link" data-open-comment="$2">c$2</button>');
    return highlightMentions(linked, names);
  }
  return highlightMentions(html.replace(/(^|[\s(\[,:])#(\d+)\b/g, '$1<button type="button" class="link" data-open-task="$2">#$2</button>'), names);
}
/** Escapes text, turns `#12` into task links (post links in a thread session) and highlights mentions. Everything except
 * the inserted markup is escaped. */
function linkify(text, names, mode = sessionMode()) { return decorate(esc(text), names, mode); }

// markdown.js: a global of the page (loaded before this script), a module in the Node tests
const MARKDOWN = typeof Markdown !== "undefined" ? Markdown : require("./markdown.js");
const HIGHLIGHT = typeof Highlight !== "undefined" ? Highlight : require("./highlight.js");   // highlight.js, the same way
const SK = typeof Skills !== "undefined" ? Skills : require("./skills.js");   // skills.js: the add form, the previews
// folders.js (the folder field's check line, the folder browser, «Сменить папку…»), the same way: its routes are the
// launcher's, at the root
const FO = typeof Folders !== "undefined" ? Folders : require("./folders.js");
FO.setup({
  t, esc, openModal, closeModal, toast: (text, isErr) => toast(text, isErr ? "err" : ""),
  request: async (path, body) => {
    try {
      return await launcherApi(path, { method: "POST", headers: { "Content-Type": "application/json" },
                                       body: JSON.stringify(body || {}) });
    } catch (e) {
      if (e && e.status) throw e;
      throw new Error(t("conn_lost"));   // (fetch's own "Failed to fetch": no answer at all)
    }
  },
});
const MD_CACHE = new Map();
const MD_CACHE_MAX = 400;      // rendered texts kept (the chat alone re-renders up to 300 messages on a refresh)
const MD_CACHE_CHARS = 50000;  // longer texts (a big .md file) are rendered every time instead of being kept
/** A text written by an agent, an external member or the user, formatted as Markdown (markdown.js: escaped, no raw
 * HTML) with the board's task links and mentions in its plain text: `<div class="md">…</div>`. */
function md(text, names, mode = sessionMode()) {
  const src = String(text ?? "");
  const list = names || members(true).map((a) => a.name);
  const key = (mode === "thread" ? "t\u0003" : "") + list.join("\u0001") + "\u0002" + src;
  let html = MD_CACHE.get(key);
  if (html !== undefined) { MD_CACHE.delete(key); MD_CACHE.set(key, html); return html; }   // most recently used last
  html = `<div class="md">${MARKDOWN.render(src, { decorate: (h) => decorate(h, list, mode) })}</div>`;
  if (src.length <= MD_CACHE_CHARS) {
    MD_CACHE.set(key, html);
    if (MD_CACHE.size > MD_CACHE_MAX) MD_CACHE.delete(MD_CACHE.keys().next().value);
  }
  return html;
}

function toast(text, kind = "", onClick = null) {
  const el = document.createElement("div");
  el.className = "toast " + kind + (onClick ? " clickable" : "");
  el.textContent = text;
  if (onClick) el.addEventListener("click", () => { el.remove(); onClick(); });
  const box = $("#toasts");
  box.appendChild(el);
  while (box.children.length > 5) box.firstElementChild.remove();
  setTimeout(() => el.remove(), kind === "err" ? 9000 : 6000);
}
// The board of one session lives under /s/{sid}/ on the launcher; a standalone swarm app serves it at /.
const BASE = typeof location === "undefined" ? "" : (location.pathname.match(/^\/s\/[a-z0-9][a-z0-9-]{0,63}(?=\/|$)/) || [""])[0];
/** The JSON object of a response body, or null. */
function responseData(body) {
  let data = null;
  try { data = JSON.parse(body); } catch (e) { /* not JSON */ }
  return data && typeof data === "object" ? data : null;
}
/** Readable text of a failed response: the JSON `error` / `result` field when there is one. */
function responseError(status, body) {
  const data = responseData(body);
  const text = data && (data.error || data.result);
  return typeof text === "string" && text ? text : `${status} ${String(body || "").slice(0, 300)}`.trim();
}
/** The error of a failed response; `earlierVersion` marks the 409 of a session made by an earlier version (docs/SPEC.md
 * §18.1), whose text is the launcher's message. */
function responseFailure(status, body) {
  const data = responseData(body);
  const err = new Error(responseError(status, body));
  err.earlierVersion = !!(data && data.earlier_version);
  err.status = status;
  return err;
}
function errText(e) { return (e && e.message) || String(e); }
async function api(path, options) {
  const resp = await fetch(path.startsWith("/api/") ? BASE + path : path, options);
  if (!resp.ok) throw responseFailure(resp.status, await resp.text());
  return resp.json();
}
/** A launcher route (/api/sessions/{sid}, /api/settings): it is not under the session's BASE. */
async function launcherApi(path, options) {
  const resp = await fetch(path, options);
  if (!resp.ok) throw responseFailure(resp.status, await resp.text());
  return resp.json();
}
/** The id of the launcher session this board belongs to; "" for a standalone swarm app. */
function sessionSid() { return BASE ? BASE.split("/").pop() : ""; }
async function post(path, body) {
  return api(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
}
async function act(tool, args, quiet = false) {
  try {
    const res = await post(`/api/act/${tool}`, args || {});
    if (!res.ok) toast(res.result, "err");
    else if (!quiet) toast(res.result);
    scheduleRefresh();
    return res;
  } catch (e) {
    const text = actError(e);
    toast(text, "err");
    return { ok: false, result: text };
  }
}
/** The text of an action that failed: a stopped session answers every action with 409 (English text from the
 * launcher), said in the UI language. A session made by an earlier version keeps the launcher's own message (it is
 * checked before the stopped answer there too). */
function actError(e) {
  if (e && e.earlierVersion) return errText(e);
  const stopped = S.state && S.state.swarm && S.state.swarm.session && S.state.swarm.session.status === "stopped";
  return stopped ? t("session_stopped") : errText(e);
}
/** {status, data} of a POST that answers in several ways (the skills import flow, skills.js runImport). */
async function apiRaw(path, body) {
  const resp = await fetch(BASE + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body || {}) });
  let data = null;
  try { data = await resp.json(); } catch (e) { data = null; }
  return { status: resp.status || (resp.ok ? 200 : 0), data: data || {} };
}
function members(includeRetired = false) {
  return (S.state?.agents || []).filter((a) => includeRetired || a.status !== "retired");
}
/** <option>s for an assignee/reviewer select. The current value is always present, even when it is a
 * retired member: otherwise the select silently shows "none" and saving the form would unassign. */
function memberOptions(selected, withUser = true, noneLabel = t("none")) {
  selected = selected || "";
  const opts = [`<option value=""${selected ? "" : " selected"}>${esc(noneLabel)}</option>`];
  const seen = new Set([""]);
  if (withUser) { opts.push(`<option value="user"${selected === "user" ? " selected" : ""}>${esc(t("user"))}</option>`); seen.add("user"); }
  for (const a of members()) {
    opts.push(`<option value="${esc(a.name)}"${selected === a.name ? " selected" : ""}>${esc(a.name)} — ${esc(a.role)}</option>`);
    seen.add(a.name);
  }
  if (!seen.has(selected)) {
    const m = members(true).find((x) => x.name === selected);
    opts.push(`<option value="${esc(selected)}" selected>${esc(selected)}${m ? ` (${esc(t("a_" + m.status))})` : ""}</option>`);
  }
  return opts.join("");
}
/** The "no reviewer" option: with independent review the board picks a reviewer when the task is completed. */
function reviewerNone() { return S.state && S.state.swarm && S.state.swarm.independent_review ? t("reviewer_auto") : t("none"); }
/** Status <option>s: "review" is only reachable through task_complete, so it is disabled unless current. */
function statusOptions(current) {
  return ALL_STATUSES.map((s) => `<option value="${s}"${s === current ? " selected" : ""}${s === "review" && current !== "review" ? " disabled" : ""}>${esc(t("s_" + s))}</option>`).join("");
}
function priorityOptions(selected) {
  return [0, 1, 2, 3].map((p) => `<option value="${p}"${Number(selected) === p ? " selected" : ""}>${esc(t("p" + p))}</option>`).join("");
}
function parseIds(text) { return String(text || "").split(/[,\s]+/).map((x) => x.replace("#", "")).filter(Boolean).map(Number).filter((n) => Number.isInteger(n)); }
function parseTags(text) { return String(text || "").split(",").map((x) => x.trim()).filter(Boolean); }
/** The crew number of a form field: null when empty, a number for digits only, else the trimmed text, sent as typed
 * (the tool or the board refuses it with its own text; nothing is turned into 0, an ordinary task, silently). The
 * board checks 0 or 2..CREW_MAX. */
function crewValue(text) { const v = String(text ?? "").trim(); return v === "" ? null : /^\d+$/.test(v) ? Number(v) : v; }
/** A crew number that makes a crew task (or a typo the board will refuse): not empty and not 0. */
function crewOn(v) { return v !== null && v !== undefined && v !== 0; }
/** Directions of the textarea: one per line, trimmed, blank lines dropped (sent as a JSON array: a plain string would
 * be split on commas by the tools' coercion). */
function parseDirections(text) { return norm(text).split("\n").map((x) => x.trim()).filter(Boolean); }
/** Shows the directions field while the crew number is on. Hiding it keeps the typed text (a number retyped through
 * an empty field loses nothing), but hidden text is neither sent (taskChanges, the create handler) nor an unsaved
 * edit (readTaskForm, modalHasUnsaved: dirsHidden). `prefix`: "n" (the create form) or "f" (the task modal). */
function syncCrewField(prefix) {
  const on = crewOn(crewValue($(`#${prefix}-crew`)?.value));
  $(`#${prefix}-dirs-field`)?.classList.toggle("hidden", !on);
}
function dirsHidden(prefix) { return !!$(`#${prefix}-dirs-field`)?.classList.contains("hidden"); }

/**
 * A timer that runs `fn` at most once per window and is never starved: a pending run is only moved
 * earlier, never later. (A plain debounce that restarts on every event never fires while a busy
 * swarm emits events faster than the delay.)
 */
function makeScheduler(fn, clock) {
  const c = clock || { setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (h) => clearTimeout(h), now: () => Date.now() };
  let timer = null;
  let due = 0;
  return function schedule(delay = 250) {
    const at = c.now() + delay;
    if (timer !== null && due <= at) return;
    if (timer !== null) c.clearTimeout(timer);
    due = at;
    timer = c.setTimeout(() => { timer = null; fn(); }, delay);
  };
}

/* ---------------------------------------------------------------- state & refresh */
const scheduleRefresh = makeScheduler(() => refresh());
let refreshSeq = 0;
async function refresh() {
  const seq = ++refreshSeq;
  try {
    const [state, inbox] = await Promise.all([api("/api/state"), api("/api/inbox")]);
    if (seq < S.appliedSeq) return; // a newer response was already applied
    S.appliedSeq = seq;
    S.state = state;
    S.userInbox = inbox.messages || [];
    if (!store("dt-lang") && state.swarm.language && S.lang !== state.swarm.language) setLang(state.swarm.language, false);
    renderAll();
    autoMarkRead();
  } catch (e) {
    if (e && e.earlierVersion) showEarlier(errText(e));
    console.error(e);
  }
}

function applyI18n() {
  document.documentElement.lang = S.lang;
  $$("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
  $$("[data-i18n-placeholder]").forEach((el) => { el.placeholder = t(el.dataset.i18nPlaceholder); });
  $$("[data-i18n-title]").forEach((el) => { el.title = t(el.dataset.i18nTitle); el.setAttribute("aria-label", el.title); });
  $("#lang-btn").textContent = S.lang.toUpperCase();
  if (!S.openFile) $("#file-path").textContent = t("select_file");
  setConnected(!!(S.ws && S.ws.readyState === 1), true);
  applyTeamLayout();
}

function setLang(lang, remember = true) {
  S.lang = lang;
  if (remember) store("dt-lang", lang);
  applyI18n();
  renderAll();
  renderFeed();
  if (S.tab === "files") { renderCrumbs(); renderFileList(); if (S.openFile) renderFileContent(); }
  if (S.chatWith) { loadMessages(); if (S.dtab === "activity") loadActivity(); }
  if (typeof tracesLangChanged === "function") tracesLangChanged();
}

function renderAll() {
  if (!S.state) return;
  applyMode();
  syncWorkspace();
  renderHeader();
  renderAgents();
  if (S.tab === "board") renderBoard();
  if (S.tab === "thread") renderThread();
  if (S.tab === "mcp") renderMcp();
  if (S.tab === "skills") renderSkills();
  if (S.tab === "triggers") renderTriggers();
  if (S.tab === "jobs") renderJobs();
  if (S.tab === "files") renderFileList();
  if (S.chatWith) renderDrawerHead();
  if (modalOpen() && $("#sk-attach-list")) renderAttachList();   // (what is attached changed meanwhile)
  // the open task's subtasks and crew line come from the snapshot (a subtask's change carries no event of the parent)
  if (S.openTaskId && S.taskBase) renderTaskSubtasks(S.taskBase);
}

/* ---------------------------------------------------------------- header */
/** «Пауза» / «Продолжить» (docs/SPEC.md §18.4): a pause is quiet (the banner says it, and with jobs running the
 * u_paused_jobs notice comes as a toast; the English result would repeat it), a refusal and a resume are toasted. */
function togglePause() {
  const pause = !(S.state && S.state.swarm.paused);
  return act("swarm_control", { action: pause ? "pause" : "resume" }, pause);
}

/** The wrap-up toggle: on (the team finishes with what it has, no new background jobs) or back off. */
function toggleWrapUp() {
  if (!S.state) return undefined;
  return act("swarm_control", { wrap_up: !S.state.swarm.wrap_up });
}

/** The member's question that holds the swarm (send_message pause_swarm): {asker, message_id, since, text}, else
 * null. The user's next message to the asker (or to all) answers it; Resume goes on without an answer. */
function pendingQuestion(sw = S.state && S.state.swarm) {
  return sw && sw.paused && sw.pause_reason === "question" && sw.question && sw.question.asker ? sw.question : null;
}

function renderHeader() {
  const sw = S.state.swarm;
  const session = sw.session || null;
  const title = (session && session.title) || sw.name;
  $("#swarm-name").textContent = title;
  document.title = `DreamTeam — ${title}`;
  $("#back-link").classList.toggle("hidden", !BASE);
  $("#stopped-banner").classList.toggle("hidden", !(session && session.status === "stopped"));
  const goal = sw.goal;
  // a session created without starting keeps its goal until the first start: show it, marked as such
  const pendingGoal = !goal && session && session.pending_goal ? session.pending_goal : null;
  const shown = goal || pendingGoal;
  $("#stopped-banner span").textContent = t(pendingGoal ? "session_not_started" : "session_stopped");
  $("#goal-title").textContent = shown ? shown.title : t("no_goal");
  $("#goal-btn").title = shown ? shown.title + (shown.description ? "\n\n" + shown.description : "") +
    (pendingGoal ? "\n\n" + t("goal_pending_hint") : "") : t("no_goal");
  const gs = $("#goal-status");
  // a thread session adds #1's count («2/5 за, нужно 3»)
  const vote = goal && isThread() ? S.state.goal_vote : null;
  gs.textContent = (goal ? (goal.status === "done" ? t("goal_done") : t("goal_active")) : pendingGoal ? t("goal_pending") : "")
    + (vote ? " · " + goalVoteShort(vote) : "");
  gs.className = "badge" + (goal && goal.status === "done" ? " done" : "") + (pendingGoal ? " warn" : "") + (vote ? " vote" : "");
  gs.classList.toggle("hidden", !shown);
  const limit = sw.limits.max_cost_usd;
  $("#budget-text").textContent = `$${(sw.spent_usd || 0).toFixed(2)}` + (limit > 0 ? ` / $${limit.toFixed(2)}` : " / ∞");
  const pct = limit > 0 ? Math.min(100, (sw.spent_usd / limit) * 100) : 0;
  const bar = $("#budget-bar");
  bar.style.width = pct + "%";
  bar.className = pct >= 100 ? "err" : pct >= 80 ? "warn" : "";
  // what max_agents counts: the AI agents (members who joined through MCP do not count)
  const counted = sw.agent_count ?? members().filter((a) => a.kind === "llm").length;
  $("#agents-count").textContent = `${counted} / ${sw.limits.max_agents}`;
  // [swarm] network = "off" (docs/SPEC.md §7.2): a badge, its title what the isolation really is on this machine
  const net = sw.network || {};
  const netBadge = $("#net-badge");
  if (netBadge) {
    netBadge.classList.toggle("hidden", net.mode !== "off");
    netBadge.textContent = net.mode === "off" ? t("net_badge") : "";
    netBadge.title = net.mode === "off" ? networkHint(net.isolation) : "";
  }
  // a member's question to the user holds the swarm (send_message pause_swarm): Resume goes on without an answer.
  // The banner says so at every width (no tooltip on a touch screen, no label on a phone); the label stays short
  // for the bar
  const question = pendingQuestion(sw);
  const pause = $("#pause-btn");
  const pauseLabel = sw.paused ? t("resume") : t("pause");
  setHtml(pause, `<span aria-hidden="true">${sw.paused ? '<i class="ic ic-play"></i>' : '<i class="ic ic-pause"></i>'}</span><span class="btn-label">${esc(pauseLabel)}</span>`);
  pause.title = question ? t("resume_no_answer") : sw.paused ? t("resume") : t("pause");
  pause.classList.toggle("primary", !!sw.paused);
  // the banner names the asker and opens its chat (onDocumentClick); not paused, a clarify planner that waits for the
  // user's answers about the goal gets a quiet one (the others wait for its plan: docs/SPEC.md §3 "Clarify mode")
  const waiting = !sw.paused && sw.clarify_wait && sw.clarify_wait.name ? sw.clarify_wait : null;
  const asker = question ? question.asker : waiting ? waiting.name : "";
  const banner = $("#paused-banner");
  banner.classList.toggle("hidden", !sw.paused && !waiting);
  banner.classList.toggle("question", !!question);
  banner.classList.toggle("quiet", !!waiting);
  banner.textContent = question ? t("paused_question", { name: question.asker, id: question.message_id })
    : waiting ? t(isThread() ? "clarify_wait_thread" : "clarify_wait", { name: waiting.name })
    : sw.paused ? `${t("paused")}${sw.pause_reason ? ": " + tv("reason_", sw.pause_reason) : ""}` : "";
  if (asker) banner.dataset.asker = asker;
  else delete banner.dataset.asker;
  // a button for the keyboard too (onKeydown)
  if (asker) { banner.setAttribute?.("role", "button"); banner.tabIndex = 0; }
  else { banner.removeAttribute?.("role"); banner.removeAttribute?.("tabindex"); }
  // the user's wrap-up mode: a toggle next to Pause (pressed while on) and a line under the header
  const wrapping = !!sw.wrap_up;
  const wrap = $("#wrap-btn");
  setHtml(wrap, `<span aria-hidden="true"><i class="ic ic-check"></i></span><span class="btn-label">${esc(t("wrap_up"))}</span>`);
  wrap.title = wrapping ? t("wrap_up_on_hint") : t("wrap_up_hint");
  wrap.classList.toggle("on", wrapping);
  wrap.setAttribute("aria-pressed", String(wrapping));
  const wrapBanner = $("#wrapup-banner");
  wrapBanner.classList.toggle("hidden", !wrapping);
  wrapBanner.textContent = wrapping ? t("wrap_up_banner") : "";
  const mcpUrl = sw.mcp_url || `${location.origin}${BASE}/mcp`;
  // a hub that asks for its token (the Docker sandbox, or DREAMTEAM_HUB_TOKEN): the header, with a placeholder
  const mcpHeader = sw.mcp_token ? ` --header "Authorization: Bearer &lt;token&gt;"` : "";
  const mcpNote = sw.mcp_token ? `<br>${esc(t("mcp_token_hint"))}` : "";
  setHtml($("#mcp-hint"), `${esc(t("mcp_hint"))}<br><code id="mcp-cmd" title="${esc(t("copy_hint"))}">claude mcp add --transport http dreamteam ${esc(mcpUrl)}${mcpHeader}</code>${mcpNote}`);
  const pending = (S.state.mcp || []).filter((s) => s.status === "pending").length;
  const mcpBadge = $("#mcp-badge");
  mcpBadge.textContent = pending || "";
  mcpBadge.classList.toggle("hidden", !pending);
  const proposals = (S.state.skills || []).filter((s) => s.library === "pending").length;   // waiting for the user
  const skBadge = $("#skills-badge");
  skBadge.textContent = proposals || "";
  skBadge.classList.toggle("hidden", !proposals);
  const triggers = (S.state.triggers || []).length;
  const trBadge = $("#triggers-badge");
  trBadge.textContent = triggers || "";
  trBadge.classList.toggle("hidden", !triggers);
  const jobs = runningJobs().length;
  const jobsBadge = $("#jobs-badge");
  jobsBadge.textContent = jobs || "";
  jobsBadge.classList.toggle("hidden", !jobs);
  const unread = S.userInbox.filter((m) => !m.read).length;
  const teamBadge = $("#team-unread");
  teamBadge.textContent = unread || "";
  teamBadge.classList.toggle("hidden", !unread);
  // the folder the session works in: a missing one (deleted, unplugged drive) is said at the top of every tab
  const ws = sw.workspace || null;
  const missing = workspaceMissing(ws);
  const wsBanner = $("#workspace-banner");
  wsBanner.classList.toggle("hidden", !missing);
  setHtml(wsBanner, !missing ? ""
    : canChangeFolder() ? `${esc(t("ws_missing", { path: ws.path }))} ${changeFolderButton()}`
      : esc(t("ws_missing_back", { path: ws.path })));
  const filesTab = $('#tabs > button[data-tab="files"]');
  if (filesTab) filesTab.title = ws && ws.path ? `${t("ws_folder")}: ${ws.path}` : "";
  setHtml($("#workspace-info"), workspaceHtml(ws));
}

/* ---------------------------------------------------------------- session folder */
/** "default" (the session's own workspace/), "adopted" (an existing folder, e.g. the user's project) or
 * "moved" (a folder the session was moved to with /cd); null when the state has no `swarm.workspace`. */
function workspaceKind(ws) {
  if (!ws || typeof ws !== "object" || !ws.path) return null;
  return ws.default ? "default" : ws.adopted ? "adopted" : "moved";
}
/** A folder outside the session that does not exist (its own folder is created on demand: never missing). */
function workspaceMissing(ws) { return !!(workspaceKind(ws) && !ws.default && !ws.exists); }
/** The head of the Files tab: the absolute path of the session folder (click to copy), what kind it is and
 * «Сменить папку…» (a missing folder is explained by the banner above the tabs). */
function workspaceHtml(ws) {
  const kind = workspaceKind(ws);
  if (!kind) return "";
  const missing = workspaceMissing(ws);
  const label = missing ? t("ws_missing_badge") : t("ws_" + kind);
  return `<span class="ws-label"><i class="ic ic-folder"></i>${esc(t("ws_folder"))}</span>`
    + `<span class="badge${missing ? " err" : kind === "default" ? " plain" : ""}" title="${esc(t("ws_" + kind + "_hint"))}">${esc(label)}</span>`
    + `<code class="ws-path" id="ws-path" title="${esc(t("copy_hint"))}">${esc(ws.path)}</code>`
    + (canChangeFolder() ? changeFolderButton() : "");
}
/** «Сменить папку…» is the launcher's: not on a standalone `dreamteam run` board (no launcher session), not for the
 * legacy main (its folder never changes) nor a session made by an earlier version (its move is refused). */
function canChangeFolder() {
  const sid = sessionSid();
  return !!sid && sid !== "main" && !S.earlier;
}
function changeFolderButton() {
  return `<button class="link ws-cd" type="button" data-cd="${esc(sessionSid())}">${esc(t("cf_button"))}</button>`;
}
/** The change dialog (folders.js) of this board's session; after a move the board refreshes (a running session
 * restarts: its socket reconnects), and the Files tab starts again from the new folder (syncWorkspace). */
function changeFolderModal() {
  const sw = (S.state && S.state.swarm) || {};
  const session = sw.session || {};
  if (!canChangeFolder()) return null;
  return FO.changeDialog({ sid: sessionSid(), title: session.title || sessionSid(), workspace: sw.workspace,
                           running: session.status === "running", onDone: () => scheduleRefresh() });
}
/** After /cd (or the folder coming back) the Files tab starts again from the root of the new folder. */
function syncWorkspace() {
  const ws = S.state && S.state.swarm ? S.state.swarm.workspace : null;
  const key = ws ? `${ws.path}\n${ws.exists}` : "";
  if (S.workspaceKey === undefined || S.workspaceKey === key) { S.workspaceKey = key; return; }
  S.workspaceKey = key;
  S.fileDir = "."; S.fileEntries = []; S.openFile = null; S.fileText = "";
  $("#file-path").textContent = t("select_file");
  renderFileContent();
  if (S.tab === "files") openDir(".");
}

/* ---------------------------------------------------------------- board */
function taskMatches(task) {
  if (!S.search) return true;
  const hay = [task.title, task.goal, task.description, task.assignee, (task.tags || []).join(" "), "#" + task.id].join(" ").toLowerCase();
  return hay.includes(S.search.toLowerCase());
}
function columnOf(task) { return task.status === "failed" || task.status === "cancelled" ? "closed" : task.status; }
/** What dropping `task` on column `col` does: null (nothing), {error: i18n key}, {review: true} (approve),
 * {open: true} (open the card: returning a task needs a reason) or {status}. */
function dropAction(task, col) {
  if (!task || !COLUMNS.includes(col) || columnOf(task) === col) return null;
  if (col === "review") return { error: "review_drop" };
  if (task.status === "review" && col === "done") return { review: true };
  if (task.status === "review" && col !== "closed") return { open: true };
  return { status: col === "closed" ? "cancelled" : col };
}
/** The question before a terminal status is set on an open parent with open subtasks (docs/SPEC.md §18.4
 * "Subtasks" and §4.2 "Leaving and closing"): its open direct subtasks and what happens to them — todo ones without
 * an assignee are cancelled with it; the others stay open and their holders are told (the user's own are named
 * apart; an open one with no assignee tells nobody). null when there is nothing to ask. One text for moveTask,
 * saveTask and the modal's «Принять» (an approval makes the task done). */
function closeQuestion(task, status) {
  if (!task || !TERMINAL_STATUSES.has(status) || !OPEN_STATUSES.has(task.status)) return null;
  const open = ((S.state && S.state.tasks) || []).filter((x) => x && x.parent_id === task.id && OPEN_STATUSES.has(x.status))
    .sort((a, b) => Number(a.id) - Number(b.id));
  if (!open.length) return null;
  const ids = (list) => list.map((x) => "#" + Number(x.id)).join(", ");
  const cancelled = open.filter((x) => x.status === "todo" && !x.assignee);
  const rest = open.filter((x) => !cancelled.includes(x));
  const told = rest.filter((x) => x.assignee && x.assignee !== "user");
  const yours = rest.filter((x) => x.assignee === "user");
  const left = rest.filter((x) => !x.assignee);   // nobody to tell
  const part = (key, list) => (list.length ? t(key, { ids: ids(list) }) : "");
  const fate = part("close_fate_cancel", cancelled) + part("close_fate_told", told) + part("close_fate_yours", yours)
    + part("close_fate_open", left);
  return t(Number(task.crew) >= 2 ? "close_open_directions" : "close_open_subtasks", { id: Number(task.id), ids: ids(open), fate });
}

/** The board's cards and their stacks (docs/SPEC.md §18.4 "Subtasks"); the one place of this rule — the TUI's
 * board (§4.2 "Surfaces": a subtask is its own line only where the web shows it as its own card) twins it, and
 * both are pinned by tests/helpers/stacks.py. A task is a card when it has no parent, its parent is missing from
 * the snapshot, or it is open while its parent is terminal (open work never hides in «done»; it leaves its
 * ancestors' stacks with its own subtree). Every other task is a row of the stack of the card above it:
 * depth-first by id, `level` 0 for a direct subtask of the card, each task once even when parent_id loops. A task
 * no card reaches (it hangs under a parent_id loop with no root) is in the stack of a card made of the loop's
 * lowest id. -> [{task, rows: [{task, level}], direct: [task]}] in task-id order; `direct` = the level-0 rows. */
function boardCards(tasks) {
  const list = (Array.isArray(tasks) ? tasks : []).filter((x) => x && typeof x === "object")
    .sort((a, b) => Number(a.id) - Number(b.id));
  const byId = new Map(list.map((x) => [x.id, x]));
  const kids = new Map();   // parent id -> its children in id order (only parents in the snapshot)
  for (const x of list) {
    if (x.parent_id === null || x.parent_id === undefined || !byId.has(x.parent_id)) continue;
    if (!kids.has(x.parent_id)) kids.set(x.parent_id, []);
    kids.get(x.parent_id).push(x);
  }
  const isCard = (x) => x.parent_id === null || x.parent_id === undefined || !byId.has(x.parent_id)
    || (OPEN_STATUSES.has(x.status) && TERMINAL_STATUSES.has(byId.get(x.parent_id).status));
  const placed = new Set();
  const cards = [];
  const build = (root) => {
    placed.add(root.id);
    const rows = [];
    const todo = (kids.get(root.id) || []).map((k) => [k, 0]).reverse();   // an explicit stack: no recursion depth
    while (todo.length) {
      const [x, level] = todo.pop();
      if (placed.has(x.id) || isCard(x)) continue;
      placed.add(x.id);
      rows.push({ task: x, level });
      const children = kids.get(x.id) || [];
      for (let i = children.length - 1; i >= 0; i--) todo.push([children[i], level + 1]);
    }
    cards.push({ task: root, rows, direct: rows.filter((r) => r.level === 0).map((r) => r.task) });
  };
  for (const x of list) if (isCard(x)) build(x);
  for (const x of list) {
    if (placed.has(x.id)) continue;
    // no card reaches x: its parents lead into a parent_id loop; the card starts at the loop's lowest id
    const seen = new Set();
    let y = x;
    while (y && !seen.has(y.id)) { seen.add(y.id); y = byId.get(y.parent_id); }
    let root = y || x;
    // around the loop back to y, by id: with two tasks of one id, y may be the one byId does not hold
    const walked = new Set([root.id]);
    for (let z = byId.get(root.parent_id); z && !walked.has(z.id); z = byId.get(z.parent_id)) {
      walked.add(z.id);
      if (Number(z.id) < Number(root.id)) root = z;
    }
    build(root);
  }
  return cards.sort((a, b) => Number(a.task.id) - Number(b.task.id));
}

/** The cards a search shows: a card when it or one of its stack rows matches (taskMatches). A card shown for a row
 * is `forced` open (S.expanded untouched) unless the user closed it under this search (S.unforced); `matches` = the
 * ids of the matching rows. Without a search: every card, none forced, no matches. */
function visibleCards(cards) {
  if (!S.search) return cards.map((c) => ({ ...c, forced: false, matches: new Set() }));
  const shown = [];
  for (const c of cards) {
    const matches = new Set(c.rows.filter((r) => taskMatches(r.task)).map((r) => Number(r.task.id)));
    if (!matches.size && !taskMatches(c.task)) continue;
    shown.push({ ...c, forced: matches.size > 0 && !S.unforced.has(Number(c.task.id)), matches });
  }
  return shown;
}

/** The crew chip: the users icon and `working/crew`, its tooltip «Групповая задача: работают 2 из 3»; "" for an
 * ordinary task. */
function crewChipHtml(task) {
  const n = Number(task && task.crew) || 0;
  if (!Number.isInteger(n) || n < 2) return "";
  const m = Array.isArray(task.crew_working) ? task.crew_working.length : 0;
  return `<span class="chip plain crew-chip" title="${esc(t("crew_chip", { m, n }))}"><i class="ic ic-users" aria-hidden="true"></i>${m}/${n}</span>`;
}
/** A status as a class name and a colour variable: nothing unknown reaches either (an unknown one reads as todo). */
function statusKey(status) { return ALL_STATUSES.includes(status) ? status : "todo"; }
function dotHtml(status) {
  const s = statusKey(status);
  return `<span class="sdot ${s}" style="--dc:var(--c-${s})" aria-hidden="true"></span>`;
}
/** The toggle in a parent card's meta row: one dot per direct subtask in its stack (id order, status colour, up to
 * STACK_DOTS, then +N), done/total, a chevron. */
function stackToggleHtml(card, open) {
  const total = card.direct.length;
  const done = card.direct.filter((x) => x.status === "done").length;
  const label = t("stack_toggle", { done, total });
  const dots = card.direct.slice(0, STACK_DOTS).map((x) => dotHtml(x.status)).join("");
  const more = total > STACK_DOTS ? `<span class="stack-more" aria-hidden="true">+${total - STACK_DOTS}</span>` : "";
  return `<button type="button" class="stack-toggle" data-stack-toggle="${Number(card.task.id)}" aria-expanded="${!!open}" title="${esc(label)}" aria-label="${esc(label)}">${dots}${more}<span class="stack-count">${done}/${total}</span><i class="ic ic-chevron" aria-hidden="true"></i></button>`;
}
/** One row of an open stack: dot, #id, title, the assignee's avatar, the eye while in review, the crew chip. A
 * button with data-open-task: onDocumentClick opens that subtask, the card's own click handler skips it. */
function stackRowHtml(row, match) {
  const task = row.task;
  const id = Number(task.id);
  const lvl = Math.max(0, Math.trunc(Number(row.level) || 0));
  const status = statusKey(task.status);
  const label = `#${id} ${task.title ?? ""} · ${t("s_" + status)}` + (task.assignee ? ` · ${displayName(task.assignee)}` : "");
  return `<button type="button" class="stack-row${match ? " match" : ""}" style="--lvl:${lvl}" data-open-task="${id}" title="${esc(label)}" aria-label="${esc(label)}">`
    + `${dotHtml(status)}<span class="card-id">#${id}</span><span class="stack-title">${esc(task.title)}</span>`
    + `${task.assignee ? avatar(task.assignee, "xs") : ""}${status === "review" ? '<i class="ic ic-eye" aria-hidden="true"></i>' : ""}${crewChipHtml(task)}</button>`;
}

/** The board's cards as shown (search applied) and their tasks. */
function boardView() {
  const cards = visibleCards(boardCards((S.state && S.state.tasks) || []));
  const html = COLUMNS.map((col) => {
    const items = cards.filter((c) => columnOf(c.task) === col)
      .sort((x, y) => { const a = x.task, b = y.task; return (col === "done" || col === "closed") ? b.updated_at - a.updated_at : (b.priority - a.priority) || (a.id - b.id); });
    return `<div class="column${items.length ? "" : " is-empty"}" data-col="${col}">
      <div class="column-head"><span class="dot" style="background:var(--c-${col === "closed" ? "failed" : col})"></span>${esc(t("s_" + col))}<span class="count">${items.length}</span></div>
      <div class="column-body">${items.map((c) => cardHtml(c.task, c)).join("") || `<div class="empty">${esc(t("empty"))}</div>`}</div>
    </div>`;
  }).join("");
  return { html, tasks: cards.map((c) => c.task) };
}
function boardHtml() { return boardView().html; }

/** The selector of the board element that has the keyboard focus (a card, a stack toggle or a stack row), to give
 * it the focus back after a live re-render replaced it; null when the focus is elsewhere. */
function boardFocusKey(board = $("#board")) {
  const active = globalThis.document && document.activeElement;
  if (!active || !board || typeof board.contains !== "function" || !board.contains(active) || typeof active.closest !== "function") return null;
  const toggle = active.closest("[data-stack-toggle]");
  if (toggle) return `[data-stack-toggle="${Number(toggle.dataset.stackToggle)}"]`;
  const card = active.closest(".card");
  if (!card) return null;
  const row = active.closest("[data-open-task]");
  if (row) return `.card[data-id="${Number(card.dataset.id)}"] [data-open-task="${Number(row.dataset.openTask)}"]`;
  return `.card[data-id="${Number(card.dataset.id)}"]`;
}

function renderBoard() {
  if (S.dragging && Date.now() - S.dragging.since < 30000) { S.boardDirty = true; return; }
  const board = $("#board");
  const view = boardView();
  if (board._html === view.html) return; // nothing changed: keep the DOM (hover, focus, scroll) as it is
  const focus = boardFocusKey(board);
  const scrolls = {};
  $$(".column", board).forEach((c) => { scrolls[c.dataset.col] = $(".column-body", c).scrollTop; });
  setHtml(board, view.html);
  $$(".column", board).forEach((c) => { if (scrolls[c.dataset.col]) $(".column-body", c).scrollTop = scrolls[c.dataset.col]; });
  board.style.setProperty("--cols", boardColumns(view.tasks));
  if (focus) $(focus, board)?.focus?.({ preventScroll: true });
}

/** Grid columns of the board: empty columns get less room so the cards have more. */
function boardColumns(tasks) {
  const used = new Set(tasks.map(columnOf));
  return COLUMNS.map((c) => (used.has(c) ? "minmax(140px, 1fr)" : "minmax(110px, .6fr)")).join(" ");
}

/** A card of the board; `card` (boardCards / visibleCards) brings its stack of subtasks: the strips, the toggle and,
 * while open, the rows. A card with a stack is a `group` (a `button` role would make the toggle and the rows
 * presentational); without one it stays a `button`. */
function cardHtml(task, card) {
  card = card && typeof card === "object" && Array.isArray(card.rows) ? card : EMPTY_CARD;
  const hasStack = card.rows.length > 0;
  // a stack the user closed under this search stays closed, also one the user had opened before (S.unforced wins)
  const open = hasStack && !S.unforced.has(Number(task.id)) && (S.expanded.has(Number(task.id)) || !!card.forced);
  const matches = card.matches instanceof Set ? card.matches : EMPTY_CARD.matches;
  const blocked = (task.blocked_by || []).length && task.status === "todo"
    ? `<span class="blocked"><i class="ic ic-blocked"></i>${esc(t("blocked_by"))} ${task.blocked_by.map((b) => "#" + Number(b)).join(", ")}</span>` : "";
  const assignee = task.assignee ? `<span class="chip">${avatar(task.assignee, "sm")}${esc(displayName(task.assignee))}</span>` : "";
  const tags = (task.tags || []).map((g) => `<span class="tag">${esc(g)}</span>`).join("");
  const comments = task.comments ? `<span class="chip plain"><i class="ic ic-chat"></i>${Number(task.comments)}</span>` : "";
  // the user's review: of the card's own task or of a subtask anywhere in its stack; the card's own review by another
  // member keeps the chip naming its reviewer next to that badge
  const userReview = (task.status === "review" && task.reviewer === "user")
    || card.rows.some((r) => r.task.status === "review" && r.task.reviewer === "user");
  const review = (userReview ? `<span class="badge warn"><i class="ic ic-eye"></i>${esc(t("review_you"))}</span>` : "")
    + (task.status === "review" && task.reviewer && task.reviewer !== "user" ? `<span class="chip plain"><i class="ic ic-eye"></i>${esc(displayName(task.reviewer))}</span>` : "");
  const failed = task.status === "failed" ? `<span class="badge err">${esc(t("s_failed"))}</span>` : task.status === "cancelled" ? `<span class="badge st-cancelled">${esc(t("s_cancelled"))}</span>` : "";
  const prio = Math.max(0, Math.min(3, Number(task.priority) || 0));
  const role = hasStack ? `role="group" aria-label="${esc(`#${Number(task.id)} ${task.title ?? ""}`)}"` : 'role="button"';
  const stack = open ? `<div class="stack">${card.rows.map((r) => stackRowHtml(r, matches.has(Number(r.task.id)))).join("")}</div>` : "";
  return `<div class="card p${prio}${hasStack ? " has-stack" : ""}${open ? " expanded" : ""}" draggable="true" tabindex="0" ${role} data-id="${Number(task.id)}" title="${esc(t("p" + prio))}">
    <div class="card-top"><span class="card-id">#${Number(task.id)}</span><span class="card-title">${esc(task.title)}</span></div>
    ${task.goal ? `<div class="card-goal"><i class="ic ic-goal"></i>${esc(task.goal)}</div>` : ""}
    <div class="card-meta">${assignee}${crewChipHtml(task)}${review}${comments}${tags}${blocked}${failed}${hasStack ? stackToggleHtml(card, open) : ""}</div>${stack}
  </div>`;
}

/** Opens or closes a parent's stack as it is shown: a stack a search opened (one of its rows matches) is closed for
 * as long as that search holds (S.unforced), without touching the parents the user had open before the search
 * (S.preSearch); one the user opened under the search leaves S.expanded when closed. */
function toggleStack(id) {
  id = Number(id);
  const card = visibleCards(boardCards((S.state && S.state.tasks) || [])).find((c) => Number(c.task.id) === id);
  const searched = !!(card && card.matches && card.matches.size);
  if (!S.unforced.has(id) && (S.expanded.has(id) || !!(card && card.forced))) {
    if (searched) S.unforced.add(id);
    if (!searched || !S.preSearch.has(id)) S.expanded.delete(id);
  } else {
    S.expanded.add(id);
    S.unforced.delete(id);
  }
  renderBoard();
}
/** The board's filter: a new search text opens again the stacks the user closed under the previous one; a search
 * that begins notes the stacks the user has open (S.preSearch). */
function onSearchInput(e) {
  const search = String(e.target.value || "").trim();
  // a thread session filters the feed's rows; the board's stack state is not used there
  if (isThread()) { S.search = search; if (S.tab === "thread") renderThreadFeed(); return; }
  if (search && !S.search) S.preSearch = new Set(S.expanded);
  if (search !== S.search) S.unforced.clear();
  S.search = search;
  if (S.tab === "board") renderBoard();
}
// the board's own handlers: the toggle and the stack's rows are buttons of their own inside a card, so a click,
// a key or a drag that begins on them is not the card's
function onBoardClick(e) {
  const toggle = e.target.closest("[data-stack-toggle]");
  if (toggle) { toggleStack(Number(toggle.dataset.stackToggle)); return; }
  const card = e.target.closest(".card");
  // a stack row (data-open-task) opens its subtask through onDocumentClick, as task links do
  if (card && !e.target.closest("[data-open-task]")) openTask(Number(card.dataset.id));
}
function onBoardKeydown(e) {
  if (e.target.closest(".stack-toggle, .stack")) return;   // a native button: Enter / Space is its own click
  const card = e.target.closest(".card");
  if (card && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openTask(Number(card.dataset.id)); }
}
function onBoardPointerdown(e) { S.noDrag = !!e.target.closest(".stack-toggle, .stack"); }
function onBoardDragstart(e) {
  if (S.noDrag) { e.preventDefault(); S.noDrag = false; return; }   // rows are not draggable (dragstart's target is the card)
  const card = e.target.closest(".card");
  if (!card) return;
  S.dragging = { id: Number(card.dataset.id), since: Date.now() };
  e.dataTransfer.setData(DND_TYPE, card.dataset.id);
  e.dataTransfer.setData("text/plain", "#" + card.dataset.id);
  e.dataTransfer.effectAllowed = "move";
  card.classList.add("dragging");
}

function wireBoard() {
  const board = $("#board");
  board.addEventListener("click", onBoardClick);
  board.addEventListener("keydown", onBoardKeydown);
  board.addEventListener("pointerdown", onBoardPointerdown);
  board.addEventListener("dragstart", onBoardDragstart);
  board.addEventListener("dragend", () => {
    S.dragging = null;
    $$(".column.drop, .card.dragging", board).forEach((el) => el.classList.remove("drop", "dragging"));
    if (S.boardDirty) { S.boardDirty = false; renderBoard(); }
  });
  board.addEventListener("dragover", (e) => {
    const col = e.target.closest(".column");
    if (!col || !Array.from(e.dataTransfer.types || []).includes(DND_TYPE)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    $$(".column.drop", board).forEach((c) => { if (c !== col) c.classList.remove("drop"); });
    col.classList.add("drop");
  });
  board.addEventListener("dragleave", (e) => {
    const col = e.target.closest(".column");
    if (col && !col.contains(e.relatedTarget)) col.classList.remove("drop");
  });
  board.addEventListener("drop", (e) => {
    const col = e.target.closest(".column");
    if (!col) return;
    e.preventDefault();
    col.classList.remove("drop");
    const id = Number(e.dataTransfer.getData(DND_TYPE));
    if (!id) return;
    moveTask(id, col.dataset.col);
  });
}

function moveTask(id, col) {
  const task = (S.state.tasks || []).find((x) => x.id === id);
  const action = dropAction(task, col);
  if (!action) return;
  if (action.error) { toast(t(action.error), "err"); return; }
  // a terminal status on a parent with open subtasks asks first (a review card dropped on «done» is approved: done)
  const question = action.open ? null : closeQuestion(task, action.review ? "done" : action.status);
  if (question && !confirm(question)) return;
  if (action.review) { act("task_review", { task_id: id, approve: true }, true); return; }
  if (action.open) { openTask(id).then(() => { $("#review-comment")?.focus(); toast(t("review_reason")); }); return; }
  act("task_update", { task_id: id, status: action.status }, true);
}

/* ---------------------------------------------------------------- agents sidebar */
function unreadFrom(name) { return S.userInbox.filter((m) => !m.read && m.sender === name).length; }

function renderAgents() {
  const list = members(true).sort((a, b) => (a.status === "retired") - (b.status === "retired"));
  setHtml($("#agent-list"), list.map((a) => {
    const unread = unreadFrom(a.name);
    const tasks = (a.open_tasks || []).map((id) => "#" + Number(id)).join(", ");
    const status = t("a_" + a.status);
    const jobs = Number(a.jobs) || 0;   // its running background jobs: ⚙N (a member asleep while they work)
    const tip = `${a.name} — ${a.role} · ${status}${tasks ? " · " + tasks : ""}${jobs ? " · " + t("agent_jobs", { n: jobs }) : ""}`;
    const mark = jobs ? `<span class="jobs-mark">⚙${jobs}</span> ` : "";
    const own = roleSkillsOf(a.role);   // the skills its role lists: marked as its own in its index
    const skills = own.length ? ` <span class="skills-mark" title="${esc(t("sk_role_skills") + " " + own.join(", "))}"><i class="ic ic-skill"></i>${own.length}</span>` : "";
    return `<button type="button" class="agent ${a.status === "retired" ? "retired" : ""}${S.chatWith === a.name ? " active" : ""}" data-agent="${esc(a.name)}" title="${esc(tip)}">
      <span class="avatar-wrap">${avatar(a.name)}<span class="status-dot ${esc(a.status)}"></span></span>
      <span class="agent-info"><span class="agent-name">${esc(a.name)}</span><span class="agent-role">${esc(a.role)}${a.kind === "external" ? " · MCP" : ""}${skills}</span></span>
      <span class="agent-side"><span>${esc(status)}</span><span>${mark}${esc(tasks)} $${(a.cost_usd || 0).toFixed(2)}</span></span>
      ${unread ? `<span class="unread">${unread}</span>` : ""}
    </button>`;
  }).join(""));
}

function isNarrow() { return typeof window !== "undefined" && window.matchMedia && window.matchMedia(NARROW_QUERY).matches; }
function applyTeamLayout() {
  const pref = store("dt-team");
  const rail = pref ? pref === "rail" : !!(window.matchMedia && window.matchMedia(RAIL_QUERY).matches);
  document.body.classList.toggle("team-rail", rail);
  const btn = $("#team-toggle");
  btn.textContent = rail ? "«" : "»";
  btn.title = t(rail ? "expand_team" : "collapse_team");
  btn.setAttribute("aria-label", btn.title);
}
function toggleTeamOverlay(open) {
  document.body.classList.toggle("team-open", open === undefined ? !document.body.classList.contains("team-open") : open);
}

/* ---------------------------------------------------------------- drawer (chat + activity) */
function renderDrawerHead() {
  const name = S.chatWith;
  if (!name) return;
  let html;
  const a = members(true).find((x) => x.name === name);
  if (name === "all") {
    html = `<span class="avatar all">∗</span><div class="drawer-who"><b>${esc(t("everyone"))}</b><div class="sub">${esc(t("broadcast_hint"))}</div></div>`;
  } else if (!a) {
    html = `${avatar(name)}<div class="drawer-who"><b>${esc(displayName(name))}</b></div>`;
  } else {
    html = `${avatar(a.name)}<div class="drawer-who"><b>${esc(a.name)}</b>
      <div class="sub">${esc(a.role)} · <span class="status-dot ${esc(a.status)}"></span> ${esc(t("a_" + a.status))} · ${esc(a.model || a.kind)} · $${(a.cost_usd || 0).toFixed(3)}</div>${skillChipsHtml(roleSkillsOf(a.role))}</div>
      <button class="btn small" type="button" data-traces="${esc(a.name)}"><i class="ic ic-pulse"></i>${esc(t("traces"))}</button>
      ${a.status !== "retired" ? `<button class="btn small danger" type="button" data-retire="${esc(a.name)}">${esc(t("retire"))}</button>` : ""}`;
  }
  setHtml($("#drawer-title"), html);
  // the member's running background jobs, each with a stop button
  const jobs = a ? runningJobs(a.name) : [];
  const jobsBox = $("#drawer-jobs");
  setHtml(jobsBox, jobs.map((j) => `<div class="drawer-job"><span class="job-label">⚙ ${esc(jobLabel(j))}</span>
    <code title="${esc(j.command)}">${esc(short(j.command, 90))}</code><span class="muted">${esc(fmtDur(nowSeconds() - j.started_at))}</span>
    <button class="btn small danger" type="button" data-job-stop="${Number(j.id)}">${esc(t("job_stop"))}</button></div>`).join(""));
  jobsBox.classList.toggle("hidden", !jobs.length);
  // a thread session: the member's subscriptions, read-only (no tool changes another member's rows, §22.2)
  const subs = a && isThread() && Array.isArray(a.subscriptions) ? a.subscriptions : [];
  const subsBox = $("#drawer-subs");
  if (subsBox) {
    setHtml(subsBox, subs.length ? `<div class="drawer-subs-title">${esc(t("th_subs"))}</div>${subs.map(subscriptionHtml).join("")}` : "");
    subsBox.classList.toggle("hidden", !subs.length);
  }
  const retired = !!a && a.status === "retired";
  const box = $("#composer-text");
  box.disabled = retired;
  box.placeholder = retired ? t("retired_chat") : t("type_message");
  $("#composer button[type=submit]").disabled = retired;
  // the chat with the member whose question holds the swarm (or with everyone): the next message is the answer
  const question = pendingQuestion();
  const answers = !!question && !retired && (name === question.asker || name === "all");
  const hint = $("#chat-hint");
  if (hint) {
    hint.classList.toggle("hidden", !answers);
    hint.textContent = answers ? t("q_chat_hint", { id: question.message_id }) : "";
  }
}

async function openChat(name) {
  const box = $("#composer-text");
  if (S.chatWith !== name) {
    if (S.chatWith) S.drafts[S.chatWith] = box.value;
    box.value = S.drafts[name] || "";
    clearHtml($("#messages"));
    clearHtml($("#activity"));
    S.activityMaxId = 0;
  }
  S.chatWith = name;
  toggleTeamOverlay(false);
  $("#drawer").classList.remove("hidden");
  $$(".drawer-tabs button").forEach((b) => b.classList.toggle("hidden", name === "all" && b.dataset.dtab === "activity"));
  if (name === "all" && S.dtab !== "chat") setDrawerTab("chat", false);
  renderDrawerHead();
  if (S.state) renderAgents();
  await loadMessages(true);
  if (S.dtab === "activity") await loadActivity(true);
  if (!box.disabled && !isNarrow()) box.focus();
}

function closeDrawer() {
  if (S.chatWith) S.drafts[S.chatWith] = $("#composer-text").value;
  $("#drawer").classList.add("hidden");
  S.chatWith = null;
  if (S.state) renderAgents();
}

function setDrawerTab(tab, load = true) {
  S.dtab = tab;
  $$(".drawer-tabs button").forEach((b) => b.classList.toggle("active", b.dataset.dtab === tab));
  $("#drawer-chat").classList.toggle("hidden", tab !== "chat");
  $("#drawer-activity").classList.toggle("hidden", tab !== "activity");
  if (load && tab === "activity") loadActivity(true);
  if (load && tab === "chat") loadMessages(true);
}

function messageHtml(m) {
  const me = m.sender === "user";
  const to = S.chatWith === "all" ? ` → ${(m.recipients || []).map(displayName).map(esc).join(", ")}` : "";
  return `<div class="msg ${me ? "me" : ""}"><div class="meta">${esc(displayName(m.sender))}${to} · ${esc(fmtTime(m.ts))}</div>${md(m.text)}</div>`;
}

function nearBottom(el) { return el.scrollHeight - el.scrollTop - el.clientHeight < 80; }

async function loadMessages(toBottom = false) {
  const name = S.chatWith;
  if (!name) return;
  const url = name === "all" ? "/api/messages?limit=300" : `/api/messages?with=${encodeURIComponent(name)}&limit=300`;
  try {
    const data = await api(url);
    if (S.chatWith !== name) return;
    const body = $("#drawer-chat");
    const stick = toBottom || nearBottom(body);
    setHtml($("#messages"), (data.messages || []).map(messageHtml).join("") || `<div class="empty">${esc(t("no_messages"))}</div>`);
    if (stick) body.scrollTop = body.scrollHeight;
    autoMarkRead();
  } catch (e) { toast(errText(e), "err"); }
}
const scheduleMessages = makeScheduler(() => loadMessages());

/** Messages from the agent whose chat is open are read: tell the hub so the unread badge goes away. */
function autoMarkRead() {
  const name = S.chatWith;
  if (!name || name === "all" || (typeof document !== "undefined" && document.hidden)) return;
  if (!unreadFrom(name) || S.markingRead.has(name)) return;
  S.markingRead.add(name);
  post("/api/read", { with: name })
    .then(() => { S.userInbox.forEach((m) => { if (m.sender === name) m.read = true; }); scheduleRefresh(); })
    .catch((e) => console.error(e))
    .finally(() => S.markingRead.delete(name));
}

function activityHtml(item) {
  const d = item.data || {};
  const kind = String(d.kind || "");
  const head = `<b>${esc(tv("k_", kind))}</b>${d.tool ? `<code>${esc(d.tool)}</code>` : ""}<span>${esc(fmtTime(item.ts))}</span>`;
  // the agent's own words (its reply, its thinking) are Markdown; tool calls, results and errors stay as they are
  const body = !d.text ? "" : ACTIVITY_PROSE.has(kind) ? md(d.text) : `<pre>${esc(d.text)}</pre>`;
  return `<div class="act ${esc(kind)}${d.is_error ? " err" : ""}"><div class="act-head">${head}</div>${body}</div>`;
}

async function loadActivity(toBottom = false) {
  const name = S.chatWith;
  if (!name || name === "all") return;
  try {
    const data = await api(`/api/agents/${encodeURIComponent(name)}/activity?limit=300`);
    if (S.chatWith !== name) return;
    const items = data.activity || [];
    const body = $("#drawer-activity");
    const stick = toBottom || nearBottom(body);
    S.activityMaxId = items.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0);
    setHtml($("#activity"), items.map(activityHtml).join("") || `<div class="empty">${esc(t("no_activity"))}</div>`);
    if (stick) body.scrollTop = body.scrollHeight;
  } catch (e) { toast(errText(e), "err"); }
}

function appendActivity(ev) {
  if (ev.id <= S.activityMaxId) return; // already part of the loaded history
  S.activityMaxId = ev.id;
  const box = $("#activity");
  const body = $("#drawer-activity");
  const stick = nearBottom(body);
  if (box.querySelector(".empty")) box.innerHTML = "";
  box.insertAdjacentHTML("beforeend", activityHtml(ev));
  while (box.children.length > MAX_NODES) box.firstElementChild.remove();
  box._html = null;
  if (stick) body.scrollTop = body.scrollHeight;
}

async function sendComposer() {
  const box = $("#composer-text");
  const text = box.value.trim();
  const name = S.chatWith;
  if (!text || !name || box.disabled) return;
  const btn = $("#composer button[type=submit]");
  btn.disabled = true;
  const question = pendingQuestion();   // read before the send: the answer lifts the pause
  const res = await act("send_message", { to: [name === "all" ? "all" : name], text }, true);
  btn.disabled = false;
  if (res.ok) {
    if (S.chatWith === name && box.value.trim() === text) box.value = "";
    delete S.drafts[name];
    loadMessages(true);
    // only a message to the asker (or to all) answers its question: this one did not
    if (question && name !== question.asker && name !== "all") {
      const text = t("q_still_waiting", { name: question.asker, id: question.message_id });
      toast(text, "", () => openChat(question.asker));
    }
  }
}

/* ---------------------------------------------------------------- modal helpers */
function openModal(html, { focus = true } = {}) {
  if (FO.isOpen()) FO.closeBrowser(false);
  S.openTaskId = null;
  S.taskBase = null;
  S.replyTo = null;
  const modal = $("#modal");
  modal.classList.remove("wide"); // the trace context modal widens it; every other modal is normal
  modal.innerHTML = html;
  const backdrop = $("#modal-backdrop");
  backdrop.classList.remove("hidden");
  backdrop.scrollTop = 0;
  S.modalInitial = new Map($$("input, textarea, select", modal).filter((el) => el.id).map((el) => [el.id, el.value]));
  // not a disabled input: a formatted text's task marks (.md li.md-task) come before the fields and take no focus
  if (focus) { const first = $("#modal input:not([disabled]), #modal textarea:not([disabled])"); if (first) first.focus(); }
}
function modalOpen() { return !$("#modal-backdrop").classList.contains("hidden"); }
/** True when closing the modal would throw away something the user typed. */
function modalHasUnsaved() {
  if (!modalOpen()) return false;
  if (S.taskBase) {
    if (($("#post-text")?.value || "").trim() || ($("#review-comment")?.value || "").trim()) return true;
    return Object.keys(dirtyFields(S.taskBase, readTaskForm())).length > 0;
  }
  // an emptied field is no edit, except where emptying it means something (data-empty-edit: a session setting
  // cleared to take the global value again)
  return $$("#modal input, #modal textarea").some((el) => el.id && S.modalInitial && S.modalInitial.has(el.id)
    && el.value !== S.modalInitial.get(el.id) && (el.value.trim() !== "" || el.hasAttribute("data-empty-edit"))
    && !(el.id === "n-dirs" && dirsHidden("n")));
}
function closeModal(force = false) {
  if (FO.busy()) return false;   // the change dialog's move runs: its answer must not be lost
  if (!force && modalHasUnsaved() && !confirm(t("discard_changes"))) return false;
  if (FO.isOpen()) FO.closeBrowser(false);   // (the browser belongs to the dialog it was opened from)
  $("#modal-backdrop").classList.add("hidden");
  $("#modal").innerHTML = "";
  $("#modal").classList.remove("wide");
  S.openTaskId = null;
  S.taskBase = null;
  S.replyTo = null;
  return true;
}

/* ---------------------------------------------------------------- task modal */
// form element id -> the value the form shows for that field of a task
const TASK_FORM = {
  "f-title": (task) => norm(task.title),
  "f-goal": (task) => norm(task.goal),
  "f-desc": (task) => norm(task.description),
  "f-status": (task) => task.status,
  "f-priority": (task) => String(task.priority ?? 1),
  "f-assignee": (task) => task.assignee || "",
  "f-reviewer": (task) => task.reviewer || "",
  "f-tags": (task) => (task.tags || []).join(", "),
  "f-deps": (task) => (task.depends_on || []).join(", "),
  "f-crew": (task) => (Number(task.crew) ? String(task.crew) : ""),
  "f-dirs": () => "",   // the directions to add: the field starts empty, typed lines are an edit
};
/** Form fields whose current value differs from what the form showed for `base` (= unsaved edits). */
function dirtyFields(base, values) {
  const out = {};
  for (const [id, valueOf] of Object.entries(TASK_FORM)) {
    if (id in values && norm(values[id]) !== valueOf(base)) out[id] = values[id];
  }
  return out;
}
function readTaskForm() {
  const values = {};
  for (const id of Object.keys(TASK_FORM)) {
    const el = $("#" + id);
    if (el && !(id === "f-dirs" && dirsHidden("f"))) values[id] = el.value;   // hidden directions: no edit
  }
  return values;
}
/** task_update arguments for the edits in `values` relative to `task`, or null when nothing changed. */
function taskChanges(task, values) {
  const changes = {};
  const title = norm(values["f-title"]).trim();
  const goal = norm(values["f-goal"]).trim();
  const desc = norm(values["f-desc"]);
  if (title !== norm(task.title)) changes.title = title;
  if (goal !== norm(task.goal).trim()) changes.goal = goal;
  if (desc !== norm(task.description)) changes.description = desc;
  if (Number(values["f-priority"]) !== Number(task.priority)) changes.priority = Number(values["f-priority"]);
  if ((values["f-assignee"] || "") !== (task.assignee || "")) changes.assignee = values["f-assignee"] || "";
  if ((values["f-reviewer"] || "") !== (task.reviewer || "")) changes.reviewer = values["f-reviewer"] || "";
  const tags = parseTags(values["f-tags"]);
  if (tags.join(",") !== (task.tags || []).join(",")) changes.tags = tags;
  const deps = parseIds(values["f-deps"]);
  if (deps.join(",") !== (task.depends_on || []).join(",")) changes.depends_on = deps;
  // the crew number: empty = 0 = an ordinary task again; text that is no whole number is sent as typed (refused)
  const before = Number(task.crew) || 0;
  const typed = "f-crew" in values ? (crewValue(values["f-crew"]) ?? 0) : before;
  if (typed !== before) changes.crew = typed;
  const dirs = parseDirections(values["f-dirs"]);
  if (crewOn(typed) && dirs.length) changes.directions = dirs;   // never for a task that is (becoming) ordinary
  if (values["f-status"] && values["f-status"] !== task.status) changes.status = values["f-status"];
  return Object.keys(changes).length ? changes : null;
}
/** Puts the task values into the form. Fields with unsaved edits are kept unless `force`. */
function fillTaskForm(task, old, force) {
  for (const [id, valueOf] of Object.entries(TASK_FORM)) {
    const el = $("#" + id);
    if (!el) continue;
    if (!force && old && norm(el.value) !== valueOf(old)) continue; // the user is editing this field
    if (id === "f-status") el.innerHTML = statusOptions(task.status);
    else if (id === "f-assignee" || id === "f-reviewer") el.innerHTML = memberOptions(valueOf(task), true, id === "f-reviewer" ? reviewerNone() : undefined);
    if (el.value !== valueOf(task)) el.value = valueOf(task);
  }
  syncCrewField("f");
}

function taskHeadHtml(task) {
  const prio = Number(task.priority) >= 2 ? ` <span class="badge ${Number(task.priority) === 3 ? "err" : "warn"}">${esc(t("p" + Number(task.priority)))}</span>` : "";
  return `<span class="muted">#${Number(task.id)}</span> <span class="modal-title-text">${esc(task.title)}</span> <span class="badge st-${esc(task.status)}">${esc(t("s_" + task.status))}</span>${prio}`;
}
function taskMetaHtml(task) {
  const parts = [`${esc(t("created_by"))}: ${esc(displayName(task.created_by || "-"))} · ${esc(fmtTime(task.created_at))}`];
  if (task.updated_at && task.updated_at - task.created_at > 1) parts.push(`${esc(t("updated"))} ${esc(fmtTime(task.updated_at))}`);
  if (task.parent_id) parts.push(`${esc(t("parent"))}: <button type="button" class="link" data-open-task="${Number(task.parent_id)}">#${Number(task.parent_id)}</button>`);
  if ((task.blocked_by || []).length) parts.push(`<span class="blocked"><i class="ic ic-blocked"></i>${esc(t("blocked_by"))}</span> ${task.blocked_by.map((b) => `<button type="button" class="link" data-open-task="${Number(b)}">#${Number(b)}</button>`).join(", ")}`);
  return parts.join(" · ");
}
/** The task modal's crew line («Групповая задача: до N участников, сейчас работают M») and its direct subtasks (all of
 * them in id order, also those shown as their own cards) as stack rows, under «Направления» for a crew task, else
 * «Подзадачи»; "" with neither. Both read the snapshot: a crew task's working set changes with its directions, and
 * no event carries the parent. */
function taskSubtasksHtml(task) {
  const tasks = (S.state && S.state.tasks) || [];
  const id = Number(task.id);
  const live = tasks.find((x) => Number(x.id) === id) || task;
  const n = Number(live.crew) || 0;
  const crew = Number.isInteger(n) && n >= 2;
  const line = crew ? `<div class="crew-line"><i class="ic ic-users" aria-hidden="true"></i>${esc(t("crew_line", { n, m: (Array.isArray(live.crew_working) ? live.crew_working : []).length }))}</div>` : "";
  const subs = tasks.filter((x) => Number(x.parent_id) === id && Number(x.id) !== id).sort((a, b) => a.id - b.id);
  const rows = subs.length ? `<div class="section-title">${esc(t(crew ? "directions" : "subtasks"))}</div>`
    + `<div class="stack modal-stack">${subs.map((sub) => stackRowHtml({ task: sub, level: 0 }, false)).join("")}</div>` : "";
  return line + rows;
}
/** The modal's crew line and subtask rows after a change; a row that had the keyboard focus gets it back. */
function renderTaskSubtasks(task) {
  const box = $("#task-subtasks");
  if (!box) return;
  const active = globalThis.document && document.activeElement;
  const row = active && typeof box.contains === "function" && box.contains(active) && active.dataset ? active.dataset.openTask : null;
  const html = taskSubtasksHtml(task);
  if (box._html === html) return;
  setHtml(box, html);
  if (row) $(`[data-open-task="${Number(row)}"]`, box)?.focus?.({ preventScroll: true });
}
function taskResultHtml(task) {
  return task.result ? `<div class="section-title">${esc(t("result"))}</div><div class="result-box">${md(task.result)}</div>` : "";
}
/** A long text field shown formatted (Markdown) with «Изменить» that opens its textarea. The textarea is always in the
 * form (hidden while the text is read), so the form reads and compares it as before; an empty text starts editable. */
function mdFieldHtml(id, label, text, rows) {
  const reading = norm(text).trim() !== "";
  return `<div class="field full md-field"><div class="md-field-head"><span>${esc(label)}</span>
      <button class="link${reading ? "" : " hidden"}" type="button" data-md-edit="${esc(id)}"><i class="ic ic-edit"></i>${esc(t("edit"))}</button></div>
    <div class="md-view${reading ? "" : " hidden"}" id="${esc(id)}-view">${reading ? md(text) : ""}</div>
    <textarea id="${esc(id)}" rows="${Number(rows)}" aria-label="${esc(label)}"${reading ? ' class="hidden"' : ""}></textarea></div>`;
}
/** The field after a live update: a text being read shows the new one (`read`: back to reading, after a save);
 * one being edited stays in its textarea; an emptied one opens it. */
function syncMdField(id, text, read = false) {
  const box = $("#" + id), view = $("#" + id + "-view"), btn = $(`[data-md-edit="${id}"]`);
  if (!box || !view) return;
  const reading = norm(text).trim() !== "" && (read || box.classList.contains("hidden"));
  setHtml(view, reading ? md(text) : "");
  view.classList.toggle("hidden", !reading);
  box.classList.toggle("hidden", reading);
  if (btn) btn.classList.toggle("hidden", !reading);
}
/** «Изменить»: the textarea in place of the formatted text. */
function editMdField(id) {
  const box = $("#" + id);
  if (!box) return;
  $("#" + id + "-view")?.classList.add("hidden");
  $(`[data-md-edit="${id}"]`)?.classList.add("hidden");
  box.classList.remove("hidden");
  box.focus();
}
function taskReviewHtml(task) {
  if (task.status !== "review") return "";
  const title = task.reviewer === "user" ? esc(t("review_needed_you"))
    : esc(t("review_needed")) + (task.reviewer ? ` · ${esc(t("reviewer"))}: ${esc(displayName(task.reviewer))}` : "");
  return `<div class="section-title">${title}</div>
    ${task.reviewer && task.reviewer !== "user" ? `<p class="muted">${esc(t("review_instead"))}</p>` : ""}
    <label class="field"><span>${esc(t("review_comment"))}</span><textarea id="review-comment" rows="2"></textarea></label>
    <div class="modal-actions start"><button class="btn primary" id="approve-btn" type="button">${esc(t("approve"))}</button>
    <button class="btn danger" id="reject-btn" type="button">${esc(t("reject"))}</button></div>`;
}
function discussionTitle(task, posts) { return `${t("discussion")} (${Math.max(Number(task.comments) || 0, posts.length)})`; }
function historyHtml(events) { return (events || []).map(historyLine).join("") || `<div>${esc(t("empty"))}</div>`; }

async function openTask(id) {
  let data;
  try { data = await api(`/api/tasks/${id}`); } catch (e) { toast(errText(e), "err"); return; }
  if (S.openTaskId === id && S.taskBase) { updateTaskModal(data); return; }
  if (modalOpen() && modalHasUnsaved() && !confirm(t("discard_changes"))) return;
  renderTaskModal(data);
}
const refreshOpenTask = makeScheduler(async () => {
  const id = S.openTaskId;
  if (!id) return;
  try {
    const data = await api(`/api/tasks/${id}`);
    if (S.openTaskId === id) updateTaskModal(data);
  } catch (e) { console.error(e); }
});

function renderTaskModal(data) {
  const task = data.task;
  const posts = data.discussion || [];
  openModal(`
    <div class="modal-head"><h3 id="task-head">${taskHeadHtml(task)}</h3><button class="icon-btn" type="button" data-close title="${esc(t("close"))}" aria-label="${esc(t("close"))}"><i class="ic ic-close"></i></button></div>
    <div class="form-grid" id="task-form">
      <label class="field full"><span>${esc(t("title"))}</span><input id="f-title" maxlength="200"></label>
      <label class="field full"><span><i class="ic ic-goal"></i>${esc(t("goal_field"))}</span><textarea id="f-goal" rows="2" placeholder="${esc(t("goal_hint"))}"></textarea></label>
      ${mdFieldHtml("f-desc", t("description"), task.description, 4)}
      <label class="field"><span>${esc(t("status"))}</span><select id="f-status"></select></label>
      <label class="field"><span>${esc(t("priority"))}</span><select id="f-priority">${priorityOptions(task.priority)}</select></label>
      <label class="field"><span>${esc(t("assignee"))}</span><select id="f-assignee"></select></label>
      <label class="field"><span>${esc(t("reviewer"))}</span><select id="f-reviewer"></select></label>
      <label class="field"><span>${esc(t("tags"))}</span><input id="f-tags"></label>
      <label class="field"><span>${esc(t("depends_on"))}</span><input id="f-deps"></label>
      <label class="field"><span><i class="ic ic-users" aria-hidden="true"></i>${esc(t("crew_members"))} <span class="hint">${esc(t("crew_members_hint"))}</span></span><input id="f-crew" inputmode="numeric" autocomplete="off" placeholder="2–${CREW_MAX}"></label>
      <label class="field full hidden" id="f-dirs-field"><span>${esc(t("directions"))} <span class="hint">${esc(t("directions_add_hint"))}</span></span><textarea id="f-dirs" rows="3"></textarea></label>
    </div>
    <div class="task-meta muted" id="task-meta">${taskMetaHtml(task)}</div>
    <div id="task-subtasks">${taskSubtasksHtml(task)}</div>
    <div class="modal-actions"><button class="btn" type="button" data-close>${esc(t("close"))}</button><button class="btn primary" id="save-task" type="button">${esc(t("save"))}</button></div>
    <div id="task-result">${taskResultHtml(task)}</div>
    <div id="task-review">${taskReviewHtml(task)}</div>
    <div class="section-title" id="discussion-title">${esc(discussionTitle(task, posts))}</div>
    <div class="thread" id="thread">${threadHtml(posts)}</div>
    <div class="reply-to hidden" id="reply-to"></div>
    <div class="post-box"><div class="mention-wrap"><textarea id="post-text" rows="2" placeholder="${esc(t("write_post"))}"></textarea><div class="mention-menu hidden" id="mention-menu" role="listbox"></div></div>
      <button class="btn primary" id="post-btn" type="button">${esc(t("post"))}</button></div>
    <div class="section-title">${esc(t("history"))}</div>
    <div class="history" id="task-history">${historyHtml(data.events)}</div>`, { focus: false });
  fillTaskForm(task, null, true);
  syncMdField("f-desc", task.description, true);
  S.openTaskId = task.id;
  S.taskBase = task;
  S.lastPostId = posts.reduce((m, p) => Math.max(m, p.id), 0);
  $("#save-task").addEventListener("click", saveTask);
  $("#f-crew").addEventListener("input", () => syncCrewField("f"));
  $("#post-btn").addEventListener("click", postComment);
  const box = $("#post-text");
  attachMentions(box, $("#mention-menu"));
  box.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); postComment(); } });
  wireReview();
}

/** Live update of the open task modal: never touches the discussion draft, the review comment or
 * form fields with unsaved edits (unless `force`, after the user's own save). */
function updateTaskModal(data, force = false) {
  const task = data.task;
  const old = S.taskBase;
  if (!old || old.id !== task.id || !$("#task-form")) return;
  const posts = data.discussion || [];
  fillTaskForm(task, old, force);
  syncMdField("f-desc", task.description, force);
  $("#task-head").innerHTML = taskHeadHtml(task);
  setHtml($("#task-meta"), taskMetaHtml(task));
  renderTaskSubtasks(task);
  setHtml($("#task-result"), taskResultHtml(task));
  if ((old.status === "review") !== (task.status === "review")) { $("#task-review").innerHTML = taskReviewHtml(task); wireReview(); }
  $("#discussion-title").textContent = discussionTitle(task, posts);
  const thread = $("#thread");
  const html = threadHtml(posts);
  if (thread._html !== html) {
    setHtml(thread, html);
    posts.filter((p) => p.id > S.lastPostId).forEach((p) => { const el = $("#post-" + Number(p.id)); if (el) el.classList.add("new"); });
  }
  S.lastPostId = posts.reduce((m, p) => Math.max(m, p.id), S.lastPostId);
  setHtml($("#task-history"), historyHtml(data.events));
  if (S.replyTo && !posts.some((p) => p.id === S.replyTo)) clearReply();
  S.taskBase = task;
}

function wireReview() {
  const approve = $("#approve-btn");
  if (!approve) return;
  approve.addEventListener("click", () => reviewTask(true));
  $("#reject-btn").addEventListener("click", () => reviewTask(false));
}

/** Discussion posts in thread order: every reply right under its parent, with its depth. */
function threadOrder(posts) {
  const byId = new Map(posts.map((p) => [p.id, p]));
  const children = new Map();
  const roots = [];
  for (const p of posts) {
    if (p.reply_to && p.reply_to !== p.id && byId.has(p.reply_to)) {
      if (!children.has(p.reply_to)) children.set(p.reply_to, []);
      children.get(p.reply_to).push(p);
    } else roots.push(p);
  }
  const out = [];
  const seen = new Set();
  const stack = roots.slice().reverse().map((p) => [p, 0]);
  while (stack.length) {
    const [p, depth] = stack.pop();
    if (seen.has(p.id)) continue;
    seen.add(p.id);
    out.push({ post: p, depth });
    (children.get(p.id) || []).slice().reverse().forEach((c) => stack.push([c, depth + 1]));
  }
  for (const p of posts) if (!seen.has(p.id)) out.push({ post: p, depth: 0 }); // only reachable through a cycle
  return out;
}

function threadHtml(posts) {
  if (!posts || !posts.length) return `<div class="empty">${esc(t("empty"))}</div>`;
  const byId = new Map(posts.map((p) => [p.id, p]));
  return threadOrder(posts).map(({ post: p, depth }) => {
    const parent = p.reply_to ? byId.get(p.reply_to) : null;
    const replyLink = p.reply_to ? ` <button class="link reply-link" type="button" data-goto-post="${Number(p.reply_to)}" title="${esc(t("reply_to_post"))}"><i class="ic ic-reply"></i>${esc(parent ? displayName(parent.author) : "#" + Number(p.reply_to))}</button>` : "";
    return `<div class="post${depth ? " reply" : ""}" id="post-${Number(p.id)}" style="margin-left:${Math.min(depth, 4) * 22}px">
    <div class="post-head">${avatar(p.author, "sm")}<b>${esc(displayName(p.author))}</b>${replyLink}<span>· ${esc(fmtTime(p.ts))}</span>
    <span class="post-actions"><button class="link" type="button" data-reply="${Number(p.id)}">${esc(t("reply"))}</button></span></div>
    <div class="post-body">${md(p.text)}</div></div>`;
  }).join("");
}

function historyLine(ev) {
  return `<div>${esc(fmtTime(ev.ts))} — ${esc(describeEvent(ev))}</div>`;
}

function gotoPost(id) {
  const el = $("#post-" + Number(id));
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}

function setReply(postId) {
  S.replyTo = postId;
  const parent = $("#post-" + Number(postId) + " .post-head b");
  const el = $("#reply-to");
  el.classList.remove("hidden");
  el.innerHTML = `${esc(t("replying_to"))} <b>${esc(parent ? parent.textContent : "#" + postId)}</b> <button class="link" type="button" id="reply-cancel" title="${esc(t("cancel"))}" aria-label="${esc(t("cancel"))}"><i class="ic ic-close"></i></button>`;
  $("#reply-cancel").addEventListener("click", clearReply);
  $("#post-text").focus();
}
function clearReply() {
  S.replyTo = null;
  const el = $("#reply-to");
  if (el) { el.classList.add("hidden"); el.innerHTML = ""; }
}

async function postComment() {
  const taskId = S.openTaskId;
  const box = $("#post-text");
  const text = box ? box.value.trim() : "";
  if (!text || !taskId) return;
  const args = { task_id: taskId, text };
  if (S.replyTo) args.reply_to = S.replyTo;
  const btn = $("#post-btn");
  btn.disabled = true;
  const res = await act("task_comment", args, true);
  btn.disabled = false;
  if (res.ok && S.openTaskId === taskId) {
    if (box.value.trim() === text) box.value = "";
    clearReply();
    refreshOpenTask(0);
  }
}

async function reviewTask(approve) {
  const taskId = S.openTaskId;
  const comment = ($("#review-comment")?.value || "").trim();
  // a return without a reason gives the agent nothing to act on
  if (!approve && !comment) { toast(t("review_reason"), "err"); $("#review-comment")?.focus(); return; }
  if (approve) {
    // the approval makes the task done: a parent with open subtasks asks first, and a cancel keeps the comment
    const current = ((S.state && S.state.tasks) || []).find((x) => x && x.id === taskId) || S.taskBase;
    const question = closeQuestion(current, "done");
    if (question && !confirm(question)) return;
  }
  const res = await act("task_review", { task_id: taskId, approve, comment });
  if (res.ok && S.openTaskId === taskId) {
    const box = $("#review-comment");
    if (box) box.value = "";
    refreshOpenTask(0);
  }
}

async function saveTask() {
  const task = S.taskBase;
  if (!task) return;
  const changes = taskChanges(task, readTaskForm());
  if (!changes) { closeModal(true); return; }
  // a terminal status on a parent with open subtasks asks first; a cancel leaves the form and its other edits as typed
  const question = changes.status ? closeQuestion(task, changes.status) : null;
  if (question && !confirm(question)) return;
  const btn = $("#save-task");
  btn.disabled = true;
  const res = await act("task_update", { task_id: task.id, ...changes }, true);
  btn.disabled = false;
  if (!res.ok || S.openTaskId !== task.id) return;
  toast(t("saved"));
  try {
    const data = await api(`/api/tasks/${task.id}`);
    if (S.openTaskId === task.id) updateTaskModal(data, true);
  } catch (e) { console.error(e); }
}

/* ---------------------------------------------------------------- @mentions */
/** The `@query` being typed right before the caret, or null. */
function mentionQuery(text, caret) {
  const before = String(text).slice(0, caret);
  const m = before.match(/(?:^|[\s(])@([^\s@()]*(?: [^\s@()]*)?)$/u);
  if (!m) return null;
  return { start: before.length - m[1].length - 1, query: m[1] };
}
/** Member names that match a mention query by full-name prefix or by the prefix of any word. */
function mentionCandidates(query, names, limit = 8) {
  const q = String(query || "").toLowerCase();
  const out = names.filter((n) => {
    const l = n.toLowerCase();
    return l.startsWith(q) || (!q.includes(" ") && l.split(/\s+/).some((w) => w.startsWith(q)));
  });
  if (out.length === 1 && out[0].toLowerCase() === q.trim()) return []; // already complete
  return out.slice(0, limit);
}
function attachMentions(textarea, menu) {
  let items = [];
  let active = 0;
  let range = null;
  const hide = () => { menu.classList.add("hidden"); items = []; };
  const render = () => {
    menu.innerHTML = items.map((n, i) => `<div class="mention-item${i === active ? " active" : ""}" role="option" data-i="${i}">${avatar(n, "sm")}<span>${esc(n)}</span></div>`).join("");
    menu.classList.remove("hidden");
  };
  const update = () => {
    const q = textarea.selectionStart === textarea.selectionEnd ? mentionQuery(textarea.value, textarea.selectionStart) : null;
    items = q ? mentionCandidates(q.query, members().map((a) => a.name)) : [];
    if (!items.length) { hide(); return; }
    range = q;
    active = Math.min(active, items.length - 1);
    render();
  };
  const pick = (i) => {
    const name = items[i];
    if (!name || !range) return;
    const caret = textarea.selectionStart;
    const before = textarea.value.slice(0, range.start);
    const after = textarea.value.slice(caret).replace(/^ /, "");
    const insert = "@" + name + " ";
    textarea.value = before + insert + after;
    const pos = before.length + insert.length;
    textarea.setSelectionRange(pos, pos);
    textarea.focus();
    hide();
  };
  textarea.addEventListener("input", () => { active = 0; update(); });
  textarea.addEventListener("click", update);
  textarea.addEventListener("keydown", (e) => {
    if (menu.classList.contains("hidden") || !items.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      active = (active + (e.key === "ArrowDown" ? 1 : items.length - 1)) % items.length;
      render();
    } else if ((e.key === "Enter" && !e.ctrlKey && !e.metaKey && !e.shiftKey) || e.key === "Tab") {
      e.preventDefault();
      e.stopPropagation();
      pick(active);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      hide();
    }
  });
  textarea.addEventListener("blur", () => setTimeout(hide, 150));
  menu.addEventListener("mousedown", (e) => {
    e.preventDefault();
    const item = e.target.closest(".mention-item");
    if (item) pick(Number(item.dataset.i));
  });
}

/* ---------------------------------------------------------------- new task, goal, hire, settings */
function newTaskModal() {
  openModal(`<div class="modal-head"><h3>${esc(t("new_task"))}</h3><button class="icon-btn" type="button" data-close title="${esc(t("close"))}" aria-label="${esc(t("close"))}"><i class="ic ic-close"></i></button></div>
    <div class="form-grid">
      <label class="field full"><span>${esc(t("title"))} *</span><input id="n-title" maxlength="200"></label>
      <label class="field full"><span><i class="ic ic-goal"></i>${esc(t("goal_field"))} *</span><textarea id="n-goal" rows="2" placeholder="${esc(t("goal_hint"))}"></textarea></label>
      <label class="field full"><span>${esc(t("description"))}</span><textarea id="n-desc" rows="4"></textarea></label>
      <label class="field"><span>${esc(t("assignee"))}</span><select id="n-assignee">${memberOptions("")}</select></label>
      <label class="field"><span>${esc(t("reviewer"))}</span><select id="n-reviewer">${memberOptions("", true, reviewerNone())}</select></label>
      <label class="field"><span>${esc(t("priority"))}</span><select id="n-priority">${priorityOptions(1)}</select></label>
      <label class="field"><span>${esc(t("tags"))}</span><input id="n-tags"></label>
      <label class="field"><span>${esc(t("depends_on"))}</span><input id="n-deps"></label>
      <label class="field"><span>${esc(t("parent"))}</span><input id="n-parent" inputmode="numeric"></label>
      <label class="field"><span><i class="ic ic-users" aria-hidden="true"></i>${esc(t("crew_members"))} <span class="hint">${esc(t("crew_members_hint"))}</span></span><input id="n-crew" inputmode="numeric" autocomplete="off" placeholder="2–${CREW_MAX}"></label>
      <label class="field full hidden" id="n-dirs-field"><span>${esc(t("directions"))} <span class="hint">${esc(t("directions_hint"))}</span></span><textarea id="n-dirs" rows="3"></textarea></label>
    </div>
    <div class="modal-actions"><button class="btn" type="button" data-close>${esc(t("cancel"))}</button><button class="btn primary" id="create-task" type="button">${esc(t("create"))}</button></div>`);
  $("#n-crew").addEventListener("input", () => syncCrewField("n"));
  $("#create-task").addEventListener("click", async () => {
    const title = $("#n-title").value.trim();
    const goal = $("#n-goal").value.trim();
    if (!title || !goal) { toast(t("required_task"), "err"); ($("#n-title").value.trim() ? $("#n-goal") : $("#n-title")).focus(); return; }
    const args = { title, goal, description: $("#n-desc").value, priority: Number($("#n-priority").value) };
    if ($("#n-assignee").value) args.assignee = $("#n-assignee").value;
    if ($("#n-reviewer").value) args.reviewer = $("#n-reviewer").value;
    const tags = parseTags($("#n-tags").value); if (tags.length) args.tags = tags;
    const deps = parseIds($("#n-deps").value); if (deps.length) args.depends_on = deps;
    const parent = parseIds($("#n-parent").value)[0]; if (parent) args.parent_id = parent;
    // empty or 0: an ordinary task, no `crew`; directions only with a crew number
    const crew = crewValue($("#n-crew").value);
    if (crewOn(crew)) {
      args.crew = crew;
      const dirs = parseDirections($("#n-dirs").value); if (dirs.length) args.directions = dirs;
    }
    const res = await act("task_create", args);
    if (res.ok) closeModal(true);
  });
}

function goalModal() {
  const session = S.state.swarm.session;
  const goal = S.state.swarm.goal || (session && session.pending_goal) || null;
  const done = goal && goal.status === "done";
  // a thread session (docs/SPEC.md §22.8): a new goal rewrites #1 and #2 and clears the goal votes (said under the
  // title and asked at the save); an active goal can be marked reached by the user here as on #1
  const thread = isThread();
  const rewrites = thread && !!S.state.swarm.goal;
  const completes = thread && !!S.state.swarm.goal && S.state.swarm.goal.status === "active";
  const note = rewrites ? `<p class="goal-note full" id="g-rewrite-note">${esc(t("goal_rewrite_note"))}</p>` : "";
  const completeBtn = completes ? `<button class="btn" id="g-complete" type="button"><i class="ic ic-check"></i>${esc(t("mark_goal_reached"))}</button>` : "";
  openModal(`<div class="modal-head"><h3><i class="ic ic-goal"></i> ${esc(t("set_goal"))}</h3><button class="icon-btn" type="button" data-close title="${esc(t("close"))}" aria-label="${esc(t("close"))}"><i class="ic ic-close"></i></button></div>
    ${done ? `<div class="section-title">${esc(t("goal_summary"))}</div><div class="result-box">${md(goal.summary || "")}</div>
      <label class="field" style="margin-top:10px"><span>${esc(t("reopen_comment"))}</span><textarea id="g-reopen" rows="2"></textarea></label>
      <div class="modal-actions start"><button class="btn" id="g-reopen-btn" type="button">${esc(t("reopen"))}</button></div>` : ""}
    <div class="form-grid" style="margin-top:10px">
      <label class="field full"><span>${esc(t("goal_title"))} * <span class="hint">${esc(t("goal_split_hint"))}</span></span><textarea id="g-title" rows="3"></textarea></label>${note}
      ${mdFieldHtml("g-desc", t("goal_desc"), goal ? goal.description : "", 6)}
    </div>
    <div class="modal-actions"><button class="btn" type="button" data-close>${esc(t("cancel"))}</button>${completeBtn}<button class="btn primary" id="g-save" type="button">${esc(t("save"))}</button></div>`);
  $("#g-title").value = goal ? goal.title : "";
  $("#g-desc").value = goal ? goal.description || "" : "";
  S.modalInitial = new Map([["g-title", $("#g-title").value], ["g-desc", $("#g-desc").value], ["g-reopen", ""]]);
  $("#g-save").addEventListener("click", async () => {
    const title = $("#g-title").value.trim();
    if (!title) { toast(t("required"), "err"); $("#g-title").focus(); return; }
    if (rewrites && !confirm(t("goal_rewrite_ask"))) return;
    const res = await act("set_goal", { title, description: $("#g-desc").value.trim() });
    if (res.ok) closeModal(true);
  });
  if (completes) $("#g-complete").addEventListener("click", () => completeGoalModal());
  if (done) $("#g-reopen-btn").addEventListener("click", async () => {
    const comment = $("#g-reopen").value.trim() || "-";
    const res = await act("swarm_control", { reopen_goal_comment: comment });
    if (res.ok) closeModal(true);
  });
}

/** The catalog role a typed name means, as the hire resolves it (roles.find_role; case-insensitive on its name, its
 * key or another of its `names`, e.g. a built-in role's name in the other language), or null: a new role. */
function findRole(catalog, name) {
  const norm = (s) => String(s || "").trim().replace(/\s+/g, " ").toLowerCase();
  const q = norm(name);
  if (!q) return null;
  return (catalog || []).find((r) => [r.name, r.key, ...(r.names || [])].some((s) => norm(s) === q)) || null;
}
/** The line under the role input: the catalog description of the role (and its model profile), or role_new. */
function rolePreviewHtml(catalog, name) {
  if (!String(name || "").trim()) return "";
  const role = findRole(catalog, name);
  if (!role) return esc(t("role_new"));
  return md(role.description) + (role.model ? `<span class="badge plain">${esc(t("role_model", { model: role.model }))}</span>` : "")
    + skillChipsHtml(role.skills || []);
}
/** hire_agent arguments of the hire form. `instructions` is always sent ("" is fine for a catalog role, but the
 * tool requires the parameter); `model` only when one is chosen, so that the role's own profile applies. */
function hireArgs(role, instructions, model, name) {
  const args = { role: String(role || "").trim(), instructions: String(instructions || "").trim() };
  if (model) args.model = model;
  if (String(name || "").trim()) args.name = String(name).trim();
  return args;
}
async function hireModal() {
  let catalog = [], known = [];   // offered roles; all roles a hire resolves (the hidden ones too)
  try {
    const data = await api("/api/roles");
    catalog = data.roles || [];
    known = [...catalog, ...(data.hidden || [])];
  } catch (e) { console.error(e); }  // no catalog: any role still works
  const models = S.state.swarm.models && S.state.swarm.models.length ? S.state.swarm.models : ["default"];
  openModal(`<div class="modal-head"><h3>${esc(t("hire_title"))}</h3><button class="icon-btn" type="button" data-close title="${esc(t("close"))}" aria-label="${esc(t("close"))}"><i class="ic ic-close"></i></button></div>
    <div class="form-grid">
      <label class="field"><span>${esc(t("role"))} *</span><input id="h-role" list="h-roles" autocomplete="off"><datalist id="h-roles">${catalog.map((r) => `<option value="${esc(r.name)}"></option>`).join("")}</datalist></label>
      <label class="field"><span>${esc(t("model"))}</span><select id="h-model"><option value="">${esc(t("model_auto"))}</option>${models.map((m) => `<option value="${esc(m)}">${esc(m)}</option>`).join("")}</select></label>
      <div class="full muted role-preview" id="h-role-desc"></div>
      <label class="field full"><span>${esc(t("instructions"))} <span class="hint">${esc(t("instructions_hint"))}</span></span><textarea id="h-instr" rows="4"></textarea></label>
      <label class="field"><span>${esc(t("name_optional"))}</span><input id="h-name"></label>
    </div>
    <div class="modal-actions"><button class="btn" type="button" data-close>${esc(t("cancel"))}</button><button class="btn primary" id="h-save" type="button">${esc(t("hire_btn"))}</button></div>`);
  $("#h-role").addEventListener("input", () => setHtml($("#h-role-desc"), rolePreviewHtml(known, $("#h-role").value)));
  $("#h-save").addEventListener("click", async () => {
    const role = $("#h-role").value.trim();
    if (!role) { toast(t("required"), "err"); $("#h-role").focus(); return; }
    const res = await act("hire_agent", hireArgs(role, $("#h-instr").value, $("#h-model").value, $("#h-name").value));
    if (res.ok) closeModal(true);
  });
}

/** Validated swarm_control arguments for the settings form, or null when the values are invalid. */
function limitsArgs(costText, agentsText) {
  const cost = Number(String(costText).trim().replace(",", "."));
  const agents = Number(String(agentsText).trim());
  if (String(costText).trim() === "" || !Number.isFinite(cost) || cost < 0) return null;
  if (!Number.isInteger(agents) || agents < 1) return null;
  return { max_cost_usd: cost, max_agents: agents };
}

// Per-session settings of the dialog (overrides of a launcher session, PATCH /api/sessions/{sid} "settings"; the
// budget and max agents live in the session's database instead). kind: "int" a whole number >= min, "num" a number
// >= min, "auto" ([shell] cpu_threads) "auto" or a whole number >= 0, "choice" one of `options` (a select), "bool"
// true or false (a select: on, off); the minimums are config.py's.
const SESSION_FIELDS = [
  { group: "jobs", section: "shell", key: "max_jobs_per_member", label: "sf_jobs", kind: "int", min: 0 },
  { group: "jobs", section: "shell", key: "max_jobs", label: "sf_jobs_total", kind: "int", min: 0 },
  { group: "jobs", section: "shell", key: "job_max_minutes", label: "sf_job_minutes", kind: "int", min: 0 },
  { group: "jobs", section: "shell", key: "cpu_threads", label: "sf_cpu", kind: "auto", min: 0 },
  { group: "agents", section: "agents", key: "max_steps_per_turn", label: "sf_steps", kind: "int", min: 1 },
  { group: "agents", section: "agents", key: "context_tokens", label: "sf_context", kind: "int", min: 1 },
  { group: "agents", section: "agents", key: "tool_output_chars", label: "sf_tool_out", kind: "int", min: 1 },
  { group: "agents", section: "agents", key: "idle_nudge_seconds", label: "sf_nudge", kind: "num", min: 0 },
  { group: "agents", section: "agents", key: "max_parallel_llm_calls", label: "sf_parallel", kind: "int", min: 1 },
  { group: "agents", section: "agents", key: "planning_hint_steps", label: "sf_plan_steps", kind: "int", min: 0, hint: "sf_plan_hint" },
  { group: "agents", section: "agents", key: "planning_hint_minutes", label: "sf_plan_minutes", kind: "num", min: 0, hint: "sf_plan_hint" },
  // triggers (docs/SPEC.md §8): file_changed() fires once per settled run of changes; a repeating trigger's wake limit
  { group: "agents", section: "agents", key: "file_settle_seconds", label: "sf_file_settle", kind: "num", min: 0, hint: "sf_file_settle_hint" },
  { group: "agents", section: "agents", key: "file_max_wait_seconds", label: "sf_file_max_wait", kind: "num", min: 0, hint: "sf_file_max_wait_hint" },
  { group: "agents", section: "agents", key: "trigger_wake_seconds", label: "sf_trigger_wake", kind: "num", min: 0, hint: "sf_trigger_wake_hint" },
  // [swarm] network (docs/SPEC.md §7.2): "" inherits the general setting; the hint says what this machine gives
  { group: "network", section: "swarm", key: "network", label: "sf_network", kind: "choice", options: ["on", "off"], optionKey: "net_" },
  // [swarm] clarify (docs/SPEC.md §3 "Clarify mode"): questions pause the swarm, a new planning task asks first
  { group: "clarify", section: "swarm", key: "clarify", label: "sf_clarify", kind: "bool", hint: "sf_clarify_hint" },
  // thread sessions only (docs/SPEC.md §22.8): the goal rule is the session's own (frozen at create: no inherit option,
  // never cleared), the digest batching age
  { group: "thread", section: "swarm", key: "goal_rule", label: "sf_goal_rule", kind: "choice", options: ["democracy", "veto"], optionKey: "goal_rule_", inherit: false, modes: ["thread"] },
  { group: "thread", section: "agents", key: "digest_seconds", label: "sf_digest", kind: "num", min: 10, hint: "sf_digest_hint", modes: ["thread"] },
];
/** The fields of the dialog in a work mode: a field without `modes` is in both. */
function sessionFields(mode = "board", fields = SESSION_FIELDS) {
  return fields.filter((f) => !Array.isArray(f.modes) || f.modes.includes(mode));
}
function sessionFieldId(f) { return `sf-${f.section}-${f.key}`; }
/** The session's own value of a field; undefined when it inherits the global one. */
function sessionOverride(overrides, f) {
  const section = overrides && overrides[f.section];
  return section && typeof section === "object" && section[f.key] !== null && section[f.key] !== "" ? section[f.key] : undefined;
}
/** What a field's text means: {value} (null for an empty field: the global value) or {error}. */
function parseSessionField(f, text) {
  const raw = String(text ?? "").trim();
  if (raw === "") return { value: null };
  if (f.kind === "choice") return f.options.includes(raw) ? { value: raw } : { error: t("sf_bad_choice", { field: t(f.label) }) };
  if (f.kind === "bool") {
    if (raw === "true" || raw === "false") return { value: raw === "true" };
    return { error: t("sf_bad_choice", { field: t(f.label) }) };
  }
  if (f.kind === "auto" && raw.toLowerCase() === "auto") return { value: "auto" };
  const ok = f.kind === "num" ? /^\d+([.,]\d+)?$/.test(raw) : /^\d+$/.test(raw);
  const value = Number(raw.replace(",", "."));
  if (ok && Number.isFinite(value) && value <= Number.MAX_SAFE_INTEGER && value >= f.min) return { value };
  const key = f.kind === "auto" ? "sf_bad_auto" : f.kind === "num" ? "sf_bad_num" : "sf_bad_int";
  return { error: t(key, { field: t(f.label), min: f.min }) };
}
/** {patch, errors} of the dialog's texts ({"section.key": text}): the "settings" of PATCH /api/sessions/{sid} with
 * only the keys that differ from the session's overrides (an emptied field is null: the global value again), and
 * [{field, text}] for the invalid ones. */
function sessionSettingsPatch(texts, overrides, fields = SESSION_FIELDS, defaults = null) {
  const patch = {}, errors = [];
  for (const f of fields) {
    const parsed = parseSessionField(f, texts[`${f.section}.${f.key}`]);
    if (parsed.error) { errors.push({ field: f, text: parsed.error }); continue; }
    const own = sessionOverride(overrides, f);
    if (f.inherit === false) {
      // a value of the session's own (the thread's goal rule): never cleared, sent only when it changed from what
      // the select started at (the session's value, else the global one)
      const start = own !== undefined ? own : defaults && defaults[f.section] ? defaults[f.section][f.key] : undefined;
      if (parsed.value !== null && String(start ?? "") !== String(parsed.value)) (patch[f.section] = patch[f.section] || {})[f.key] = parsed.value;
      continue;
    }
    // a value stored as text ("4" in a hand-edited file) is the same as the number
    const same = parsed.value === null ? own === undefined : own !== undefined && String(own).trim().toLowerCase() === String(parsed.value);
    if (!same) (patch[f.section] = patch[f.section] || {})[f.key] = parsed.value;
  }
  return { patch, errors };
}
/** The hint of the context field: a model profile's own window wins over this one (and the session's profile has one). */
function contextHint(config) {
  const profile = config && config.agents ? config.agents.default_model : null;
  const own = profile && config.models && config.models[profile] ? config.models[profile].context_tokens : null;
  return t("sf_context_hint") + (own ? "; " + t("sf_context_profile", { profile, n: own }) : "");
}
/** What a session without network gets here (netoff.shown: "docker" | "netns" | "env" | "container"; unknown: what each
 * platform gets), said honestly: only Docker and Linux isolate. */
function networkHint(isolation) {
  return t(["docker", "netns", "env", "container"].includes(isolation) ? `net_hint_${isolation}` : "net_hint_unknown");
}
/** The per-session groups of the dialog: each input holds the session's own value, its placeholder the global one
 * (a select: its first option, which inherits it). `isolation`: the network hint's (networkHint). */
function sessionFieldsHtml(overrides, defaults, config, fields = SESSION_FIELDS, isolation = null, mode = "board") {
  fields = sessionFields(mode, fields);   // a field hidden in the mode is never rendered (nor read, nor sent)
  const thread = mode === "thread";
  const hintOf = (f) => {
    if (f.key === "context_tokens") return contextHint(config);
    if (f.key === "network") return networkHint(isolation);
    // a thread session has no planning task: the hints name the clarify asker and #2 instead
    if (thread && f.hint === "sf_plan_hint") return t("sf_plan_hint_thread");
    if (thread && f.hint === "sf_clarify_hint") return t("sf_clarify_thread_hint");
    return f.hint ? t(f.hint) : "";
  };
  const field = (f) => {
    const own = sessionOverride(overrides, f);
    const inherited = defaults && defaults[f.section] ? defaults[f.section][f.key] : undefined;
    const text = hintOf(f);
    const hint = text ? ` <span class="hint">${esc(text)}</span>` : "";
    if (f.kind === "choice" || f.kind === "bool") {
      const label = (v) => t(`${f.optionKey || "net_"}${v}`);
      // inherit: false (the goal rule): no «как в общих настройках», the select starts at the session's value, else
      // the global one
      const start = f.inherit === false ? String(own ?? inherited ?? f.options[0]) : String(own ?? "");
      const options = f.kind === "bool"
        ? [["", t("sf_inherit", { value: t(inherited ? "b_on" : "b_off") })],
           ["true", t("b_on")], ["false", t("b_off")]]
        : [...(f.inherit === false ? [] : [["", t("sf_inherit", { value: label(inherited ?? f.options[0]) })]]),
           ...f.options.map((v) => [v, label(v)])];
      return `<label class="field"><span>${esc(t(f.label))}${hint}</span><select id="${sessionFieldId(f)}">${options.map(([v, l]) =>
        `<option value="${esc(v)}"${start === v ? " selected" : ""}>${esc(l)}</option>`).join("")}</select></label>`;
    }
    const inputMode = f.kind === "int" ? "numeric" : f.kind === "num" ? "decimal" : "text";
    return `<label class="field"><span>${esc(t(f.label))}${hint}</span><input id="${sessionFieldId(f)}" inputmode="${inputMode}" autocomplete="off" value="${esc(own ?? "")}" placeholder="${esc(inherited ?? "")}" data-empty-edit></label>`;
  };
  const group = (name, title) => {
    const items = fields.filter((f) => f.group === name);
    if (!items.length && name === "thread") return "";   // (a board session has no «Тред» group)
    return `<div class="section-title">${esc(title)}</div>
    <div class="form-grid">${items.map(field).join("")}</div>`;
  };
  return group("jobs", t("sg_jobs")) + group("agents", t("agents")) + group("network", t("sg_network"))
    + group("clarify", t("sg_clarify")) + group("thread", t("sg_thread"))
    + `<p class="muted" style="font-size:12px;margin:10px 0 0">${esc(t("sf_hint"))}</p>`;
}
/** The read-only line at the top of the ⚙ dialog: the session's work mode, chosen when it was created. */
function modeLineHtml(mode) {
  return `<p class="mode-line muted">${esc(t("sf_mode_line", { mode: t(mode === "thread" ? "mode_thread" : "mode_board") }))}</p>`;
}

async function settingsModal() {
  const lim = S.state.swarm.limits;
  const cost = Number(lim.max_cost_usd) || 0, maxAgents = Number(lim.max_agents) || 1;
  // a launcher session also gets its own background-job limits and agents' parameters; the main session (the
  // global settings themselves) and a standalone swarm app keep them in the general settings
  const sid = sessionSid();
  const perSession = Boolean(sid && sid !== "main");
  let session = null;
  if (perSession) {
    // ⚙ stays disabled while loading: the click shows something is happening, and a second one does not open it twice
    const btn = $("#settings-btn");
    if (btn) btn.disabled = true;
    try {
      const [detail, global] = await Promise.all([launcherApi(`/api/sessions/${encodeURIComponent(sid)}`), launcherApi("/api/settings")]);
      session = { overrides: detail.session.overrides || {}, config: detail.config, defaults: global.settings,
                  isolation: global.network_isolation || null };
    } catch (e) { toast(t("sf_load_failed", { error: errText(e) }), "err"); }
    finally { if (btn) btn.disabled = false; }
    // a modal opened while loading (a task with a half-typed comment, say) is not replaced behind the user's back
    if (modalOpen()) return;
  }
  const muted = (key) => `<p class="muted" style="font-size:12px;margin:10px 0 0">${esc(t(key))}</p>`;
  // the session's work mode from the snapshot (also for main and a standalone run): shown, never an input, so the
  // patch never carries swarm.mode; the fields of the other mode are neither rendered, read nor sent
  const mode = sessionMode();
  const fields = sessionFields(mode);
  openModal(`<div class="modal-head"><h3>${esc(t("settings"))}</h3><button class="icon-btn" type="button" data-close title="${esc(t("close"))}" aria-label="${esc(t("close"))}"><i class="ic ic-close"></i></button></div>
    ${modeLineHtml(mode)}
    <div class="form-grid">
      <label class="field"><span>${esc(t("max_cost"))}</span><input id="s-cost" type="number" min="0" step="0.5" value="${cost}"></label>
      <label class="field"><span>${esc(t("max_agents"))}</span><input id="s-agents" type="number" min="1" step="1" value="${maxAgents}"></label>
    </div>
    ${session ? sessionFieldsHtml(session.overrides, session.defaults, session.config, fields, session.isolation, mode)
      : muted(perSession ? "sf_not_loaded" : "sf_general_only")}
    <div class="modal-actions"><button class="btn" type="button" data-close>${esc(t("cancel"))}</button><button class="btn primary" id="s-save" type="button">${esc(t("save"))}</button></div>`);
  $("#s-save").addEventListener("click", async () => {
    const args = limitsArgs($("#s-cost").value, $("#s-agents").value);
    if (!args) { toast(t("invalid_limits"), "err"); return; }
    let patch = {};
    if (session) {
      const texts = Object.fromEntries(fields.map((f) => [`${f.section}.${f.key}`, $("#" + sessionFieldId(f)).value]));
      const result = sessionSettingsPatch(texts, session.overrides, fields, session.defaults);
      if (result.errors.length) { toast(result.errors[0].text, "err"); $("#" + sessionFieldId(result.errors[0].field)).focus(); return; }
      patch = result.patch;
    }
    // first the session settings (a stopped session takes them too); swarm_control only when the limits changed
    let saved = false;
    if (Object.keys(patch).length) {
      try {
        const data = await launcherApi(`/api/sessions/${encodeURIComponent(sid)}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ settings: patch }) });
        session.overrides = data.session.overrides || {};  // a second save (after a failed limits change) does not resend them
        // stored now: closing the dialog after a failed limits change does not offer to discard them
        if (S.modalInitial) for (const f of fields) S.modalInitial.set(sessionFieldId(f), $("#" + sessionFieldId(f)).value);
        saved = true;
      } catch (e) { toast(errText(e), "err"); return; }
    }
    if (args.max_cost_usd !== cost || args.max_agents !== maxAgents) {
      const res = await act("swarm_control", args);
      // the dialog stays open on the limits' error; say that the session settings did get through
      if (!res.ok) { if (saved) toast(t("sf_saved_part")); return; }
    } else if (saved) toast(t("saved"));
    closeModal(true);
  });
}

/* ---------------------------------------------------------------- MCP & triggers */
function renderMcp() {
  const items = (S.state.mcp || []).slice().sort((a, b) => (a.status === "removed") - (b.status === "removed"));
  const cls = { active: "done", failed: "err", rejected: "err", pending: "warn" };
  setHtml($("#mcp-list"), items.length ? items.map((s) => `<div class="item${s.status === "removed" ? " dim" : ""}">
    <div class="item-head"><b>${esc(s.name)}</b><span class="badge ${cls[s.status] || ""}">${esc(tv("mcp_", s.status))}</span>
      <span class="badge plain">${esc(tv("origin_", s.origin))}</span>
      <span class="badge plain">${esc(tv("scope_", s.scope))}${s.scope === "task" && s.task_id ? ` <button type="button" class="link" data-open-task="${Number(s.task_id)}">#${Number(s.task_id)}</button>` : ""}</span>
      ${s.owner ? `<span class="muted">${esc(t("owner"))}: ${esc(displayName(s.owner))}</span>` : ""}
      ${s.digest ? `<span class="muted" title="sha256 ${esc(s.digest)}">sha256 ${esc(s.digest.slice(0, 12))}</span>` : ""}
      ${s.status === "pending" ? `<span class="spacer"></span><button class="btn small primary" data-mcp-approve="${esc(s.name)}" data-mcp-digest="${esc(s.digest || "")}" type="button">${esc(t("approve_mcp"))}</button>
      <button class="btn small danger" data-mcp-reject="${esc(s.name)}" type="button">${esc(t("reject_mcp"))}</button>` : ""}</div>
    <div class="desc">${md(s.description || "")}</div>
    ${(s.tools || []).length ? `<div class="tools">${s.tools.map((x) => `<code>${esc(x)}</code>`).join("")}</div>` : ""}
    ${s.error ? `<pre class="muted err-text">${esc(s.error)}</pre>` : ""}
  </div>`).join("") : `<div class="empty">${esc(t("no_mcp"))}</div>`);
}

function rejectMcp(name) {
  const comment = prompt(t("reject_reason"), "");
  if (comment === null) return null; // the user cancelled: do not reject
  return act("mcp_approve", { name, approve: false, comment: comment.trim() });
}

function deleteTrigger(id) {
  if (!confirm(t("trigger_delete_confirm", { id }))) return null;
  return act("trigger_delete", { trigger_id: id });
}

/** The fires of a repeating trigger whose notice waits for the wake limit ([agents] trigger_wake_seconds): `key` with
 * their number and wake-up time after `sep`, or "" when none is held. */
function heldText(trigger, key, sep = "") {
  const n = Number(trigger && trigger.held) || 0;
  return n > 0 && trigger.wake_at ? sep + t(key, { n, time: fmtTime(trigger.wake_at) }) : "";
}

function renderTriggers() {
  const items = S.state.triggers || [];
  setHtml($("#trigger-list"), items.length ? items.map((x) => `<div class="item">
    <div class="item-head"><b>#${Number(x.id)}</b><span class="cond">${esc(x.condition)}</span>${x.once ? "" : `<span class="badge" title="${esc(t("periodic"))}"><i class="ic ic-repeat"></i></span>`}
      <span class="muted">${esc(t("owner"))}: ${esc(displayName(x.owner))} · ${esc(t("fired"))}: ${Number(x.fire_count) || 0}${esc(heldText(x, "trigger_held", " · "))}</span>
      <span class="spacer"></span><button class="btn small danger" data-trigger-del="${Number(x.id)}" type="button">${esc(t("delete"))}</button></div>
    ${x.note ? `<div class="desc">${md(x.note)}</div>` : ""}
    ${x.actions && JSON.stringify(x.actions) !== '[{"type":"wake"}]' ? `<div class="desc"><code>${esc(JSON.stringify(x.actions))}</code></div>` : ""}
    ${x.last_error ? `<div class="desc err-text">${esc(x.last_error)}</div>` : ""}
  </div>`).join("") : `<div class="empty">${esc(t("no_triggers"))}</div>`);
}

/* ---------------------------------------------------------------- skills (docs/SPEC.md §18.4, §19) */
/** GET /api/skills of this session: the library and Claude Code's skills (the attach dialog, the standalone library)
 * and, per attached skill, the digest of its own source now (the cards' Update and "source gone"). */
async function loadSkillData() {
  const seq = S.skillSeq = (S.skillSeq || 0) + 1;
  try {
    const data = await api("/api/skills");
    if (seq !== S.skillSeq) return null;
    S.skillData = data;
    if (S.tab === "skills" && S.state) renderSkills();
    return data;
  } catch (e) { console.error(e); return null; }
}
const scheduleSkillData = makeScheduler(() => loadSkillData());

/** The skills an agent of `role` has as its own: the attached ones whose catalog roles include it. */
function roleSkillsOf(role) {
  const key = String(role || "").trim().replace(/\s+/g, " ").toLowerCase();
  if (!key) return [];
  return (S.state?.skills || []).filter((s) => (s.roles || []).some((r) => String(r).trim().replace(/\s+/g, " ").toLowerCase() === key))
    .map((s) => s.name);
}
function skillChipsHtml(names) {
  return names && names.length ? `<div class="skill-roles-chips">${names.map((n) => `<span class="badge plain"><i class="ic ic-skill"></i>${esc(n)}</span>`).join("")}</div>` : "";
}
/** "changed" when the skill's own source (the library entry for `library`, the Claude Code folder for
 * claude-user / claude-project, the host's library) has another digest now, "gone" when it no longer exists, "same";
 * null for a member's proposal (it has no source: its owner proposes again) or while the digests are not loaded. */
function skillSourceState(skill, data = S.skillData) {
  if (!skill || skill.from === "agent" || !data) return null;
  const item = (data.attached || []).find((a) => a.name === skill.name);
  if (!item || !("source_digest" in item)) return null;
  if (item.source_digest === null) return "gone";
  return item.source_digest !== skill.digest ? "changed" : "same";
}
/** Why a skill's packages are not installed automatically (skill_deps reasons), in the UI language. */
function depsReason(reason) {
  const r = reason || {};
  const code = { off: "sk_reason_off", proposals: "sk_reason_proposals", network: "sk_reason_network", unavailable: "sk_reason_unavailable",
                 python: "sk_reason_python", unsupported: "sk_reason_unsupported" }[r.code] || "sk_reason_off";
  return t(code, { detail: r.detail || "", need: r.need || "", have: r.have || "" });
}
/** The "Packages" rows of an attached skill (snapshot `deps`, one per ecosystem): ready (the Python to run its
 * scripts with, click to copy), installing, failed (the error, the log, Reinstall) or manual (why). */
function skillDepsHtml(skill) {
  const rows = (skill.deps || []).map((d) => {
    const eco = String(d.ecosystem || "");
    const key = `${skill.name}|${eco}`;
    const files = esc((d.files || []).join(", "));
    const head = `<span class="sk-label">${esc(t("sk_pkgs"))} · ${esc(eco)}</span>`;
    let body = "", after = "";
    if (d.status === "ready") {
      const path = d.python || d.view || d.node_modules || "";
      body = `<span class="badge done">${esc(t("sk_pkgs_ready"))}</span><span class="muted">${files}</span>`
        + (path ? `<code class="copy" data-copy="${esc(path)}" title="${esc(t("copy_hint"))}">${esc(path)}</code>` : "");
    } else if (d.status === "installing") {
      const hint = d.other_process ? t("sk_pkgs_other") : d.queued ? t("sk_pkgs_queued") : "";
      body = `<span class="badge">${esc(t("sk_pkgs_installing"))}</span><span class="muted">${files}${hint ? " · " + esc(hint) : ""}</span>`;
    } else if (d.status === "failed") {
      const log = S.skillLogs[key];
      body = `<span class="badge err">${esc(t("sk_pkgs_failed"))}</span><span class="muted">${files}</span>
        <button class="btn small" type="button" data-skill-log="${esc(key)}">${esc(t(log ? "sk_pkgs_hide_log" : "sk_pkgs_log"))}</button>
        <button class="btn small" type="button" data-skill-reinstall="${esc(key)}"><i class="ic ic-refresh"></i>${esc(t("sk_pkgs_reinstall"))}</button>
        ${d.error ? `<div class="sk-pkg-err">${esc(d.error)}</div>` : ""}`;
      if (log) after = `<pre class="sk-log">${esc(log.loading ? "…" : log.text)}</pre>`;
    } else {
      body = `<span class="badge plain">${esc(t("sk_pkgs_manual"))}</span><span class="muted">${files} · ${esc(depsReason(d.reason))}</span>`;
    }
    return `<div class="sk-pkg">${head}${body}</div>${after}`;
  });
  return rows.length ? `<div class="sk-pkgs">${rows.join("")}</div>` : "";
}
/** The files, the package preview and SKILL.md (formatted: markdown.js) of a skill shown open. */
function skillPreviewHtml(data, proposal = false) {
  if (!data) return "";
  if (data.loading) return `<div class="sk-show muted">…</div>`;
  if (data.failed) return `<div class="sk-show err-text">${esc(data.failed)}</div>`;
  const files = (data.files_list || []).map((f) => `<li><code>${esc(f.path)}</code> <span class="muted">${esc(SK.fmtSize(f.size))}</span></li>`).join("");
  const deps = SK.previewLine(t, data.deps, data.install || (S.skillData && S.skillData.install), proposal);
  return `<div class="sk-show">${files ? `<div class="sk-files"><span class="sk-label">${esc(t("sk_files_title"))}</span><ul>${files}</ul></div>` : ""}
    ${deps ? `<div class="sk-deps">${esc(deps)}</div>` : ""}${md(SK.bodyOf(data.skill_md))}</div>`;
}
/** One attached skill: its badges (where it came from, its owner, the library decision of a proposal, the roles
 * that list it or brought it, only-when-asked, its size), its buttons and its packages. */
function skillCardHtml(s) {
  const badges = [`<span class="badge plain">${esc(s.from)}</span>`];
  if (s.owner) badges.push(`<span class="muted">${esc(t("sk_owner", { owner: s.owner }))}</span>`);
  if (s.library === "pending") badges.push(`<span class="badge warn">${esc(t("sk_lib_pending"))}</span>`);
  else if (s.library === "saved") badges.push(`<span class="badge done">${esc(t("sk_lib_saved"))}</span>`);
  else if (s.library === "rejected") badges.push(`<span class="badge plain" title="${esc(s.comment || "")}">${esc(t("sk_lib_rejected"))}</span>`);
  for (const role of s.roles || []) badges.push(`<span class="badge">${esc(t("sk_role", { role }))}</span>`);
  const brought = /^role:(.+)$/.exec(String(s.attached_via || ""));
  if (brought) badges.push(`<span class="badge plain">${esc(t("sk_by_role", { role: brought[1] }))}</span>`);
  if (s.manual) badges.push(`<span class="badge plain" title="${esc(t("sk_manual_hint"))}">${esc(t("sk_manual"))}</span>`);
  badges.push(`<span class="badge plain">${esc(t("sk_files", { n: Number(s.files) || 0, size: SK.fmtSize(s.size) }))}</span>`);
  const source = skillSourceState(s);
  if (source === "gone") badges.push(`<span class="badge warn" title="${esc(t("sk_source_gone_hint"))}">${esc(t("sk_source_gone"))}</span>`);
  const shown = S.skillShown[s.name];
  const buttons = [`<button class="btn small" type="button" data-skill-show="${esc(s.name)}">${esc(t(shown ? "sk_hide" : "sk_show"))}</button>`];
  if (s.library === "pending") {
    buttons.push(`<button class="btn small primary" type="button" data-skill-save="${esc(s.name)}">${esc(t("sk_save"))}</button>`,
                 `<button class="btn small" type="button" data-skill-nosave="${esc(s.name)}">${esc(t("sk_nosave"))}</button>`);
  }
  if (source === "changed") buttons.push(`<button class="btn small" type="button" data-skill-update="${esc(s.name)}" title="${esc(t("sk_update_hint"))}"><i class="ic ic-refresh"></i>${esc(t("sk_update"))}</button>`);
  buttons.push(`<button class="btn small danger" type="button" data-skill-detach="${esc(s.name)}">${esc(t("sk_detach"))}</button>`);
  return `<div class="item skill" data-skill="${esc(s.name)}">
    <div class="item-head"><i class="ic ic-skill"></i><b>${esc(s.name)}</b>${badges.join("")}<span class="spacer"></span>${buttons.join("")}</div>
    <div class="desc">${md(s.description || "")}</div>
    ${skillDepsHtml(s)}
    ${skillPreviewHtml(shown, s.from === "agent" || s.from === "claude-project")}
  </div>`;
}
/** The library section of a standalone `dreamteam run` (no home page to manage it): Show and Delete per entry. */
function skillLibraryHtml(data) {
  if (BASE || !data) return "";
  const entries = data.library || [];
  const rows = entries.map((e) => {
    const shown = S.libShown[e.name];
    return `<div class="item${e.error ? " dim" : ""}"><div class="item-head"><i class="ic ic-skill"></i><b>${esc(e.name)}</b><span class="badge plain">${esc(e.origin || "folder")}</span>
      ${e.changed_outside ? `<span class="badge warn">${esc(t("sk_changed_outside"))}</span>` : ""}<span class="spacer"></span>
      ${e.error ? "" : `<button class="btn small" type="button" data-skill-libshow="${esc(e.name)}">${esc(t(shown ? "sk_hide" : "sk_show"))}</button>`}
      <button class="btn small danger" type="button" data-skill-libdel="${esc(e.name)}">${esc(t("sk_lib_delete"))}</button></div>
      <div class="desc">${e.error ? `<span class="err-text">${esc(e.error)}</span>` : md(e.description || "")}</div>${skillPreviewHtml(shown)}</div>`;
  }).join("") || `<div class="empty">${esc(t("sk_lib_empty", { dir: data.library_dir || "" }))}</div>`;
  return `<details class="skill-lib"${S.skillLibOpen ? " open" : ""}><summary>${esc(t("sk_library"))} · <code>${esc(data.library_dir || "")}</code></summary>
    <div class="cards-list">${rows}</div></details>`;
}
function renderSkills() {
  const items = (S.state && S.state.skills) || [];
  setHtml($("#skill-list"), items.length ? items.map(skillCardHtml).join("") : `<div class="empty">${esc(t("sk_empty"))}</div>`);
  setHtml($("#skill-library"), skillLibraryHtml(S.skillData));
}

/** What the attach dialog offers: every skill of the library, Claude Code's (the workspace's .claude/skills too,
 * labelled) and the host's library that is not attached under its name, each with its reference. */
function attachRows(data, attached) {
  const names = new Set((attached || []).map((s) => s.name));
  const out = [];
  const add = (entry, origin) => {
    if (!entry || entry.error || names.has(entry.name)) return;
    out.push({ entry, origin, ref: origin === "library" ? `library:${entry.name}` : `${origin}:${entry.name}` });
  };
  for (const e of (data && data.library) || []) add(e, "library");
  for (const e of (data && data.claude) || []) add(e, e.origin || "claude-user");
  for (const e of (data && data.host) || []) add(e, "host-library");
  return out;
}
/** Why attaching a row asks first: a library entry changed outside DreamTeam, a workspace skill agents can write. */
function attachWarnings(entry) {
  return [entry.changed_outside ? t("sk_changed_outside") : "", entry.agent_writable ? t("sk_agent_writable") : ""].filter(Boolean);
}
function attachRowHtml(row) {
  const e = row.entry;
  const shown = S.attachShown[row.ref];
  const lib = { same: t("sk_in_lib"), different: t("sk_diff_lib") }[e.library];
  const warns = attachWarnings(e).map((w) => `<span class="badge warn"><i class="ic ic-alert"></i>${esc(w)}</span>`).join("");
  return `<div class="sk-attach-row"><div class="item-head"><i class="ic ic-skill"></i><b>${esc(e.name)}</b><span class="badge plain">${esc(row.origin)}</span>
      ${lib ? `<span class="badge plain">${esc(lib)}</span>` : ""}${warns}${e.manual ? `<span class="badge plain">${esc(t("sk_manual"))}</span>` : ""}<span class="spacer"></span>
      <button class="btn small" type="button" data-skill-preview="${esc(row.ref)}">${esc(t(shown ? "sk_hide" : "sk_show"))}</button>
      <button class="btn small primary" type="button" data-skill-attach="${esc(row.ref)}">${esc(t("sk_attach_btn"))}</button></div>
    <div class="desc">${md(e.description || "")}</div>${skillPreviewHtml(shown, !!e.agent_writable)}</div>`;
}
function renderAttachList() {
  const box = $("#sk-attach-list");
  if (!box) return;
  const rows = attachRows(S.skillData, S.state && S.state.skills);
  setHtml(box, rows.map(attachRowHtml).join("") || `<div class="empty">${esc(t("sk_attach_none"))}</div>`);
}
/** «Подключить скилл»: the library's and Claude Code's skills not attached yet (each with its preview), and the add
 * form whose imports are attached at once. */
async function attachSkillModal() {
  await loadSkillData();
  S.attachShown = {};
  openModal(`<div class="modal-head"><h3><i class="ic ic-skill"></i> ${esc(t("sk_attach_title"))}</h3><button class="icon-btn" type="button" data-close title="${esc(t("close"))}" aria-label="${esc(t("close"))}"><i class="ic ic-close"></i></button></div>
    <div class="sk-attach-list" id="sk-attach-list"></div>
    <div class="section-title">${esc(t("sk_add_new"))}</div>
    <div id="sk-attach-add"></div>
    <div class="modal-actions"><button class="btn" type="button" data-close>${esc(t("close"))}</button></div>`, { focus: false });
  renderAttachList();
  const box = $("#sk-attach-add");
  if (box && box.querySelector) {
    SK.mount(box, { t, esc, attach: true, post: (body) => apiRaw("/api/skills", body), limits: () => S.skillData && S.skillData.limits,
                    sandbox: () => S.skillData && S.skillData.sandbox,
                    onImported: () => { scheduleRefresh(); loadSkillData().then(renderAttachList); } });
  }
}
/** The preview of a row (attach dialog: `ref` "origin:name"), of an attached skill (its session copy) or of a
 * library entry (standalone): GET /api/skills/{name}?from=… */
async function toggleSkillPreview(store, key, name, from, render) {
  if (store[key]) { delete store[key]; render(); return; }
  store[key] = { loading: true };
  render();
  try { store[key] = await api(`/api/skills/${encodeURIComponent(name)}?from=${encodeURIComponent(from)}`); }
  catch (e) { store[key] = { failed: errText(e) }; }
  render();
}
async function attachSkill(ref) {
  const row = attachRows(S.skillData, S.state && S.state.skills).find((r) => r.ref === ref);
  if (!row) return null;
  const warns = attachWarnings(row.entry);
  if (warns.length && !confirm(t("sk_attach_anyway", { name: row.entry.name, why: warns.join("; ") }))) return null;
  const res = await act("skill_attach", { name: ref });
  if (res.ok) { await refresh(); await loadSkillData(); renderAttachList(); }
  return res;
}
async function detachSkill(name) {
  if (!confirm(t("sk_detach_confirm", { name }))) return null;
  const res = await act("skill_detach", { name });
  scheduleSkillData(300);
  return res;
}
/** Save a member's proposal to the library; another skill of that name there asks before replacing it. */
async function saveSkill(name) {
  let res;
  try { res = await post("/api/act/skill_approve", { name, approve: true }); }
  catch (e) { toast(actError(e), "err"); return { ok: false }; }
  if (!res.ok && /already has a different skill/i.test(String(res.result || "")) && confirm(t("sk_replace_lib", { name }))) {
    return act("skill_approve", { name, approve: true, replace: true });
  }
  toast(res.result, res.ok ? "" : "err");
  scheduleRefresh();
  return res;
}
function rejectSkill(name) {
  const comment = prompt(t("sk_nosave_reason"), "");
  if (comment === null) return null;   // cancelled: nothing decided
  return act("skill_approve", { name, approve: false, comment: comment.trim() });
}
/** «Обновить»: copied again from the skill's own source (`<from>:<name>`), never from another source of that name. */
async function updateSkill(name) {
  const skill = ((S.state && S.state.skills) || []).find((s) => s.name === name);
  if (!skill || skill.from === "agent") return null;
  const res = await act("skill_attach", { name: `${skill.from}:${name}`, replace: true });
  scheduleSkillData(300);
  return res;
}
async function toggleSkillLog(key) {
  if (S.skillLogs[key]) { delete S.skillLogs[key]; renderSkills(); return; }
  const [name, ecosystem] = key.split("|");
  S.skillLogs[key] = { loading: true };
  renderSkills();
  try {
    const data = await api(`/api/skills/${encodeURIComponent(name)}/deps-log?ecosystem=${encodeURIComponent(ecosystem)}`);
    S.skillLogs[key] = { text: `${data.path || ""}\n${data.log || ""}`.trim() };
  } catch (e) { S.skillLogs[key] = { text: errText(e) }; }
  renderSkills();
}
function reinstallSkill(key) {
  const [name, ecosystem] = key.split("|");
  delete S.skillLogs[key];
  return act("skill_reinstall", { name, ecosystem });
}
async function deleteLibrarySkill(name) {
  if (!confirm(t("sk_lib_delete_confirm", { name }))) return;
  try {
    const resp = await fetch(`${BASE}/api/skills/${encodeURIComponent(name)}?confirm=${encodeURIComponent(name)}`, { method: "DELETE" });
    if (!resp.ok) throw new Error(responseError(resp.status, await resp.text()));
    toast(t("sk_lib_deleted", { name }));
    delete S.libShown[name];
  } catch (e) { toast(errText(e), "err"); }
  loadSkillData();
}

/* ---------------------------------------------------------------- background jobs */
function nowSeconds() { return Date.now() / 1000; }
/** "45 с", "12 мин", "2 ч 05 мин": a duration as the hub words it for the agents (jobs.fmt_duration). */
function fmtDur(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  if (total < 60) return t("dur_s", { n: total });
  const minutes = Math.floor(total / 60);
  if (minutes < 60) return t("dur_min", { n: minutes });
  return t("dur_h", { h: Math.floor(minutes / 60), m: String(minutes % 60).padStart(2, "0") });
}
/** The agents' running background jobs (all, or `owner`'s) from the state. */
function runningJobs(owner) {
  return (S.state?.jobs || []).filter((j) => j.status === "running" && (owner === undefined || j.owner === owner));
}
function jobLabel(job) { return job && job.id !== undefined && job.id !== null ? `j${Number(job.id)}` : "?"; }
/** "node.exe ×2, python.exe" */
function processNames(names) {
  const counts = new Map();
  for (const n of Array.isArray(names) ? names : []) if (n) counts.set(String(n), (counts.get(String(n)) || 0) + 1);
  return Array.from(counts, ([n, c]) => (c > 1 ? `${n} ×${c}` : n)).join(", ");
}
/** [badge class, text] of a job's state: running (for how long), how it ended, stopped (why) or lost. */
function jobState(job) {
  if (job.status === "running") return ["", t("job_running", { t: fmtDur(nowSeconds() - job.started_at) })];
  if (job.status === "lost") return ["err", t("job_lost")];
  if (job.status === "stopped") {
    return [job.reason === "lifetime" ? "warn" : "plain", I18N.en["job_stopped_" + job.reason] ? t("job_stopped_" + job.reason) : t("job_stopped")];
  }
  if (job.exit_code !== null && job.exit_code !== undefined) return [Number(job.exit_code) === 0 ? "done" : "err", t("job_ended_code", { code: job.exit_code })];
  return ["done", t("job_ended")];
}
/** A log the Files tab can open: workspace-relative (the data_dir fallback is an absolute path outside it). */
function workspaceLog(log) { return typeof log === "string" && log !== "" && !/^(?:[A-Za-z]:)?[\\/]/.test(log); }

function jobCardHtml(job) {
  const id = Number(job.id);
  const running = job.status === "running";
  const [cls, state] = jobState(job);
  const open = S.jobOpen.has(id);
  const meta = [];
  const names = running ? processNames(job.processes) : "";
  if (names) meta.push(esc(names));
  if (!running && job.ended_at) meta.push(`${esc(t("job_took", { t: fmtDur(job.ended_at - job.started_at) }))} · ${esc(fmtTime(job.ended_at))}`);
  if (job.log) meta.push(workspaceLog(job.log) ? `<button type="button" class="link" data-job-log="${esc(job.log)}" title="${esc(t("job_log_hint"))}">${esc(job.log)}</button>` : `<code>${esc(job.log)}</code>`);
  const output = S.jobOutputs[id];
  // silent for more than jobs.SILENT_MINUTES (the hub says since when; a job.silent event refreshes the state)
  const silentSince = running ? Number(job.silent_since) || 0 : 0;
  const silent = silentSince ? `<span class="badge warn" title="${esc(t("job_silent_hint"))}"><i class="ic ic-clock"></i>${esc(t("job_silent", { t: fmtDur(nowSeconds() - silentSince) }))}</span>` : "";
  return `<div class="item job${running ? "" : " dim"}" data-job="${id}">
    <div class="item-head"><b>${esc(jobLabel(job))}</b><span class="chip">${avatar(job.owner, "sm")}${esc(displayName(job.owner))}</span>
      <span class="badge ${cls}">${esc(state)}</span>${silent}<span class="badge plain">${esc(tv("job_origin_", job.origin))}</span>
      <span class="spacer"></span><button class="btn small" type="button" data-job-out="${id}" aria-expanded="${open}">${esc(t(open ? "job_hide" : "job_output"))}</button>
      ${running ? `<button class="btn small danger" type="button" data-job-stop="${id}">${esc(t("job_stop"))}</button>` : ""}</div>
    <div class="job-cmd"><code>${esc(job.command)}</code></div>
    ${meta.length ? `<div class="desc">${meta.join(" · ")}</div>` : ""}
    ${open ? `<pre class="job-output" data-job-pre="${id}">${esc(output === undefined ? "…" : output)}</pre>` : ""}
  </div>`;
}

/** The Jobs tab: one card per job of the state (the running ones, then those ended in the last hour). An open output
 * keeps its scroll position, and one scrolled to its end follows the new output. */
function renderJobs() {
  const box = $("#job-list");
  const items = (S.state && S.state.jobs) || [];
  const scrolls = {};
  $$("pre[data-job-pre]", box).forEach((p) => { scrolls[p.dataset.jobPre] = nearBottom(p) ? null : p.scrollTop; });
  // the cards are rebuilt while jobs run: a focused button keeps the focus (keyboard users)
  const active = document.activeElement;
  const attr = active && box.contains && box.contains(active)
    ? ["data-job-out", "data-job-stop", "data-job-log"].find((a) => active.hasAttribute(a)) : null;
  const refocus = attr ? `[${attr}="${CSS.escape(active.getAttribute(attr))}"]` : null;
  setHtml(box, items.length ? items.map(jobCardHtml).join("") : `<div class="empty">${esc(t("jobs_empty"))}</div>`);
  $$("pre[data-job-pre]", box).forEach((p) => { const s = scrolls[p.dataset.jobPre]; p.scrollTop = s === undefined || s === null ? p.scrollHeight : s; });
  if (refocus && !box.contains(document.activeElement)) box.querySelector(refocus)?.focus();
}

/** The end of a job's output (the `jobs` tool, as the user) for its open card. */
async function loadJobOutput(id) {
  if (S.jobLoading.has(id)) return;
  S.jobLoading.add(id);
  try {
    const res = await post("/api/act/jobs", { job_id: `j${id}`, tail: JOB_TAIL });
    S.jobOutputs[id] = String(res.result ?? "");   // a refusal (e.g. an unknown job) explains itself
  } catch (e) {
    S.jobOutputs[id] = errText(e);
  } finally {
    S.jobLoading.delete(id);
  }
  if (S.tab === "jobs" && S.state) renderJobs();
}
function toggleJobOutput(id) {
  if (S.jobOpen.has(id)) S.jobOpen.delete(id);
  else { S.jobOpen.add(id); loadJobOutput(id); }
  if (S.state) renderJobs();
}
/** Stop a job (and every process it started): synchronous on the hub, its result is the toast. */
async function stopJob(id) {
  if (!confirm(t("job_stop_confirm", { id: `j${Number(id)}` }))) return null;
  const res = await act("job_stop", { job_id: `j${Number(id)}` });
  if (S.jobOpen.has(Number(id))) loadJobOutput(Number(id));
  return res;
}
/** A job's log in the Files tab. */
function openJobLog(path) {
  S.openFile = path;
  S.fileDir = path.includes("/") ? path.slice(0, path.lastIndexOf("/")) : ".";
  setTab("files");
}
/** Every JOB_REFRESH ms while the Jobs tab is shown: the open outputs of running jobs and the running times (not on a
 * session made by an earlier version: the board stops polling, showEarlier). */
function tickJobs() {
  if (S.tab !== "jobs" || !S.state || S.earlier || (typeof document !== "undefined" && document.hidden)) return;
  for (const id of S.jobOpen) if (runningJobs().some((j) => Number(j.id) === id)) loadJobOutput(id);
  renderJobs();
}

/* ---------------------------------------------------------------- feed */
function fmtValue(field, value) {
  if (field === "crew" && (value === 0 || value === "0")) return t("crew_ordinary");
  if (value === null || value === undefined || value === "") return "—";
  if (field === "status") return tv("s_", value);
  if (field === "priority") return tv("p", value);
  if (field === "assignee" || field === "reviewer" || field === "created_by") return displayName(value);
  if (Array.isArray(value)) return value.join(", ") || "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}
function changesText(changes) {
  return Object.entries(changes || {}).map(([k, v]) => {
    const [a, b] = Array.isArray(v) ? v : [undefined, v];
    return `${tv("f_", k)}: ${short(fmtValue(k, a), 30)} → ${short(fmtValue(k, b), 40)}`;
  }).join("; ");
}

function describeEvent(ev) {
  const d = ev.data || {};
  const who = displayName(ev.actor);
  const ru = S.lang === "ru";
  const task = d.task || {};
  switch (ev.type) {
    case "task.created": return ru ? `${who} создал(а) задачу #${task.id} «${short(task.title, 90)}»` : `${who} created task #${task.id} "${short(task.title, 90)}"`;
    case "task.updated": return ru ? `${who} изменил(а) #${task.id}: ${changesText(d.changes)}` : `${who} updated #${task.id}: ${changesText(d.changes)}`;
    case "task.comment": return ru ? `${who} в обсуждении #${d.task_id}: ${short(d.post && d.post.text)}` : `${who} in discussion of #${d.task_id}: ${short(d.post && d.post.text)}`;
    case "message.sent": { const m = d.message || {}; return `${displayName(m.sender)} → ${(m.recipients || []).map(displayName).join(", ")}: ${short(m.text)}`; }
    case "goal.set": return ru ? `${who} задал(а) цель: ${short(d.goal && d.goal.title)}` : `${who} set the goal: ${short(d.goal && d.goal.title)}`;
    case "goal.completed": {
      // a thread session's goal carries its decision (docs/SPEC.md §22.4): by vote or by the user, never the actor
      const decision = d.goal && d.goal.decision && typeof d.goal.decision === "object" ? d.goal.decision : null;
      if (decision && decision.rule) {
        const summary = short(d.goal.summary);
        const line = decision.rule === "user" ? t("ev_goal_user") : t("ev_goal_vote", { rule: tv("rule_", decision.rule) });
        return summary ? `${line} — ${summary}` : line;
      }
      return ru ? `${who}: цель достигнута — ${short(d.goal && d.goal.summary)}` : `${who}: goal achieved — ${short(d.goal && d.goal.summary)}`;
    }
    case "goal.reopened": return ru ? `${who} вернул(а) цель в работу${d.comment ? ": " + short(d.comment) : ""}` : `${who} reopened the goal${d.comment ? ": " + short(d.comment) : ""}`;
    case "agent.hired": return ru ? `${who} нанял(а) ${d.name} (${d.role})` : `${who} hired ${d.name} (${d.role})`;
    case "agent.retired": return ru ? `${d.name} покинул(а) рой${d.reason ? ": " + short(d.reason, 80) : ""}` : `${d.name} left the swarm${d.reason ? ": " + short(d.reason, 80) : ""}`;
    case "file.changed": return `${who} ${tv("op_", d.op)} ${d.path}`;
    case "file.locked": return ru ? `${who} заблокировал(а) ${d.path}` : `${who} locked ${d.path}`;
    case "file.unlocked": return ru ? `${who} разблокировал(а) ${d.path}` : `${who} unlocked ${d.path}`;
    case "trigger.created": return ru ? `${who} поставил(а) триггер: ${short(d.trigger && d.trigger.condition)}` : `${who} set a trigger: ${short(d.trigger && d.trigger.condition)}`;
    case "trigger.fired": return (ru ? `${who}: сработал триггер #${d.trigger && d.trigger.id} — ${short(d.trigger && d.trigger.condition, 100)}` : `${who}: trigger #${d.trigger && d.trigger.id} fired — ${short(d.trigger && d.trigger.condition, 100)}`) + heldText(d.trigger, "feed_trigger_held");
    case "trigger.deleted": return ru ? `${who} удалил(а) триггер: ${short(d.trigger && d.trigger.condition, 100)}` : `${who} deleted a trigger: ${short(d.trigger && d.trigger.condition, 100)}`;
    case "mcp.created": return ru ? `${who} создал(а) MCP «${d.server && d.server.name}»` : `${who} created MCP "${d.server && d.server.name}"`;
    case "mcp.status": return `MCP ${d.name}: ${tv("mcp_", d.status)}`;
    case "swarm.paused":
      // a member's question to the user (send_message pause_swarm); a budget pause it turned into reads as one
      if (d.reason === "question" && d.asker) {
        return ru ? `${d.asker} задаёт вам вопрос #${d.message_id} — рой на паузе до вашего ответа`
                  : `${d.asker} asks you question #${d.message_id}: the swarm is paused until you answer`;
      }
      return ru ? `рой на паузе (${tv("reason_", d.reason)})` : `swarm paused (${tv("reason_", d.reason)})`;
    case "swarm.resumed": {
      // the end of a question pause: answered, or gone on without an answer (Resume, clarifying off, the asker left)
      const q = d.question;
      if (!q) return ru ? "рой продолжил работу" : "swarm resumed";
      if (q.outcome === "answered") {
        return ru ? `ваш ответ на вопрос #${q.message_id} получили все участники, рой продолжил работу`
                  : `every member got your answer to question #${q.message_id}; swarm resumed`;
      }
      if (q.why === "clarify_off") {
        return ru ? `уточнение цели выключено: рой продолжил работу без ответа на вопрос #${q.message_id}`
                  : `clarifying is off: swarm resumed without an answer to question #${q.message_id}`;
      }
      if (q.why === "left") {
        return ru ? `${q.asker} покинул(а) рой: рой продолжил работу без ответа на вопрос #${q.message_id}`
                  : `${q.asker} left: swarm resumed without an answer to question #${q.message_id}`;
      }
      return ru ? `рой продолжил работу без ответа на вопрос #${q.message_id}`
                : `swarm resumed without an answer to question #${q.message_id}`;
    }
    case "swarm.wrap_up": return d.on ? (ru ? `${who} включил(а) режим завершения: агенты завершают задачи с тем, что есть` : `${who} switched wrap-up mode on: the agents finish their tasks with what they have`)
                                      : (ru ? `${who} выключил(а) режим завершения` : `${who} switched wrap-up mode off`);
    case "swarm.limits": return ru ? `лимиты: $${d.max_cost_usd}, агентов ${d.max_agents}` : `limits: $${d.max_cost_usd}, ${d.max_agents} agents`;
    case "job.started": {
      const job = d.job || {};
      return t("ev_job_started", { who: displayName(job.owner || ev.actor), id: jobLabel(job), command: short(job.command, 120) });
    }
    case "job.ended": {
      const job = d.job || {};
      const took = job.duration ?? (Number(job.ended_at) || 0) - (Number(job.started_at) || 0);
      return t("ev_job_ended", { who: displayName(job.owner || ev.actor), id: jobLabel(job), result: jobState(job)[1], t: fmtDur(took) });
    }
    case "skill.attached": return t(d.replaced ? "ev_skill_updated" : "ev_skill_attached", { who, name: d.name }) + viaText(d.via);
    case "skill.detached": return t("ev_skill_detached", { who, name: d.name }) + viaText(d.via);
    case "skill.proposed": return t("ev_skill_proposed", { who: displayName(d.owner || ev.actor), name: d.name });
    case "skill.library": {
      // whose skill and through which surface: a save no click in a page made shows as such (SPEC §19)
      const key = d.status === "saved" ? "ev_skill_saved" : "ev_skill_not_saved";
      const of = d.owner && d.owner !== ev.actor;
      return t(of ? key + "_of" : key, { who, name: d.name, owner: of ? displayName(d.owner) : "" }) + viaText(d.via);
    }
    case "skill.deps": {   // (DreamTeam's own event: no actor)
      const files = (d.files || []).join(", ");
      // an environment another session built already (reused) took no time here
      const took = d.seconds !== undefined && d.seconds !== null ? ", " + fmtDur(d.seconds) : "";
      if (d.status === "ready") return t("ev_skill_deps_ready", { name: d.name, files, t: took });
      if (d.status === "failed") return t("ev_skill_deps_failed", { name: d.name, error: short(d.error, 200) });
      return t("ev_skill_deps_installing", { name: d.name, files });
    }
    // the thread mode's events (docs/SPEC.md §22.2); the Events tab lists post.created only, the thread tab the rest
    case "post.created": {
      const p = d.post || {};
      const title = short(p.title, 90);
      return p.author ? t("ev_post_created", { who: displayName(p.author), id: Number(p.id), title })
        : t("ev_post_created_system", { id: Number(p.id), title });
    }
    case "post.updated": {
      const p = d.post || {};
      const changes = Array.isArray(d.changes) ? d.changes : [];
      if (changes.length && changes.every((c) => c === "votes")) return t("ev_post_votes_reset", { id: Number(p.id) });
      return ev.actor ? t("ev_post_updated", { who, id: Number(p.id) }) : t("ev_post_rewritten", { id: Number(p.id) });
    }
    case "post.comment": {
      const c = d.comment || {};
      return t("ev_post_comment", { who: displayName(c.author || ev.actor), post: Number(d.post_id ?? c.post_id), cid: Number(c.id),
                                    text: short(c.text) });
    }
    case "post.vote": {
      const target = String(d.target || "");
      const value = d.value === "like" || d.value === "dislike" ? d.value : "none";
      return t("ev_vote_" + value, { who: displayName(d.voter || ev.actor), target: /^p\d+$/.test(target) ? "#" + target.slice(1) : target });
    }
    case "subscription.changed": {
      const member = displayName(d.member || ev.actor);
      const sub = d.subscription && typeof d.subscription === "object" ? d.subscription : null;
      if (!sub) return t("ev_subs_dropped", { who: member, n: Number(d.count) || 0 });   // a retire: every row at once
      if (d.op === "removed") return t("ev_sub_removed", { who: member, id: Number(sub.id) });
      const target = sub.kind === "post" ? "#" + sub.target : sub.kind === "file" ? sub.target || t("ev_sub_workspace")
        : tv("ev_sub_", sub.kind);
      const mode = tv("sub_mode_", sub.mode);
      if (d.op === "changed") return t("ev_sub_changed", { who: member, target, mode });
      const extra = [mode, sub.by ? t("sub_by", { name: displayName(sub.by) }) : "", sub.auto ? t("sub_auto") : ""];
      return t("ev_sub_created", { who: member, target, mode: extra.filter(Boolean).join(", ") });
    }
    case "files.committed": {
      const files = Array.isArray(d.files) ? d.files : [];
      const n = files.length + (Number(d.more) || 0);
      const kind = String(d.kind || "");
      const kindText = kind.startsWith("job ") ? t("ev_commit_job", { id: kind.slice(4) })
        : kind.startsWith("jobs ") ? t("ev_commit_jobs", { ids: kind.slice(5) })
          : kind === "shell" || kind === "held" ? t("ev_commit_" + kind) : kind;
      const first = files[0] && files[0].path ? `: ${files[0].path}${n > 1 ? ", …" : ""}` : "";
      return t("ev_files_committed", { who, n, kind: kindText }) + first;
    }
    // a run's start and end, journaled by the session manager (SPEC §21.6; no actor)
    case "session.started": return t("ev_session_started");
    case "session.stopped": {
      if (d.reason === "failed") return t("ev_session_stopped_failed") + (d.error ? ": " + short(d.error, 200) : "");
      const key = "ev_session_stopped_" + String(d.reason ?? "");
      return I18N.en[key] ? t(key) : t("ev_session_stopped") + (d.reason ? ` (${d.reason})` : "");
    }
    default: return `${ev.type} ${short(JSON.stringify(d), 120)}`;
  }
}

// the user's own surfaces (the pages, the terminal; a role's attach): the feed names only the others (MCP clients)
const PLAIN_VIA = new Set(["", "act", "home", "cli", "role", "create"]);
/** " (via MCP)" for a skill change an MCP client made; "" for the user's own surfaces. */
function viaText(via) {
  via = String(via ?? "");
  return PLAIN_VIA.has(via) ? "" : t("ev_via", { via: tv("via_", via) });
}

function feedLine(ev) {
  // the swarm's own lines name no task: a number there is a question's message id (swarm.paused, swarm.resumed);
  // a session's start and end neither (a failed start's error is DreamTeam's text)
  const text = /^(swarm|session)\./.test(ev.type) ? esc(describeEvent(ev)) : linkify(describeEvent(ev));
  return `<div class="ev"><time>${esc(fmtTime(ev.ts))}</time><span class="ev-text">${text}</span></div>`;
}

/** The types the feed asks for: a thread session's «События» also lists the new posts (the decision comes as
 * goal.completed); the other forum events stay out (THREAD_ONLY), the thread tab shows them. */
function feedTypes(mode = sessionMode()) { return mode === "thread" ? FEED_TYPES.concat(["post.created"]) : FEED_TYPES; }
async function loadFeed() {
  try {
    const data = await api(`/api/events?limit=400&types=${encodeURIComponent(feedTypes().join(","))}`);
    S.feed = (data.events || []).filter((e) => !FEED_SKIP.has(e.type) && !THREAD_ONLY.has(e.type));
    S.feedMaxId = S.feed.reduce((m, e) => Math.max(m, e.id), 0);
    renderFeed();
  } catch (e) { toast(errText(e), "err"); }
}
function renderFeed() {
  const box = $("#feed");
  box.innerHTML = S.feed.slice().reverse().map(feedLine).join("") || `<div class="empty">${esc(t("empty"))}</div>`;
}

/* ---------------------------------------------------------------- files */
function fmtSize(n) { if (n == null) return ""; if (n < 1024) return n + " B"; if (n < 1048576) return (n / 1024).toFixed(1) + " KB"; return (n / 1048576).toFixed(1) + " MB"; }
async function openDir(path) {
  const dir = path || ".";
  if (workspaceMissing(S.state && S.state.swarm && S.state.swarm.workspace)) {
    // nothing to list (#workspace-banner says why): no error toast on every refresh
    S.fileDir = "."; S.fileEntries = [];
    renderCrumbs(); renderFileList();
    return;
  }
  try {
    const data = await api(`/api/files?path=${encodeURIComponent(dir)}`);
    S.fileDir = dir;
    S.fileEntries = data.entries || [];
    renderCrumbs();
    renderFileList();
  } catch (e) {
    if (dir !== ".") openDir(dir.includes("/") ? dir.slice(0, dir.lastIndexOf("/")) : "."); // the directory is gone
    else toast(errText(e), "err");
  }
}
function renderCrumbs() {
  const parts = S.fileDir === "." ? [] : S.fileDir.split("/");
  setHtml($("#crumbs"), [`<button type="button" class="link" data-dir=".">${esc(t("workspace"))}</button>`]
    .concat(parts.map((p, i) => `/ <button type="button" class="link" data-dir="${esc(parts.slice(0, i + 1).join("/"))}">${esc(p)}</button>`)).join(" "));
}
function renderFileList() {
  const locks = new Map(((S.state && S.state.locks) || []).map((l) => [l.path, l.owner]));
  const entries = S.fileEntries.slice().sort((a, b) => (a.type === "dir" ? 0 : 1) - (b.type === "dir" ? 0 : 1) || a.path.localeCompare(b.path));
  setHtml($("#file-list"), entries.map((e) => {
    const name = e.path.split("/").pop();
    const dir = e.type === "dir";
    const owner = locks.get(e.path);
    const lock = locks.has(e.path) ? ` <span class="lock" title="${esc(t("locked_by", { owner: displayName(owner) }))}"><i class="ic ic-lock"></i></span>` : "";
    // the user removes a member's lock (file_unlock): the members waiting for the file are woken
    const unlock = locks.has(e.path) ? `<button type="button" class="link file-unlock" data-unlock="${escAttr(e.path)}" data-owner="${escAttr(owner)}">${esc(t("unlock"))}</button>` : "";
    return `<div class="file-entry${e.path === S.openFile ? " active" : ""}" role="button" tabindex="0" data-${dir ? "dir" : "file"}="${escAttr(e.path)}"><span class="file-name">${dir ? '<i class="ic ic-folder"></i>' : '<i class="ic ic-file"></i>'}${esc(name)}${lock}</span>${unlock}<span class="size">${dir ? "" : esc(fmtSize(e.size))}</span></div>`;
  }).join("") || `<div class="empty">${esc(t("empty"))}</div>`);
}
/** Remove a member's lock on a file or folder of the Files tab, after a confirmation. */
function unlockFile(path, owner) {
  if (!confirm(t("unlock_confirm", { path, owner: displayName(owner) }))) return null;
  return act("file_unlock", { path });
}
function isMarkdownPath(path) { return /\.(md|markdown)$/i.test(String(path || "")); }
/** What the file viewer shows: a Markdown file formatted (unless the user switched to its source), any other as text. */
function fileView(path, content, source) {
  const markdown = isMarkdownPath(path);
  const formatted = markdown && !source;
  return { markdown, formatted, html: formatted ? md(content) : "" };
}
/** The text of a file (or a .md source) with syntax highlighting by its name (highlight.js: escaped, only spans; a
 * file of an unknown kind or above Highlight.MAX_CHARS stays plain). */
function codeHtml(path, text) { return HIGHLIGHT.render(text, HIGHLIGHT.language(path)); }
/** The open file's text in the viewer (S.fileText), formatted or as its source (S.fileSource, the toggle). */
function fileDownloadUrl(path) {
  return `${BASE}/api/files/download?path=${encodeURIComponent(path)}`;
}
function renderFileContent() {
  const download = $("#file-download");
  download.classList.toggle("hidden", !S.openFile);
  if (S.openFile) {
    download.href = fileDownloadUrl(S.openFile);
    download.setAttribute("download", S.openFile.split("/").pop());
  }
  const view = fileView(S.openFile, S.fileText || "", S.fileSource);
  setHtml($("#file-content"), view.formatted ? "" : codeHtml(S.openFile, S.fileText || ""));
  $("#file-content").classList.toggle("hidden", view.formatted);
  const box = $("#file-md");
  setHtml(box, view.html);
  box.classList.toggle("hidden", !view.formatted);
  const mode = $("#file-mode");
  mode.classList.toggle("hidden", !view.markdown);
  mode.textContent = t(S.fileSource ? "md_formatted" : "md_source");
}
function toggleFileSource() {
  S.fileSource = !S.fileSource;
  store("dt-md-source", S.fileSource ? "1" : "0");
  renderFileContent();
}
async function openFile(path, quiet = false) {
  try {
    const data = await api(`/api/files?path=${encodeURIComponent(path)}`);
    const view = $(".file-view");
    const keep = S.openFile === path ? view.scrollTop : 0;
    S.openFile = path;
    S.fileText = data.content || "";
    $("#file-path").textContent = path + (data.truncated ? " " + t("truncated") : "");
    renderFileContent();
    view.scrollTop = keep;
    renderFileList();
    if (!quiet && isNarrow()) view.scrollIntoView({ behavior: "smooth", block: "start" });
  } catch (e) { if (!quiet) toast(errText(e), "err"); }
}
async function uploadFile(file) {
  if (!file) return;
  const button = $("#file-upload"), input = $("#file-upload-input"), dir = S.fileDir;
  button.disabled = true;
  button.textContent = t("uploading");
  try {
    const query = new URLSearchParams({ path: dir, filename: file.name });
    const response = await fetch(`${BASE}/api/files/upload?${query}`, {
      method: "POST", headers: { "Content-Type": "application/octet-stream" }, body: file,
    });
    if (!response.ok) throw responseFailure(response.status, await response.text());
    toast(t("upload_done", { name: file.name }));
    if (S.fileDir === dir) await openDir(dir);
  } catch (e) {
    toast(t("upload_failed", { error: errText(e) }), "err");
  } finally {
    button.disabled = false;
    button.textContent = t("upload_file");
    input.value = "";
  }
}
const scheduleFiles = makeScheduler(() => { if (S.tab === "files") openDir(S.fileDir); }, undefined);

/* ---------------------------------------------------------------- thread mode (docs/SPEC.md §22.8) */
/** The page laid out for the session's mode: a thread session has the thread tab (first, the default) in place of
 * the board, «События» for the feed, the thread's search placeholder and «+ Объявление». Runs on every render, acts
 * when the mode changes (the first snapshot); a board session keeps the page as it is. */
function applyMode() {
  const mode = sessionMode();
  if (S.mode === mode) return;
  S.mode = mode;
  const thread = mode === "thread";
  $('#tabs > button[data-tab="board"]')?.classList.toggle("hidden", thread);
  $('#tabs > button[data-tab="thread"]')?.classList.toggle("hidden", !thread);
  const relabel = (el, attr, key, set) => { if (el && el.dataset) { el.dataset[attr] = key; set(el, t(key)); } };
  relabel($('#tabs > button[data-tab="feed"] > span[data-i18n]'), "i18n", thread ? "tab_events" : "tab_feed", (el, v) => { el.textContent = v; });
  relabel($("#search"), "i18nPlaceholder", thread ? "search_posts" : "search", (el, v) => { el.placeholder = v; });
  relabel($("#new-task-btn"), "i18n", thread ? "new_post" : "new_task", (el, v) => { el.textContent = v; });
  if (thread && S.tab === "board") setTab("thread");
  else if (!thread && S.tab === "thread") setTab("board");
}
/** #1's short count for the header: «2/5 за, нужно 3». */
function goalVoteShort(vote) {
  return t("goal_vote_short", { for: (vote.for || []).length, counted: Number(vote.counted) || 0, needed: Number(vote.needed) || 0 });
}
/** The header's goal: #1 in the thread tab in a thread session that has it, else the goal dialog. */
function onGoalButton() {
  if (!S.state) return;
  if (isThread() && (S.state.posts || []).some((p) => Number(p.id) === 1)) openPost(1);
  else goalModal();
}

// what the user has seen of each post: localStorage `dt-seen:<session id>` (the swarm's name on a standalone run) ->
// {post_id: active_at}; nothing on the server, and a page without storage shows every post as new
function seenKey() { return "dt-seen:" + (sessionSid() || (S.state && S.state.swarm && S.state.swarm.name) || ""); }
function seenPosts() {
  try {
    const value = JSON.parse(localStorage.getItem(seenKey()) || "{}");
    return value && typeof value === "object" && !Array.isArray(value) ? value : {};
  } catch (e) { return {}; }
}
function markSeen(post) {
  if (!post || post.id === undefined || post.id === null) return;
  try {
    const seen = seenPosts();
    if (seen[post.id] === post.active_at) return;
    seen[post.id] = post.active_at;
    localStorage.setItem(seenKey(), JSON.stringify(seen));
  } catch (e) { /* no storage */ }
}
/** A post with news since the user last opened it (or never opened). */
function postHasNews(post, seen) {
  const at = seen ? seen[post.id] : undefined;
  return at === undefined || at === null || Number(post.active_at) > Number(at);
}
/** The search of a thread session: the snapshot's posts have no texts, so the title, the author and `#id`. */
function postMatches(post, search) {
  if (!search) return true;
  const hay = [post.title, post.author ? displayName(post.author) : t("system"), post.author || "", "#" + post.id].join(" ");
  return hay.toLowerCase().includes(String(search).toLowerCase());
}
function postKindBadge(post) {
  if (post.kind === "goal") return `<span class="badge">${esc(t("th_kind_goal"))}</span>`;
  return post.kind === "plan" ? `<span class="badge plain">${esc(t("th_kind_plan"))}</span>` : "";
}
/** A row of the feed: id, title, author (the system posts: their kind), likes, dislikes, comments, the news dot. */
function threadRowHtml(post, open, news) {
  const id = Number(post.id);
  const who = post.author ? `<span class="chip">${avatar(post.author, "sm")}${esc(displayName(post.author))}</span>` : postKindBadge(post);
  const count = (mark, n, key) => `<span class="tfeed-count" title="${esc(t(key))}">${mark}${Number(n) || 0}</span>`;
  return `<button type="button" class="tfeed-row${open ? " active" : ""}${post.kind && post.kind !== "post" ? " system" : ""}" data-open-post="${id}" data-tf="row-${id}"${open ? ' aria-current="true"' : ""}>
    <span class="tfeed-top"><span class="card-id">#${id}</span><span class="tfeed-title">${esc(post.title)}</span>${news ? `<span class="tfeed-new" title="${esc(t("th_news"))}" aria-label="${esc(t("th_news"))}"></span>` : ""}</span>
    <span class="tfeed-meta">${who}${count("▲ ", post.likes, "th_likes")}${count("▼ ", post.dislikes, "th_dislikes")}${count('<i class="ic ic-chat"></i>', post.comments, "th_comments_n")}<time>${esc(fmtTime(post.active_at))}</time></span>
  </button>`;
}
/** Re-renders `box` keeping the keyboard focus on the element of the same `data-tf` key. */
function keepFocus(box, render) {
  const active = globalThis.document && document.activeElement;
  const key = active && box && typeof box.contains === "function" && box.contains(active) && active.dataset ? active.dataset.tf : null;
  render();
  if (key) $(`[data-tf="${key}"]`, box)?.focus?.({ preventScroll: true });
}
function renderThreadFeed() {
  const box = $("#thread-feed");
  if (!box) return;
  const posts = (S.state && S.state.posts) || [];
  const seen = seenPosts();
  const html = posts.filter((p) => postMatches(p, S.search))
    .map((p) => threadRowHtml(p, Number(p.id) === S.openPostId, Number(p.id) !== S.openPostId && postHasNews(p, seen))).join("")
    || `<div class="empty">${esc(t(posts.length ? "th_no_match" : "th_empty"))}</div>`;
  keepFocus(box, () => setHtml(box, html));
}
/** The thread tab: the feed and the open post (#1 at first, while it exists). */
function renderThread() {
  renderThreadFeed();
  const first = ((S.state && S.state.posts) || [])[0];
  if (!S.openPostId && first) { openPost(Number(first.id), { quiet: true }); return; }
  renderOpenPost();
}
/** Like / dislike of a post (`p9`) or a comment (`c31`): a pressed one withdraws the vote (value none); `blocked`, the
 * reason they are disabled (the user's own post or comment, #1 closed while the goal is done). */
function voteButtonsHtml(target, item, blocked = "") {
  const mine = item.my_vote === "like" || item.my_vote === "dislike" ? item.my_vote : null;
  const one = (value, mark, label) => {
    const on = mine === value;
    const title = blocked ? t(blocked) : t(on ? "th_withdraw" : label);
    const n = Number(item[value === "like" ? "likes" : "dislikes"]) || 0;
    return `<button type="button" class="vote-btn ${value}${on ? " on" : ""}" data-vote="${esc(target)}" data-vote-value="${on ? "none" : value}" data-tf="${value}-${esc(target)}" aria-pressed="${on}" aria-label="${esc(t(label))}" title="${esc(title)}"${blocked ? " disabled" : ""}><span aria-hidden="true">${mark}</span>${n}</button>`;
  };
  return `<span class="votes">${one("like", "▲", "th_like")}${one("dislike", "▼", "th_dislike")}</span>`;
}
function voterChip(name, value) {
  const mark = value === "like" ? "▲" : value === "dislike" ? "▼" : "";
  const title = value === "like" ? t("th_like") : value === "dislike" ? t("th_dislike") : t("th_no_vote");
  return `<span class="chip vote-chip${mark ? " " + value : ""}" title="${esc(title)}">${avatar(name, "sm")}${esc(displayName(name))}${mark ? `<span class="vote-mark" aria-hidden="true">${mark}</span>` : ""}</span>`;
}
/** The voters of an ordinary post, in vote order. */
function postVotesHtml(votes) {
  if (!Array.isArray(votes) || !votes.length) return "";
  return `<div class="tvotes"><span class="tvotes-label">${esc(t("th_votes"))}:</span>${votes.map((v) => voterChip(v.voter, v.value)).join("")}</div>`;
}
/** #1's card: the rule, a bar with the threshold, the counted voters (the active AI agents; a plain chip: no vote yet),
 * the votes shown and not counted (members joined through MCP, the user), the decision once the goal is done, and
 * «Изменить цель», «Цель достигнута» (active) or «Вернуть цель в работу» (done). */
function goalCardHtml(data) {
  const sw = (S.state && S.state.swarm) || {};
  const gv = (S.state && S.state.goal_vote) || data.goal_vote || null;
  const goal = sw.goal || null;
  const done = !!goal && goal.status === "done";
  const parts = [];
  if (gv) {
    const pro = Array.isArray(gv.for) ? gv.for : [], contra = Array.isArray(gv.against) ? gv.against : [];
    const counted = Number(gv.counted) || 0, needed = Number(gv.needed) || 0;
    const text = t("th_vote_bar", { for: pro.length, counted, needed });
    const fill = counted ? Math.min(100, (100 * pro.length) / counted) : 0;
    const mark = counted ? Math.min(100, (100 * needed) / counted) : 100;
    parts.push(`<div class="goal-rule">${esc(t("th_rule_line", { rule: tv("rule_", gv.rule) }))}</div>`);
    parts.push(`<div class="goal-bar${gv.met ? " met" : ""}" role="img" aria-label="${esc(text)}"><div class="goal-bar-fill" style="width:${fill.toFixed(1)}%"></div><div class="goal-bar-mark" style="left:${mark.toFixed(1)}%"></div></div>`
      + `<div class="goal-bar-text">${esc(text)}</div>`);
    const llm = members().filter((a) => a.kind === "llm").map((a) => a.name);
    const names = llm.concat(pro.concat(contra).filter((n, i, all) => !llm.includes(n) && all.indexOf(n) === i));
    const voteOf = (n) => (pro.includes(n) ? "like" : contra.includes(n) ? "dislike" : null);
    if (names.length) parts.push(`<div class="tvotes"><span class="tvotes-label">${esc(t("th_counted"))}:</span>${names.map((n) => voterChip(n, voteOf(n))).join("")}</div>`);
  }
  const others = (Array.isArray(data.votes) ? data.votes : []).filter((v) => !v.counted);
  if (others.length) parts.push(`<div class="tvotes apart"><span class="tvotes-label">${esc(t("th_not_counted"))}:</span>${others.map((v) => voterChip(v.voter, v.value)).join("")}</div>`);
  if (done && goal.decision && typeof goal.decision === "object" && goal.decision.rule) {
    const text = goal.decision.rule === "user" ? t("th_decided_user") : t("th_decided_vote", { rule: tv("rule_", goal.decision.rule) });
    parts.push(`<div class="goal-decision"><i class="ic ic-check" aria-hidden="true"></i>${esc(text)}</div>`
      + (goal.summary ? `<div class="result-box">${md(goal.summary)}</div>` : ""));
  }
  const button = (act, icon, key, primary = false) => `<button class="btn small${primary ? " primary" : ""}" type="button" data-goal-act="${act}" data-tf="goal-${act}"><i class="ic ic-${icon}"></i>${esc(t(key))}</button>`;
  const buttons = [button("edit", "goal", "edit_goal")];
  if (goal && goal.status === "active") buttons.push(button("complete", "check", "mark_goal_reached", true));
  if (done) buttons.push(button("reopen", "repeat", "reopen_goal"));
  return `<div class="goal-card" id="goal-card">${parts.join("")}<div class="goal-actions">${buttons.join("")}</div></div>`;
}
/** The comments of the open post: replies indented under their comment (threadOrder), like / dislike, «Ответить». */
function commentsHtml(comments) {
  if (!comments || !comments.length) return `<div class="empty">${esc(t("th_no_comments"))}</div>`;
  const byId = new Map(comments.map((c) => [c.id, c]));
  return threadOrder(comments).map(({ post: c, depth }) => {
    const id = Number(c.id);
    const parent = c.reply_to ? byId.get(c.reply_to) : null;
    const replyLink = c.reply_to ? ` <button class="link reply-link" type="button" data-open-comment="${Number(c.reply_to)}" data-tf="to-${id}" title="${esc(t("th_reply_to"))}"><i class="ic ic-reply"></i>${esc(parent ? displayName(parent.author) : "c" + Number(c.reply_to))}</button>` : "";
    return `<div class="post tcomm${depth ? " reply" : ""}" id="tcomm-${id}" style="margin-left:${Math.min(depth, 4) * 22}px">
    <div class="post-head">${avatar(c.author, "sm")}<b>${esc(displayName(c.author))}</b><span>c${id}</span>${replyLink}<span>· ${esc(fmtTime(c.ts))}</span>
    <span class="post-actions">${voteButtonsHtml("c" + id, c, c.author === "user" ? "th_own_vote" : "")}<button class="link" type="button" data-reply-comment="${id}" data-tf="reply-${id}">${esc(t("reply"))}</button></span></div>
    <div class="post-body">${md(c.text)}</div></div>`;
  }).join("");
}
/** The open post (GET /api/posts/{id}): its head, its text as Markdown, #1's card, its votes and «Изменить» (every
 * ordinary post: the user may edit any, §22.2), then the comments. */
function postViewHtml(data) {
  const p = data.post;
  const id = Number(p.id);
  const goal = S.state && S.state.swarm ? S.state.swarm.goal : null;
  const closed = p.kind === "goal" && !(goal && goal.status === "active");
  const author = p.author ? `${avatar(p.author, "sm")}<b>${esc(displayName(p.author))}</b>` : `<b>${esc(t("system"))}</b>`;
  const edited = p.edited_at ? ` · ${esc(t("th_edited", { time: fmtTime(p.edited_at) }))}` : "";
  const edit = p.kind === "post" ? `<button class="btn small" type="button" data-post-edit="${id}" data-tf="edit-${id}"><i class="ic ic-edit"></i>${esc(t("edit"))}</button>` : "";
  const blocked = p.author === "user" ? "th_own_vote" : closed ? "th_goal_closed" : "";
  const comments = data.comments || [];
  return `<article class="tpost" id="tpost-${id}">
    <div class="tpost-head"><span class="card-id">#${id}</span><h3 class="tpost-title">${esc(p.title)}</h3>${postKindBadge(p)}</div>
    <div class="post-head tpost-meta">${author}<span>· ${esc(fmtTime(p.created_at))}${edited}</span></div>
    ${String(p.text || "").trim() ? `<div class="tpost-body">${md(p.text)}</div>` : ""}
    ${p.kind === "goal" ? goalCardHtml(data) : ""}
    <div class="tpost-actions">${voteButtonsHtml("p" + id, p, blocked)}${edit}</div>
    ${p.kind === "goal" ? "" : postVotesHtml(data.votes)}
    <div class="section-title">${esc(t("th_comments", { n: comments.length }))}</div>
    <div class="thread tcomments" id="tcomments">${commentsHtml(comments)}</div>
  </article>`;
}
function renderOpenPost() {
  const box = $("#tpost-view");
  if (!box) return;
  const data = S.postData;
  const ready = !!(S.openPostId && data && data.post && !data.error);
  const html = !S.openPostId ? `<div class="empty">${esc(t(((S.state && S.state.posts) || []).length ? "th_select" : "th_empty"))}</div>`
    : !data ? `<div class="empty">${esc(t("th_loading"))}</div>`
      : data.error ? `<div class="empty">${esc(data.error)}</div>` : postViewHtml(data);
  keepFocus(box, () => setHtml(box, html));
  $("#tpost-composer")?.classList.toggle("hidden", !ready);
  renderThreadReply();
}
/** The comment draft of the open post is kept while another post is open. */
function saveThreadDraft() {
  const box = $("#tcomm-text");
  if (!box || !S.openPostId) return;
  if (box.value) S.threadDrafts[S.openPostId] = box.value;
  else delete S.threadDrafts[S.openPostId];
}
/** Opens post `id` in the thread tab; `comment`: scroll to that comment once loaded; `quiet`: the tab's first post,
 * opened by itself. */
async function openPost(id, { comment = null, quiet = false } = {}) {
  id = Number(id);
  if (!Number.isInteger(id) || id < 1) return;
  if (!quiet && modalOpen() && !closeModal()) return;   // (a link in a dialog: the thread tab shows the post)
  if (S.openPostId !== id) {
    saveThreadDraft();
    S.openPostId = id;
    S.postData = null;
    S.threadReply = null;
    const box = $("#tcomm-text");
    if (box) box.value = S.threadDrafts[id] || "";
  }
  S.pendingComment = comment;
  if (S.tab !== "thread" && isThread()) setTab("thread");
  else { renderThreadFeed(); renderOpenPost(); }
  if (!quiet && isNarrow()) $("#thread-post")?.scrollIntoView?.({ behavior: "smooth", block: "start" });
  await loadPost(true);
}
/** GET /api/posts/{id} of the open post: whole (`full`), else only the comments after the last one shown (a live
 * event: the post, its counts and its votes come fresh, the earlier comments stay). */
async function loadPost(full = false) {
  const id = S.openPostId;
  if (!id) return;
  const seq = ++S.postSeq;
  const old = S.postData && S.postData.post && Number(S.postData.post.id) === id && !S.postData.error ? S.postData : null;
  const last = !full && old ? (old.comments || []).reduce((m, c) => Math.max(m, Number(c.id) || 0), 0) : 0;
  let data;
  try {
    data = await api(`/api/posts/${id}${last ? `?since_id=c${last}` : ""}`);
  } catch (e) {
    if (seq !== S.postSeq || S.openPostId !== id) return;
    S.postData = { error: errText(e) };
    renderOpenPost();
    return;
  }
  if (seq !== S.postSeq || S.openPostId !== id) return;   // another post was opened, or a newer load is on its way
  const fresh = data.comments || [];
  const kept = last ? (old.comments || []).filter((c) => Number(c.id) <= last && !fresh.some((x) => x.id === c.id)) : [];
  S.postData = { post: data.post, comments: kept.concat(fresh), votes: data.votes || [], goal_vote: data.goal_vote || null };
  for (const c of S.postData.comments) S.commentPost.set(Number(c.id), id);
  markSeen(data.post);
  renderOpenPost();
  renderThreadFeed();
  if (last) fresh.forEach((c) => $("#tcomm-" + Number(c.id))?.classList.add("new"));
  if (S.pendingComment) { const cid = S.pendingComment; S.pendingComment = null; flashComment(cid); }
}
const scheduleOpenPost = makeScheduler(() => loadPost());
/** A forum event: the open post reloads (its later comments only); a vote on one of its comments carries the counts. */
function onPostEvent(ev) {
  const d = ev.data || {};
  if (ev.type === "post.comment" && d.comment && d.comment.id !== undefined) {
    S.commentPost.set(Number(d.comment.id), Number(d.post_id ?? d.comment.post_id));
  }
  const open = S.openPostId;
  if (!open || !isThread()) return;
  const target = String(d.target || "");
  // a vote on a comment of the open post: its counts are in the event
  const comment = ev.type === "post.vote" && /^c\d+$/.test(target) && S.postData && Array.isArray(S.postData.comments)
    ? S.postData.comments.find((x) => "c" + x.id === target) : null;
  if (comment) {
    comment.likes = Number(d.likes) || 0;
    comment.dislikes = Number(d.dislikes) || 0;
    if (d.voter === "user") comment.my_vote = d.value === "like" || d.value === "dislike" ? d.value : null;
    renderOpenPost();
    return;
  }
  const postId = ev.type === "post.comment" ? Number(d.post_id ?? (d.comment || {}).post_id)
    : ev.type === "post.vote" ? (/^p\d+$/.test(target) ? Number(target.slice(1)) : S.commentPost.get(Number(target.slice(1))))
      : Number((d.post || {}).id);
  if (postId === open) scheduleOpenPost(150);
}
function flashComment(id) {
  const el = $("#tcomm-" + Number(id));
  if (!el) return;
  el.scrollIntoView?.({ behavior: "smooth", block: "center" });
  el.classList.remove("flash");
  void el.offsetWidth;
  el.classList.add("flash");
}
/** `cN` in a text: the comment's post opens and scrolls to it. Its post is known from the posts loaded and the live
 * comments; else the posts with comments are asked, the most recently active first. */
async function openComment(id) {
  id = Number(id);
  if (!Number.isInteger(id) || id < 1) return;
  if (S.postData && (S.postData.comments || []).some((c) => Number(c.id) === id) && !modalOpen()) {
    if (S.tab !== "thread") setTab("thread");
    flashComment(id);
    return;
  }
  let postId = S.commentPost.get(id);
  if (!postId) {
    const posts = ((S.state && S.state.posts) || []).filter((p) => Number(p.comments) > 0)
      .sort((a, b) => (Number(b.active_at) || 0) - (Number(a.active_at) || 0));
    for (const p of posts) {
      try {
        const data = await api(`/api/posts/${Number(p.id)}`);
        for (const c of data.comments || []) S.commentPost.set(Number(c.id), Number(p.id));
      } catch (e) { continue; }
      if (S.commentPost.has(id)) break;
    }
    postId = S.commentPost.get(id);
  }
  if (postId) await openPost(postId, { comment: id });
}
function setThreadReply(id) {
  S.threadReply = Number(id) || null;
  renderThreadReply();
  $("#tcomm-text")?.focus();
}
function clearThreadReply() { S.threadReply = null; renderThreadReply(); }
function renderThreadReply() {
  const el = $("#tcomm-reply");
  if (!el) return;
  const id = S.threadReply;
  const c = id && S.postData && Array.isArray(S.postData.comments) ? S.postData.comments.find((x) => Number(x.id) === id) : null;
  if (!id) { el.classList.add("hidden"); setHtml(el, ""); return; }
  el.classList.remove("hidden");
  setHtml(el, `${esc(t("replying_to"))} <b>${esc(c ? displayName(c.author) : "")}</b> <span class="muted">c${Number(id)}</span> <button class="link" type="button" id="tcomm-reply-cancel" title="${esc(t("cancel"))}" aria-label="${esc(t("cancel"))}"><i class="ic ic-close"></i></button>`);
}
/** The comment composer: `comment` on the open post, a reply with `reply_to` cM. */
async function sendThreadComment() {
  const id = S.openPostId;
  const box = $("#tcomm-text");
  const text = box ? box.value.trim() : "";
  if (!text || !id) return null;
  const args = { post_id: id, text };
  if (S.threadReply) args.reply_to = "c" + S.threadReply;
  const btn = $("#tcomm-btn");
  if (btn) btn.disabled = true;
  const res = await act("comment", args, true);
  if (btn) btn.disabled = false;
  if (res.ok && S.openPostId === id) {
    if (box.value.trim() === text) box.value = "";
    delete S.threadDrafts[id];
    clearThreadReply();
    loadPost();
  }
  return res;
}
/** A like, a dislike or its withdrawal (none) of a post (`p9`) or a comment (`c31`). */
async function castVote(target, value) {
  if (!/^[pc]\d+$/.test(String(target || "")) || !["like", "dislike", "none"].includes(value)) return null;
  const res = await act("vote", { target, value }, true);
  if (res.ok) loadPost(true);   // the open post's counts and the user's vote; the feed's rows come with the snapshot
  return res;
}
/** post_update arguments of the edit form: only what changed; null when nothing did. */
function postUpdateArgs(post, title, text) {
  const args = { post_id: Number(post.id) };
  if (norm(title).trim() !== norm(post.title).trim()) args.title = norm(title).trim();
  if (norm(text).trim() !== norm(post.text).trim()) args.text = norm(text).trim();
  return Object.keys(args).length > 1 ? args : null;
}
async function editPost(id) {
  let post = S.postData && S.postData.post && Number(S.postData.post.id) === Number(id) ? S.postData.post : null;
  if (!post) {
    try { post = (await api(`/api/posts/${Number(id)}`)).post; } catch (e) { toast(errText(e), "err"); return; }
  }
  postComposer(post);
}
/** The post composer: a new post (post_create) or the edit of an ordinary post (post_update); the text has its own
 * @-completion. */
function postComposer(post = null) {
  if (post && post.kind !== "post") return;
  const editing = !!post;
  if (modalOpen() && modalHasUnsaved() && !confirm(t("discard_changes"))) return;
  openModal(`<div class="modal-head"><h3>${esc(editing ? t("th_edit_post", { id: Number(post.id) }) : t("th_new_post"))}</h3><button class="icon-btn" type="button" data-close title="${esc(t("close"))}" aria-label="${esc(t("close"))}"><i class="ic ic-close"></i></button></div>
    <div class="form-grid">
      <label class="field full"><span>${esc(t("title"))} *</span><input id="tp-title" maxlength="200"></label>
      <label class="field full"><span>${esc(t("th_text"))} <span class="hint">${esc(t("th_text_hint"))}</span></span><span class="mention-wrap"><textarea id="tp-text" rows="8"></textarea><span class="mention-menu hidden" id="tp-menu" role="listbox"></span></span></label>
    </div>
    <div class="modal-actions"><button class="btn" type="button" data-close>${esc(t("cancel"))}</button><button class="btn primary" id="tp-save" type="button">${esc(t(editing ? "save" : "post"))}</button></div>`);
  $("#tp-title").value = editing ? norm(post.title) : "";
  $("#tp-text").value = editing ? norm(post.text) : "";
  S.modalInitial = new Map([["tp-title", $("#tp-title").value], ["tp-text", $("#tp-text").value]]);
  attachMentions($("#tp-text"), $("#tp-menu"));
  const save = async () => {
    const title = $("#tp-title").value.trim();
    const text = $("#tp-text").value.trim();
    if (!title) { toast(t("th_title_required"), "err"); $("#tp-title").focus(); return; }
    const btn = $("#tp-save");
    if (btn.disabled) return;
    if (editing) {
      const args = postUpdateArgs(post, title, text);
      if (!args) { closeModal(true); return; }
      btn.disabled = true;
      const res = await act("post_update", args, true);
      btn.disabled = false;
      if (res.ok) { closeModal(true); if (S.openPostId === Number(post.id)) loadPost(true); }
      return;
    }
    btn.disabled = true;
    const res = await act("post_create", text ? { title, text } : { title }, true);
    btn.disabled = false;
    if (!res.ok) return;
    closeModal(true);
    const made = /#(\d+)/.exec(String(res.result || ""));   // «Posted #12 "…"»: the new post opens
    if (made) openPost(Number(made[1]));
  };
  $("#tp-save").addEventListener("click", save);
  $("#tp-text").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save(); } });
}
/** #1's buttons. */
function goalAction(kind) {
  if (kind === "edit") goalModal();
  else if (kind === "complete") completeGoalModal();
  else if (kind === "reopen") reopenGoalModal();
}
/** «Цель достигнута» asks first, with an optional summary, then swarm_control complete_goal (a thread session only:
 * a board's members complete the goal with goal_complete). */
function completeGoalModal() {
  if (modalOpen() && modalHasUnsaved() && !confirm(t("discard_changes"))) return;
  openModal(`<div class="modal-head"><h3><i class="ic ic-check"></i> ${esc(t("mark_goal_reached"))}</h3><button class="icon-btn" type="button" data-close title="${esc(t("close"))}" aria-label="${esc(t("close"))}"><i class="ic ic-close"></i></button></div>
    <p class="muted">${esc(t("complete_ask"))}</p>
    <label class="field"><span>${esc(t("goal_summary_opt"))}</span><textarea id="gc-summary" rows="3"></textarea></label>
    <div class="modal-actions"><button class="btn" type="button" data-close>${esc(t("cancel"))}</button><button class="btn primary" id="gc-go" type="button">${esc(t("mark_goal_reached"))}</button></div>`);
  $("#gc-go").addEventListener("click", async () => {
    const summary = $("#gc-summary").value.trim();
    const args = { complete_goal: true };
    if (summary) args.goal_summary = summary;
    const res = await act("swarm_control", args);
    if (res.ok) closeModal(true);
  });
}
/** «Вернуть цель в работу» with an optional comment: an empty one is sent as `-`, which posts nothing on #1. */
function reopenGoalModal() {
  if (modalOpen() && modalHasUnsaved() && !confirm(t("discard_changes"))) return;
  openModal(`<div class="modal-head"><h3><i class="ic ic-repeat"></i> ${esc(t("reopen_goal"))}</h3><button class="icon-btn" type="button" data-close title="${esc(t("close"))}" aria-label="${esc(t("close"))}"><i class="ic ic-close"></i></button></div>
    <label class="field"><span>${esc(t("reopen_comment"))}</span><textarea id="gr-comment" rows="3"></textarea></label>
    <div class="modal-actions"><button class="btn" type="button" data-close>${esc(t("cancel"))}</button><button class="btn primary" id="gr-go" type="button">${esc(t("reopen_goal"))}</button></div>`);
  $("#gr-go").addEventListener("click", async () => {
    const res = await act("swarm_control", { reopen_goal_comment: $("#gr-comment").value.trim() || "-" });
    if (res.ok) closeModal(true);
  });
}
/** A member's subscription in its drawer, read-only: kind, target, `by`, mode and the «авто» mark. */
function subscriptionHtml(s) {
  const target = s.kind === "post" ? `<button type="button" class="link" data-open-post="${Number(s.target)}">#${Number(s.target)}</button>`
    : s.kind === "file" ? (s.target ? `<code>${esc(s.target)}</code>` : `<span>${esc(t("sub_workspace"))}</span>`) : "";
  const by = s.by ? `<span>${esc(t("sub_by", { name: displayName(s.by) }))}</span>` : "";
  return `<div class="drawer-sub"><span class="sub-id">s${Number(s.id)}</span><span class="badge plain">${esc(tv("sub_kind_", s.kind))}</span>${target}${by}`
    + `<span class="badge${s.mode === "wake" ? "" : " plain"}">${esc(tv("sub_mode_", s.mode))}</span>${s.auto ? `<span class="muted">${esc(t("sub_auto"))}</span>` : ""}</div>`;
}
/** The comment composer under the open post (static in index.html, so a live re-render never touches the draft). */
function wireThread() {
  const box = $("#tcomm-text");
  if (!box) return;
  attachMentions(box, $("#tcomm-menu"));
  box.addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sendThreadComment(); } });
  $("#tcomm-btn").addEventListener("click", sendThreadComment);
  $("#tcomm-reply").addEventListener("click", (e) => { if (e.target.closest("#tcomm-reply-cancel")) clearThreadReply(); });
}

/* ---------------------------------------------------------------- live events */
function handleEvent(ev) {
  if (ev.id !== undefined && ev.id !== null) {
    if (S.seenEvents.has(ev.id)) return;
    S.seenEvents.add(ev.id);
    if (S.seenEvents.size > MAX_SEEN) S.seenEvents.delete(S.seenEvents.values().next().value);
  }
  const d = ev.data || {};
  if (ev.type.startsWith("trace.")) {
    if (typeof onTraceEvent === "function") onTraceEvent(ev);
    return;
  }
  if (ev.type === "agent.activity") {
    if (S.chatWith === d.agent && S.dtab === "activity") appendActivity(ev);
    return;
  }
  // (a question that pauses the swarm: its banner and the message's own toast say it)
  if (ev.type === "notification" && d.recipient === "user" && d.kind !== "u_question") {
    // a thread session's mention, comment or reply to the user: the toast opens the post it names
    const named = /^f_(mention|comment|reply)$/.test(String(d.kind || "")) ? /#(\d+)/.exec(String(d.text || "")) : null;
    toast(short(d.text, 400), "", named ? () => openPost(Number(named[1])) : null);
  }
  if (ev.type.startsWith("post.")) onPostEvent(ev);
  if (ev.type === "message.sent") {
    const m = d.message || {};
    const rcpt = m.recipients || [];
    const involvesOpen = S.chatWith === "all" || (S.chatWith && (m.sender === S.chatWith || rcpt.includes(S.chatWith)) && (m.sender === "user" || rcpt.includes("user")));
    if (involvesOpen) scheduleMessages(100);
    else if (rcpt.includes("user")) toast(`${m.sender}: ${short(m.text, 200)}`, "", () => openChat(m.sender));
  }
  if (S.openTaskId && ((ev.type === "task.updated" && d.task && d.task.id === S.openTaskId)
      || (ev.type === "task.comment" && d.task_id === S.openTaskId))) refreshOpenTask(150);
  if (!FEED_SKIP.has(ev.type) && !THREAD_ONLY.has(ev.type) && ev.id > S.feedMaxId) {
    S.feedMaxId = ev.id;
    S.feed.push(ev);
    if (S.feed.length > 1000) S.feed.shift();
    if (S.tab === "feed") {
      const box = $("#feed");
      if (box.querySelector(".empty")) box.innerHTML = "";
      box.insertAdjacentHTML("afterbegin", feedLine(ev));
      while (box.children.length > 1000) box.lastElementChild.remove();
    }
  }
  if (S.tab === "files" && ev.type.startsWith("file.")) {
    scheduleFiles(300);
    if (ev.type === "file.changed" && d.path === S.openFile) openFile(S.openFile, true);
  }
  if (ev.type.startsWith("job.") && d.job && S.jobOpen.has(Number(d.job.id))) loadJobOutput(Number(d.job.id));
  // the source digests (Update, "source gone") and the attach dialog's lists follow what was attached or saved
  if (/^skill\.(attached|detached|library)$/.test(ev.type) && (S.tab === "skills" || modalOpen())) scheduleSkillData(400);
  scheduleRefresh(ev.type === "agent.usage" ? 1000 : 250);
}

/** After a reconnect: everything that happened while the socket was down is reloaded. */
function resync() {
  refresh();
  if (S.tab === "feed") loadFeed(); else { S.feed = []; S.feedMaxId = 0; }
  if (S.tab === "files") { openDir(S.fileDir); if (S.openFile) openFile(S.openFile, true); }
  if (S.chatWith) { loadMessages(); if (S.dtab === "activity") loadActivity(); }
  if (S.openTaskId) refreshOpenTask(0);
  if (S.openPostId) loadPost(true);
}

let connTimer = null;
function setConnected(on, quiet = false) {
  on = on && !S.earlier;
  const dot = $("#conn");
  dot.classList.toggle("on", on);
  dot.title = t(on ? "live" : "disconnected");
  clearTimeout(connTimer);
  const banner = $("#conn-banner");
  if (S.earlierText) {   // a session made by an earlier version: its message stays (showEarlier)
    banner.textContent = S.earlierText;
    banner.classList.remove("hidden");
    return;
  }
  banner.textContent = t("disconnected");
  if (on || quiet) banner.classList.toggle("hidden", on || banner.classList.contains("hidden"));
  else connTimer = setTimeout(() => banner.classList.remove("hidden"), 3000);
}
// the close reason of the WebSocket of a session made by an earlier version (launcher.EARLIER_VERSION_REASON)
const EARLIER_REASON = "made by an earlier version";
/** The session was made by an earlier version (a 409 with `earlier_version`, or the close 1011 with EARLIER_REASON;
 * docs/SPEC.md §18.1): the connection banner shows the launcher's message (English, like the hub's errors) and keeps
 * it; the board no longer reconnects or polls. Idempotent: the 409 of the refresh may come before the close or after. */
function showEarlier(text) {
  S.earlier = true;
  if (text) S.earlierText = text;
  setConnected(false);
}

function connect() {
  if (S.earlier) return;
  const proto = location.protocol === "https:" ? "wss" : "ws";
  const ws = new WebSocket(`${proto}://${location.host}${BASE}/ws`);
  S.ws = ws;
  ws.onopen = () => {
    S.wsRetry = 0;
    setConnected(true);
    if (S.wsEverOpen) resync(); else refresh();
    S.wsEverOpen = true;
  };
  ws.onmessage = (msg) => { try { handleEvent(JSON.parse(msg.data)); } catch (e) { console.error(e); } };
  ws.onclose = (ev) => {
    if (S.ws !== ws) return;
    if (ev && ev.code === 1011 && ev.reason === EARLIER_REASON) {   // accepted, then closed: no reconnect
      if (!S.earlier) { showEarlier(""); refresh(); }   // the refresh's 409 brings the message
      return;
    }
    setConnected(false);
    const delay = Math.min(10000, 1000 * 2 ** Math.min(S.wsRetry++, 4));
    setTimeout(connect, delay);
  };
  ws.onerror = () => ws.close();
}

/* ---------------------------------------------------------------- wiring */
function setTab(tab) {
  S.tab = tab;
  $$("#tabs > button[data-tab]").forEach((b) => { b.classList.toggle("active", b.dataset.tab === tab); b.setAttribute("aria-selected", b.dataset.tab === tab); });
  for (const name of ["thread", "board", "feed", "files", "mcp", "skills", "triggers", "jobs", "traces"]) $("#pane-" + name).classList.toggle("hidden", name !== tab);
  if (tab === "traces" && typeof loadTraces === "function") loadTraces();
  if (tab === "skills") loadSkillData();
  if (tab === "feed") loadFeed();
  if (tab === "files") { openDir(S.fileDir); if (S.openFile) openFile(S.openFile, true); }
  renderAll();
}

/** Start this session (board served by the launcher at /s/{sid}/) and reload the page. */
async function startSession() {
  const sid = BASE.split("/").pop();
  if (!sid) return;
  $("#start-session-btn").disabled = true;
  try {
    const resp = await fetch(`/api/sessions/${encodeURIComponent(sid)}/start`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    if (!resp.ok) throw new Error((await resp.json().catch(() => ({}))).error || resp.statusText);
    location.reload();
  } catch (e) {
    $("#start-session-btn").disabled = false;
    toast(String(e.message || e), "err");
  }
}

function applyTheme(theme) {
  if (theme === "light" || theme === "dark") document.documentElement.dataset.theme = theme;
  else delete document.documentElement.dataset.theme;
}

function onDocumentClick(e) {
  const target = e.target.closest("[data-open-task],[data-close],[data-unlock],[data-dir],[data-file],[data-reply],[data-goto-post],[data-mcp-approve],[data-mcp-reject],[data-trigger-del],[data-job-out],[data-job-stop],[data-job-log],[data-md-edit],[data-retire],[data-traces],[data-agent],#mcp-cmd,#ws-path,"
    + "[data-skill-show],[data-skill-save],[data-skill-nosave],[data-skill-update],[data-skill-detach],[data-skill-log],[data-skill-reinstall],"
    + "[data-skill-preview],[data-skill-attach],[data-skill-libshow],[data-skill-libdel],[data-copy],"
    + "#paused-banner[data-asker],[data-cd],"
    + "[data-open-post],[data-open-comment],[data-reply-comment],[data-vote],[data-post-edit],[data-goal-act]");
  if (!target) {
    if (document.body.classList.contains("team-open") && !e.target.closest(".sidebar, #team-btn")) toggleTeamOverlay(false);
    return;
  }
  const ds = target.dataset;
  if ("openTask" in ds) openTask(Number(ds.openTask));
  // the thread tab (docs/SPEC.md §22.8): a post or a comment link, a reply, a vote, an edit, #1's buttons
  else if ("openPost" in ds) openPost(Number(ds.openPost));
  else if ("openComment" in ds) openComment(Number(ds.openComment));
  else if ("replyComment" in ds) setThreadReply(Number(ds.replyComment));
  else if ("vote" in ds) castVote(ds.vote, ds.voteValue);
  else if ("postEdit" in ds) editPost(Number(ds.postEdit));
  else if ("goalAct" in ds) goalAction(ds.goalAct);
  else if ("close" in ds) closeModal();
  else if ("cd" in ds) changeFolderModal();
  else if ("unlock" in ds) unlockFile(ds.unlock, ds.owner);
  else if ("dir" in ds) openDir(ds.dir);
  else if ("file" in ds) openFile(ds.file);
  else if ("reply" in ds) setReply(Number(ds.reply));
  else if ("gotoPost" in ds) gotoPost(ds.gotoPost);
  else if ("mcpApprove" in ds) act("mcp_approve", { name: ds.mcpApprove, approve: true, digest: ds.mcpDigest || "" });
  else if ("mcpReject" in ds) rejectMcp(ds.mcpReject);
  else if ("triggerDel" in ds) deleteTrigger(Number(ds.triggerDel));
  else if ("jobOut" in ds) toggleJobOutput(Number(ds.jobOut));
  else if ("jobStop" in ds) stopJob(Number(ds.jobStop));
  else if ("jobLog" in ds) openJobLog(ds.jobLog);
  else if ("mdEdit" in ds) editMdField(ds.mdEdit);
  else if ("retire" in ds) { if (confirm(t("retire_confirm"))) act("retire_agent", { name: ds.retire, reason: "retired by the user" }); }
  else if ("traces" in ds) { if (typeof openTraces === "function") { if (isNarrow()) closeDrawer(); openTraces(ds.traces); } }
  else if ("agent" in ds) openChat(ds.agent);
  else if ("asker" in ds) openChat(ds.asker);   // the question banner: answer in the asker's chat
  else if ("skillShow" in ds) toggleSkillPreview(S.skillShown, ds.skillShow, ds.skillShow, "session", renderSkills);
  else if ("skillSave" in ds) saveSkill(ds.skillSave);
  else if ("skillNosave" in ds) rejectSkill(ds.skillNosave);
  else if ("skillUpdate" in ds) updateSkill(ds.skillUpdate);
  else if ("skillDetach" in ds) detachSkill(ds.skillDetach);
  else if ("skillLog" in ds) toggleSkillLog(ds.skillLog);
  else if ("skillReinstall" in ds) reinstallSkill(ds.skillReinstall);
  else if ("skillPreview" in ds) {   // "origin:name"
    const at = ds.skillPreview.indexOf(":");
    toggleSkillPreview(S.attachShown, ds.skillPreview, ds.skillPreview.slice(at + 1), ds.skillPreview.slice(0, at), renderAttachList);
  }
  else if ("skillAttach" in ds) attachSkill(ds.skillAttach);
  else if ("skillLibshow" in ds) toggleSkillPreview(S.libShown, ds.skillLibshow, ds.skillLibshow, "library", renderSkills);
  else if ("skillLibdel" in ds) deleteLibrarySkill(ds.skillLibdel);
  else if ("copy" in ds) navigator.clipboard?.writeText(ds.copy).then(() => toast(t("copied")));
  else if (target.id === "mcp-cmd" || target.id === "ws-path") navigator.clipboard?.writeText(target.textContent).then(() => toast(t("copied")));
}

function onKeydown(e) {
  // the folder browser above the modal has its own keys; an Escape that reaches the page (the focus has fallen out
  // of the browser) closes the browser alone
  if (FO.isOpen()) { if (e.key === "Escape") FO.closeBrowser(true); return; }
  if (e.key === "Escape") {
    if (modalOpen()) closeModal();
    else if (document.body.classList.contains("team-open")) toggleTeamOverlay(false);
    else if (S.chatWith) closeDrawer();
    return;
  }
  const pressable = ".file-entry, #paused-banner[data-asker]";   // (the question banner opens the asker's chat)
  if ((e.key === "Enter" || e.key === " ") && e.target.matches && e.target.matches(pressable)) {
    e.preventDefault(); e.target.click();
  }
}

/** A click on the modal's backdrop closes it, never while the folder browser is open above it. */
function onModalBackdropClick(e) {
  const backdrop = $("#modal-backdrop");
  if (e.target === backdrop && S.downOnBackdrop && !FO.isOpen()) closeModal();
  S.downOnBackdrop = false;
}

function init() {
  S.lang = store("dt-lang") || "ru";
  S.fileSource = store("dt-md-source") === "1";
  applyTheme(store("dt-theme"));
  applyI18n();
  const onResize = () => { applyTeamLayout(); if (!isNarrow()) toggleTeamOverlay(false); };
  window.addEventListener("resize", onResize);
  // keep a reference: an unreferenced MediaQueryList may be garbage-collected together with its listener
  S.railQuery = window.matchMedia ? window.matchMedia(RAIL_QUERY) : null;
  S.railQuery?.addEventListener?.("change", onResize);
  wireBoard();
  $$("#tabs > button[data-tab]").forEach((b) => b.addEventListener("click", () => setTab(b.dataset.tab)));
  $$(".drawer-tabs button").forEach((b) => b.addEventListener("click", () => setDrawerTab(b.dataset.dtab)));
  // «+ Задача», «+ Объявление» in a thread session
  $("#new-task-btn").addEventListener("click", () => (isThread() ? postComposer() : newTaskModal()));
  wireThread();
  $("#skill-attach-btn").addEventListener("click", () => { if (S.state) attachSkillModal(); });
  // the standalone library section stays open or closed across the re-renders of the tab
  $("#skill-library").addEventListener("toggle", (e) => {
    if (e.target.matches && e.target.matches("details.skill-lib")) S.skillLibOpen = e.target.open;
  }, true);
  $("#goal-btn").addEventListener("click", onGoalButton);
  $("#hire-btn").addEventListener("click", () => { if (S.state) hireModal(); });
  $("#settings-btn").addEventListener("click", () => { if (S.state) settingsModal(); });
  $("#broadcast-btn").addEventListener("click", () => openChat("all"));
  $("#team-toggle").addEventListener("click", () => { store("dt-team", document.body.classList.contains("team-rail") ? "full" : "rail"); applyTeamLayout(); });
  $("#team-close").addEventListener("click", () => toggleTeamOverlay(false));
  $("#team-btn").addEventListener("click", () => toggleTeamOverlay());
  $("#pause-btn").addEventListener("click", togglePause);
  $("#wrap-btn").addEventListener("click", toggleWrapUp);
  $("#lang-btn").addEventListener("click", () => setLang(S.lang === "ru" ? "en" : "ru"));
  $("#theme-btn").addEventListener("click", () => {
    const cur = document.documentElement.dataset.theme;
    const dark = cur ? cur === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    const next = dark ? "light" : "dark";
    store("dt-theme", next);
    applyTheme(next);
  });
  $("#drawer-close").addEventListener("click", closeDrawer);
  $("#start-session-btn").addEventListener("click", startSession);
  $("#file-mode").addEventListener("click", toggleFileSource);
  $("#file-upload").addEventListener("click", () => $("#file-upload-input").click());
  $("#file-upload-input").addEventListener("change", (e) => uploadFile(e.target.files[0]));
  // the line above the composer while a question holds the swarm (renderDrawerHead)
  $("#composer").insertAdjacentHTML("beforebegin", '<div class="chat-hint hidden" id="chat-hint" role="status"></div>');
  $("#composer").addEventListener("submit", (e) => { e.preventDefault(); sendComposer(); });
  $("#composer-text").addEventListener("keydown", (e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); sendComposer(); } });
  $("#search").addEventListener("input", onSearchInput);
  const backdrop = $("#modal-backdrop");
  S.downOnBackdrop = false; // a text selection that starts in the modal and ends outside must not close it
  backdrop.addEventListener("mousedown", (e) => { S.downOnBackdrop = e.target === backdrop; });
  backdrop.addEventListener("click", onModalBackdropClick);
  document.addEventListener("keydown", onKeydown);
  document.addEventListener("click", onDocumentClick);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) autoMarkRead(); });
  refresh();
  connect();
  setInterval(() => { if (!S.earlier && (!S.ws || S.ws.readyState !== 1)) refresh(); }, 10000);
  setInterval(tickJobs, JOB_REFRESH);
}

if (typeof module !== "undefined" && module.exports) {
  // pure helpers, exported for the Node-based UI tests (tests/test_ui.py); the browser ignores this
  module.exports = {
    I18N, S, COLUMNS, ALL_STATUSES, TASK_FORM, esc, escAttr, t, tv, linkify, highlightMentions, memberOptions, statusOptions,
    dropAction, makeScheduler, threadOrder, threadHtml, dirtyFields, readTaskForm, modalHasUnsaved, taskChanges,
    mentionQuery, mentionCandidates,
    limitsArgs, describeEvent, changesText, activityHtml, messageHtml, cardHtml, boardHtml, boardColumns, rejectMcp,
    deleteTrigger, fillTaskForm, autoMarkRead, loadFeed, FEED_TYPES,
    // review, the hire dialog (role catalog), the goal dialog
    reviewerNone, taskReviewHtml, reviewTask, moveTask, findRole, rolePreviewHtml, hireArgs, hireModal, goalModal,
    // used by traces.js (the tests load it on top of these) and by the session-chrome tests
    BASE, $, $$, api, post, act, toast, avatar, agentColor, members, fmtTime, short, openModal, closeModal, setTab, store, setHtml,
    renderHeader, togglePause, toggleWrapUp, responseError, errText, startSession, connect,
    // a member's question that pauses the swarm: the banner, the chat hint, the composer's toast, the feed
    pendingQuestion, sendComposer, openChat, feedLine,
    // the session folder (the Files tab head, the missing-folder banner, «Сменить папку…»)
    workspaceKind, workspaceMissing, workspaceHtml, syncWorkspace, openDir, renderAll, FO, canChangeFolder,
    changeFolderModal, onKeydown, onModalBackdropClick, modalOpen,
    // background jobs: the Jobs tab, the agent marker and the drawer, live events
    fmtDur, jobState, jobCardHtml, renderJobs, loadJobOutput, toggleJobOutput, stopJob, openJobLog, tickJobs,
    processNames, runningJobs, renderAgents, renderDrawerHead, handleEvent, onDocumentClick,
    // the settings dialog: the session's own background-job limits and agents' parameters
    SESSION_FIELDS, sessionSid, launcherApi, sessionFieldId, sessionOverride, parseSessionField, sessionSettingsPatch, contextHint,
    sessionFieldsHtml, settingsModal, networkHint,
    // Markdown (markdown.js) where agents', members' and the user's texts are shown
    md, decorate, MD_CACHE, mdFieldHtml, syncMdField, editMdField, taskResultHtml, renderTaskModal, updateTaskModal,
    renderMcp, renderTriggers, fileView, renderFileContent, toggleFileSource, openFile, isMarkdownPath, codeHtml,
    renderFileList, unlockFile, uploadFile, fileDownloadUrl,
    // skills: the Skills tab, its packages rows, the attach dialog, the standalone library, the role chips
    SK, apiRaw, actError, loadSkillData, roleSkillsOf, skillChipsHtml, skillSourceState, depsReason, skillDepsHtml,
    skillPreviewHtml, skillCardHtml, skillLibraryHtml, renderSkills, attachRows, attachWarnings, attachRowHtml, renderAttachList,
    attachSkillModal, toggleSkillPreview, attachSkill, detachSkill, saveSkill, rejectSkill, updateSkill, toggleSkillLog,
    reinstallSkill, deleteLibrarySkill,
    // subtasks on the board: the cards and their stacks, the crew chip, the toggle and the rows, the board's handlers
    boardCards, visibleCards, crewChipHtml, stackToggleHtml, stackRowHtml, dotHtml, statusKey, toggleStack, renderBoard,
    boardFocusKey, onBoardClick, onBoardKeydown, onBoardPointerdown, onBoardDragstart, onSearchInput, taskMatches,
    OPEN_STATUSES, TERMINAL_STATUSES, EMPTY_CARD, STACK_DOTS,
    // crew tasks in the task forms: the crew number and the directions fields, the modal's subtasks, the feed's values
    crewValue, crewOn, parseDirections, syncCrewField, taskSubtasksHtml, renderTaskSubtasks, newTaskModal, saveTask, fmtValue, CREW_MAX,
    // the question before a parent with open subtasks is closed (moveTask, saveTask, reviewTask)
    closeQuestion,
    // a session made by an earlier version: its 409 and the close 1011 (docs/SPEC.md §18.1)
    showEarlier, EARLIER_REASON, responseData, refresh,
    // a thread session (docs/SPEC.md §22.8): the mode, the thread tab, #1's card, the composers, the ⚙ dialog's fields
    sessionMode, isThread, applyMode, sessionFields, modeLineHtml, feedTypes, THREAD_ONLY, goalVoteShort, onGoalButton,
    seenKey, seenPosts, markSeen, postHasNews, postMatches, threadRowHtml, renderThreadFeed, renderThread,
    voteButtonsHtml, goalCardHtml, commentsHtml, postViewHtml, renderOpenPost, openPost, loadPost, onPostEvent,
    openComment, setThreadReply, clearThreadReply, sendThreadComment, castVote, postUpdateArgs, editPost, postComposer,
    goalAction, completeGoalModal, reopenGoalModal, subscriptionHtml, wireThread,
  };
}
if (typeof document !== "undefined") document.addEventListener("DOMContentLoaded", init);

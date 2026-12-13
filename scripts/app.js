import { QuestionParser } from './parser.js';
import { launchConfetti, pulseElement } from './effects.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const STORAGE_KEY = 'mim-quiz-state-v2';
const LANGUAGE_KEY = 'mim-quiz-language';
const THEME_KEY = 'mim-quiz-theme';

const state = {
  parts: [],
  currentPart: 1,
  answers: {},
  hints: {},
  currentQuestion: 1,
  viewMode: 'list',
  observer: null,
  checkedParts: {},
  language: 'kk'
};

const els = {
  partNav: $('#partSelector'),
  questions: $('#questionContainer'),
  loading: $('#loadingState'),
  error: $('#errorState'),
  errorText: $('.error-message'),
  counter: $('#questionCounter'),
  progress: $('#progressFill'),
  progressText: $('#progressText'),
  answered: $('#answeredCount'),
  total: $('#totalCount'),
  partTotal: $('#totalCountToolbar'),
  reset: $('#resetBtn'),
  theme: $('#themeToggle'),
  random: $('#randomBtn'),
  check: $('#checkPartBtn'),
  result: $('#resultPanel'),
  resultText: $('#resultText'),
  top: $('#topBtn'),
  listMode: $('#listModeBtn'),
  cardMode: $('#cardModeBtn'),
  cardNavigation: $('#cardNavigation'),
  prevQuestion: $('#prevQuestionBtn'),
  nextQuestion: $('#nextQuestionBtn'),
  cardPosition: $('#cardPosition'),
  cardAnswered: $('#cardAnswered'),
  languageKk: $('#languageKkBtn'),
  languageRu: $('#languageRuBtn')
};

const UI_TEXT = {
  kk: {
    pageTitle: 'МИМ — компьютерлік модельдеу тренажері',
    metaDescription: 'Компьютерлік модельдеу бойынша қазақ және орыс тілдеріндегі 299 сұрақтан тұратын интерактивті тест.',
    brandSubtitle: 'Компьютерлік модельдеу бойынша тест-тренажер',
    introSubtitle: 'Компьютерлік модельдеу бойынша тренажер',
    introKicker: 'ЦИФРЛЫҚ БІЛІМ БЕРУ',
    introFooter: 'ТЕСТІЛЕУГЕ ДАЙЫНДЫҚ',
    introAria: 'МИМ Quiz Lab — сайт іске қосылуда',
    twitchSubtitle: 'Тікелей эфирді осы беттен көр',
    twitchChannel: 'Арна ↗',
    twitchFooter: 'Twitch плеері · дыбысты плеердің ішінен қосыңыз',
    twitchOpen: 'Twitch-те ашу ↗',
    twitchLaunch: 'STROGO көру',
    languageLabel: 'Сайт тілі',
    quizProgressLabel: 'Тест прогресі',
    modeLabel: 'Өту режимі',
    viewModeLabel: 'Сұрақтарды көрсету режимі',
    backTop: 'Жоғарыға',
    partsAria: 'Тест бөлімін таңдау',
    cardNavAria: 'Сұрақтар арасында өту',
    twitchWidgetAria: 'Twitch плеері',
    twitchPanelAria: 'STROGO арнасының тікелей эфирі',
    twitchMinimize: 'Плеерді кішірейту',
    themeLight: 'Жарық тақырыпты қосу',
    themeDark: 'Қараңғы тақырыпты қосу',
    eyebrow: 'Өздігінен дайындалу режимі',
    heroTitle: 'Біліміңді шыңда.<br>10 бөлімді толық орында.',
    heroDescription: 'Жауап нұсқасын таңда, шам белгісі арқылы өзіңді тексер және тестке кейін сол жерден орал. Нәтижелер автоматты түрде сақталады.',
    statQuestions: 'Базадағы сұрақтар',
    statParts: 'Тест бөлімі',
    statVariants: 'Жауап нұсқалары',
    choosePart: 'Бөлімді таңда',
    partDescription: 'Әр бөлімде жауап беру барысы көрсетіледі',
    viewTitle: 'Өту форматы',
    viewDescription: 'Жауап беруге ыңғайлы тәсілді таңда',
    list: 'Тізім',
    cards: 'Карточкалар',
    random: 'Кездейсоқ',
    reset: 'Тазарту',
    check: 'Бөлімді тексеру',
    resultTitle: 'Бөлім нәтижесі',
    loading: 'Сұрақтар жүктелуде…',
    footer: 'МИМ Quiz Lab · GitHub Pages платформасында жұмыс істейді · Прогресс осы браузерде сақталады',
    part: 'Бөлім',
    questions: 'сұрақ',
    answered: 'жауап берілді',
    completed: 'аяқталды',
    question: 'СҰРАҚ',
    hint: 'Көмек',
    showHint: 'Дұрыс жауап пен түсіндірмені көрсету',
    hideHint: 'Дұрыс жауап пен түсіндірмені жасыру',
    why: 'Неліктен бұл жауап дұрыс?',
    previous: '← Артқа',
    next: 'Келесі →',
    last: 'Соңғы сұрақ',
    noAnswers: 'Алдымен кемінде бір сұраққа жауап бер.',
    resetConfirm: 'Осы бөлімдегі жауаптар мен көмектерді тазарту керек пе?',
    resetDone: 'Осы бөлімнің прогресі тазартылды.',
    error: 'Сұрақтарды жүктеу мүмкін болмады. TXT файлы сайтпен бір бумада орналасқанын тексер.',
    missingQuestion: 'Бастапқы файлда {total} сұрақ бар. Соңғы бөлімде {last} сұрақ; жоқ 300-сұрақ қолдан жасалмады.',
    sourceNote: 'Бастапқы TXT файлында авторлық түсіндірмелер жоқ. Көмек дұрыс жауапты көрсетіп, оның сұрақпен байланысын түсіндіреді.',
    explanation: '«{answer}» — дұрыс жауап: ол «{question}» сұрағының мазмұнына сәйкес келеді. Бастапқы файлда осы нұсқа дұрыс деп белгіленген. Файлда автордың жеке түсіндірмесі жоқ.',
    partResult: 'Дұрыс: {correct} / {answered} · {percent}%'
  },
  ru: {
    pageTitle: 'МИМ — тренажёр по компьютерному моделированию',
    metaDescription: 'Интерактивный тест по компьютерному моделированию: 299 вопросов на русском и казахском языках.',
    brandSubtitle: 'Тренажёр по компьютерному моделированию',
    introSubtitle: 'Тренажёр по компьютерному моделированию',
    introKicker: 'ЦИФРОВОЕ ОБУЧЕНИЕ',
    introFooter: 'ПОДГОТОВКА К ТЕСТИРОВАНИЮ',
    introAria: 'МИМ Quiz Lab — запуск сайта',
    twitchSubtitle: 'Стрим прямо на странице',
    twitchChannel: 'Канал ↗',
    twitchFooter: 'Плеер Twitch · звук включается в самом плеере',
    twitchOpen: 'Открыть на Twitch ↗',
    twitchLaunch: 'Смотреть STROGO',
    languageLabel: 'Язык сайта',
    quizProgressLabel: 'Прогресс теста',
    modeLabel: 'Режим прохождения',
    viewModeLabel: 'Режим отображения вопросов',
    backTop: 'Наверх',
    partsAria: 'Выбор части теста',
    cardNavAria: 'Навигация по вопросам',
    twitchWidgetAria: 'Twitch-плеер',
    twitchPanelAria: 'Трансляция канала STROGO',
    twitchMinimize: 'Свернуть плеер',
    themeLight: 'Включить светлую тему',
    themeDark: 'Включить тёмную тему',
    eyebrow: 'Режим самостоятельной подготовки',
    heroTitle: 'Прокачай знания.<br>Закрой все 10 частей.',
    heroDescription: 'Выбирай вариант ответа, проверяй себя подсказкой и возвращайся к тесту с того же места. Прогресс сохраняется автоматически.',
    statQuestions: 'вопросов в базе',
    statParts: 'частей теста',
    statVariants: 'вариантов ответа',
    choosePart: 'Выбери часть',
    partDescription: 'Прогресс ответов отображается на каждой карточке',
    viewTitle: 'Формат прохождения',
    viewDescription: 'Выбери, как удобнее отвечать',
    list: 'Список',
    cards: 'Карточки',
    random: 'Случайный',
    reset: 'Сбросить',
    check: 'Проверить часть',
    resultTitle: 'Результат части',
    loading: 'Загружаю вопросы…',
    footer: 'МИМ Quiz Lab · Работает на GitHub Pages · Прогресс хранится в этом браузере',
    part: 'Часть',
    questions: 'вопросов',
    answered: 'отвечено',
    completed: 'завершено',
    question: 'ВОПРОС',
    hint: 'Подсказка',
    showHint: 'Показать правильный ответ и объяснение',
    hideHint: 'Скрыть правильный ответ и объяснение',
    why: 'Почему этот ответ правильный',
    previous: '← Назад',
    next: 'Далее →',
    last: 'Последний вопрос',
    noAnswers: 'Сначала ответь хотя бы на один вопрос.',
    resetConfirm: 'Сбросить ответы и подсказки в этой части?',
    resetDone: 'Прогресс этой части сброшен.',
    error: 'Не удалось загрузить вопросы. Проверьте, что TXT-файл лежит рядом с index.html.',
    missingQuestion: 'В исходнике найдено {total} вопросов. В последней части {last}; отсутствующий вопрос №300 не добавлялся.',
    sourceNote: 'В исходном TXT нет отдельных авторских объяснений. Подсказка показывает правильный ответ и поясняет его связь с формулировкой вопроса.',
    explanation: '«{answer}» — правильный вариант: он соответствует тому, что спрашивается в формулировке «{question}». В исходном файле этот вариант отмечен как правильный. Отдельного авторского комментария к вопросу в файле нет.',
    partResult: 'Правильно: {correct} из {answered} · {percent}%'
  }
};

function ui(key) { return UI_TEXT[state.language][key] || key; }
function updateTwitchLauncherLabel() {
  const launcher = $('#twitchLauncher');
  if (!launcher) return;
  const icon = $('.twitch-launcher-icon', launcher);
  launcher.replaceChildren(icon, document.createTextNode(UI_TEXT[state.language].twitchLaunch));
}
function fill(template, values) {
  return template.replace(/\{(\w+)\}/g, (_, key) => String(values[key] ?? ''));
}
function languageStorageKey() { return `${STORAGE_KEY}-${state.language}`; }

function updateStaticLanguage() {
  const t = UI_TEXT[state.language];
  document.documentElement.lang = state.language === 'kk' ? 'kk' : 'ru';
  document.title = t.pageTitle;
  $('meta[name="description"]').setAttribute('content', t.metaDescription);
  $('.brand-copy small').textContent = t.brandSubtitle;
  $('.hero .eyebrow').textContent = t.eyebrow;
  $('.hero h1').innerHTML = t.heroTitle;
  $('.hero p').textContent = t.heroDescription;
  const stats = $$('.hero-stats .stat span');
  if (stats[0]) stats[0].textContent = t.statQuestions;
  if (stats[1]) stats[1].textContent = t.statParts;
  if (stats[2]) stats[2].textContent = t.statVariants;
  $('.section-heading h2').textContent = t.choosePart;
  $('.section-heading p').textContent = t.partDescription;
  $('.view-switch-copy strong').textContent = t.viewTitle;
  $('.view-switch-copy span').textContent = t.viewDescription;
  els.listMode.innerHTML = '☷ ' + t.list;
  els.cardMode.innerHTML = '▣ ' + t.cards;
  $('#randomBtn').innerHTML = '<span>⤨</span> ' + t.random;
  els.reset.innerHTML = '<span>↻</span> ' + t.reset;
  els.check.innerHTML = '<span>✓</span> ' + t.check;
  els.result.querySelector('strong').textContent = t.resultTitle;
  els.loading.querySelector('p').textContent = t.loading;
  $('.app-shell > .footer-note').textContent = t.footer;
  $('.intro-subtitle').textContent = t.introSubtitle;
  $('.intro-kicker').textContent = t.introKicker;
  $('.intro-footer span:first-child').textContent = t.introFooter;
  $('.intro-screen').setAttribute('aria-label', t.introAria);
  $('.language-switch').setAttribute('aria-label', t.languageLabel);
  els.top.setAttribute('aria-label', t.backTop);
  els.partNav.setAttribute('aria-label', t.partsAria);
  els.cardNavigation.setAttribute('aria-label', t.cardNavAria);
  $('#twitchWidget').setAttribute('aria-label', t.twitchWidgetAria);
  $('#twitchPanel').setAttribute('aria-label', t.twitchPanelAria);
  $('#twitchMinimize').setAttribute('aria-label', t.twitchMinimize);
  $('#twitchMinimize').title = t.twitchMinimize;
  $('.quiz-toolbar').setAttribute('aria-label', t.quizProgressLabel);
  $('.view-switch').setAttribute('aria-label', t.modeLabel);
  $('.view-switch-buttons').setAttribute('aria-label', t.viewModeLabel);
  $('.twitch-channel-copy span').textContent = t.twitchSubtitle;
  $('.twitch-header-link').textContent = t.twitchChannel;
  $('.twitch-panel-footer span').textContent = t.twitchFooter;
  $('.twitch-panel-footer a').textContent = t.twitchOpen;
  updateTwitchLauncherLabel();
  els.prevQuestion.textContent = t.previous;
  els.nextQuestion.textContent = t.next;
  els.languageKk.classList.toggle('active', state.language === 'kk');
  els.languageRu.classList.toggle('active', state.language === 'ru');
  els.languageKk.setAttribute('aria-pressed', String(state.language === 'kk'));
  els.languageRu.setAttribute('aria-pressed', String(state.language === 'ru'));
  els.theme.setAttribute('aria-label', document.documentElement.dataset.theme === 'dark' ? t.themeLight : t.themeDark);
  els.listMode.classList.toggle('active', state.viewMode === 'list');
  els.cardMode.classList.toggle('active', state.viewMode === 'cards');
  els.listMode.setAttribute('aria-pressed', String(state.viewMode === 'list'));
  els.cardMode.setAttribute('aria-pressed', String(state.viewMode === 'cards'));
}

function loadSavedState() {
  state.answers = {};
  state.hints = {};
  state.checkedParts = {};
  state.currentPart = 1;
  state.currentQuestion = 1;
  state.viewMode = 'list';
  try {
    let savedRaw = localStorage.getItem(languageStorageKey());
    if (!savedRaw && state.language === 'kk') {
      // Migrate progress from the original single-language release into the Kazakh profile.
      savedRaw = localStorage.getItem(STORAGE_KEY);
      if (savedRaw) localStorage.setItem(languageStorageKey(), savedRaw);
    }
    const saved = JSON.parse(savedRaw || '{}');
    state.answers = saved.answers && typeof saved.answers === 'object' ? saved.answers : {};
    state.hints = saved.hints && typeof saved.hints === 'object' ? saved.hints : {};
    state.checkedParts = saved.checkedParts && typeof saved.checkedParts === 'object' ? saved.checkedParts : {};
    state.currentPart = Number.isInteger(saved.currentPart) ? saved.currentPart : 1;
    state.currentQuestion = Number.isInteger(saved.currentQuestion) ? saved.currentQuestion : 1;
    state.viewMode = saved.viewMode === 'cards' ? 'cards' : 'list';
  } catch {
    state.answers = {};
    state.hints = {};
    state.checkedParts = {};
  }
}

function saveState() {
  try {
    localStorage.setItem(languageStorageKey(), JSON.stringify({
      answers: state.answers,
      hints: state.hints,
      checkedParts: state.checkedParts,
      currentPart: state.currentPart,
      currentQuestion: state.currentQuestion,
      viewMode: state.viewMode
    }));
  } catch { /* Storage can be unavailable in private browsing. */ }
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch {}
  els.theme.setAttribute('aria-label', theme === 'dark' ? ui('themeLight') : ui('themeDark'));
  els.theme.innerHTML = theme === 'dark' ? icon('sun') : icon('moon');
}

function initTheme() {
  let saved = 'dark';
  try { saved = localStorage.getItem(THEME_KEY) || 'dark'; } catch {}
  setTheme(saved === 'light' ? 'light' : 'dark');
}

function icon(name) {
  const paths = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>',
    moon: '<path d="M20.9 13A8.5 8.5 0 0 1 11 3.1 8.6 8.6 0 1 0 20.9 13Z"/>',
    bulb: '<path d="M9 18h6m-5 4h4m-2-20a7 7 0 0 0-4 12.7c.8.6 1 1.3 1 2.3h6c0-1 .2-1.7 1-2.3A7 7 0 0 0 12 2Z"/>',
    shuffle: '<path d="m18 14 4 4-4 4m0-20 4 4-4 4M2 18h2.5a6 6 0 0 0 4.2-1.7l6.6-8.6A6 6 0 0 1 19.5 6H22M2 6h2.5a6 6 0 0 1 4.2 1.7l1.2 1.5m3.4 4.6 1.2 1.5a6 6 0 0 0 4.2 1.7H22"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    arrow: '<path d="M12 19V5m-7 7 7-7 7 7"/>'
  };
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${paths[name] || ''}</svg>`;
}

function seededShuffle(items, seed) {
  const array = [...items];
  let value = seed * 9301 + 49297;
  for (let i = array.length - 1; i > 0; i--) {
    value = (value * 233 + 17) % 100003;
    const j = value % (i + 1);
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function renderParts() {
  els.partNav.replaceChildren();
  state.parts.forEach(part => {
    const button = document.createElement('button');
    button.className = 'part-btn';
    button.type = 'button';
    button.dataset.part = part.partNumber;
    button.innerHTML = `<span class="part-label">${ui('part')} ${part.partNumber}</span><span class="part-meta">${part.questions.length} ${ui('questions')}</span>`;
    if (part.partNumber === state.currentPart) button.classList.add('active');
    els.partNav.append(button);
  });
  updatePartButtons();
}

function updatePartButtons() {
  $$('.part-btn', els.partNav).forEach(button => {
    const partNumber = Number(button.dataset.part);
    const part = state.parts[partNumber - 1];
    const done = part.questions.filter(q => state.answers[q.id] !== undefined).length;
    $('.part-meta', button).textContent = `${done}/${part.questions.length} ${ui('answered')}`;
    button.classList.toggle('active', partNumber === state.currentPart);
    button.classList.toggle('complete', done === part.questions.length && done > 0);
  });
}

function createQuestionCard(question) {
  const card = document.createElement('article');
  card.className = 'question-card';
  card.id = question.id;
  card.dataset.questionNumber = question.questionNumber;

  const header = document.createElement('div');
  header.className = 'question-header';

  const number = document.createElement('span');
  number.className = 'question-number';
  number.textContent = `${ui('question')} ${String(question.questionNumber).padStart(2, '0')}`;

  const hint = document.createElement('button');
  hint.className = 'hint-btn';
  hint.type = 'button';
  hint.dataset.questionId = question.id;
  const hintVisible = Boolean(state.hints[question.id]);
  hint.setAttribute('aria-label', hintVisible ? ui('hideHint') : ui('showHint'));
  hint.setAttribute('aria-pressed', String(hintVisible));
  hint.innerHTML = `${icon('bulb')}<span>${ui('hint')}</span>`;
  if (hintVisible) hint.classList.add('active');

  header.append(number, hint);

  const title = document.createElement('h2');
  title.className = 'question-text';
  title.textContent = question.text;

  const options = document.createElement('div');
  options.className = 'answer-options';
  const shuffled = seededShuffle(question.variants, question.sourceNumber);
  shuffled.forEach((variant, index) => {
    const label = document.createElement('label');
    label.className = 'option';
    const radio = document.createElement('input');
    radio.type = 'radio';
    radio.name = question.id;
    radio.value = String(index);
    radio.dataset.questionId = question.id;
    radio.dataset.answer = variant;
    const marker = document.createElement('span');
    marker.className = 'option-marker';
    marker.textContent = String.fromCharCode(65 + index);
    const text = document.createElement('span');
    text.className = 'option-text';
    text.textContent = variant;
    label.append(radio, marker, text);
    options.append(label);
  });

  const saved = state.answers[question.id];
  if (saved !== undefined) {
    const selected = [...options.querySelectorAll('input')].find(input => input.dataset.answer === saved);
    if (selected) {
      selected.checked = true;
      selected.closest('.option').classList.add('selected');
    }
  }

  const explanation = document.createElement('div');
  explanation.className = 'explanation';
  explanation.setAttribute('aria-live', 'polite');
  card.append(header, title, options, explanation);
  if (hintVisible) setHintUI(question, card, true);
  return card;
}

function explanationFor(question) {
  const q = question.text.replace(/[?？]+$/, '').trim();
  const a = question.correctAnswer.trim();
  return fill(ui('explanation'), { answer: a, question: q });
}

function showAnswer(question, card, variants, explanation) {
  const correctIndex = variants.findIndex(v => v.trim().toLocaleLowerCase() === question.correctAnswer.trim().toLocaleLowerCase());
  const selected = $('input:checked', card);
  $$('.option', card).forEach((option, index) => {
    option.classList.remove('correct', 'incorrect');
    if (index === correctIndex) option.classList.add('correct', 'answer-revealed');
    if (selected && option.contains(selected) && index !== correctIndex) option.classList.add('incorrect', 'answer-revealed');
  });
  explanation.replaceChildren();
  const heading = document.createElement('strong');
  heading.textContent = ui('why');
  const reason = document.createElement('p');
  reason.textContent = explanationFor(question);
  explanation.append(heading, reason);
  explanation.classList.add('visible');
}

function renderQuestions() {
  if (!state.parts.length) return;
  if (state.observer) state.observer.disconnect();

  const part = state.parts[state.currentPart - 1];
  const fragment = document.createDocumentFragment();
  const questions = state.viewMode === 'cards'
    ? [part.questions[state.currentQuestion - 1]]
    : part.questions;

  questions.filter(Boolean).forEach(question => {
    const card = createQuestionCard(question);
    card.style.setProperty('--card-index', question.questionNumber - 1);
    fragment.append(card);
  });

  els.questions.replaceChildren(fragment);
  els.questions.classList.remove('part-enter');
  requestAnimationFrame(() => els.questions.classList.add('part-enter'));
  els.questions.classList.toggle('card-view', state.viewMode === 'cards');
  els.questions.classList.remove('is-empty');
  els.counter.textContent = ui('question') + ' ' + state.currentQuestion + ' / ' + part.questions.length;
  els.cardNavigation.hidden = state.viewMode !== 'cards';
  updateCardNavigation();

  if (state.viewMode === 'list' && 'IntersectionObserver' in window) {
    state.observer = new IntersectionObserver(entries => {
      const visible = entries
        .filter(entry => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (!visible) return;
      const nextQuestion = Number(visible.target.dataset.questionNumber);
      if (nextQuestion !== state.currentQuestion) {
        state.currentQuestion = nextQuestion;
        els.counter.textContent = ui('question') + ' ' + state.currentQuestion + ' / ' + part.questions.length;
        saveState();
      }
    }, {
      root: null,
      rootMargin: '-15% 0px -65% 0px',
      threshold: [0, .2, .5]
    });
    $$('.question-card', els.questions).forEach(card => state.observer.observe(card));
  }

  els.result.classList.remove('visible');
  updateProgress();
}

function updateCardNavigation(){const p=state.parts[state.currentPart-1];if(!p||state.viewMode!=='cards')return;const total=p.questions.length,done=p.questions.filter(q=>state.answers[q.id]!==undefined).length;els.cardPosition.textContent=`${state.currentQuestion} / ${total}`;els.cardAnswered.textContent=`${done} ${ui('answered')}`;els.prevQuestion.disabled=state.currentQuestion<=1;els.nextQuestion.disabled=state.currentQuestion>=total;els.nextQuestion.textContent=state.currentQuestion>=total?ui('last'):ui('next');}
function goToQuestion(n){const total=state.parts[state.currentPart-1].questions.length;state.currentQuestion=Math.max(1,Math.min(total,n));renderQuestions();saveState();}

function updateProgress() {
  const part = state.parts[state.currentPart - 1];
  const answered = part.questions.filter(q => state.answers[q.id] !== undefined).length;
  const total = part.questions.length;
  els.answered.textContent = answered;
  els.partTotal.textContent = total;
  els.progress.style.width = `${total ? answered / total * 100 : 0}%`;
  els.progressText.textContent = `${Math.round(total ? answered / total * 100 : 0)}% ${ui('completed')}`;
  updatePartButtons();
}

function setViewMode(mode){if(!['list','cards'].includes(mode)||state.viewMode===mode)return;if(state.observer)state.observer.disconnect();state.viewMode=mode;els.listMode.classList.toggle('active',mode==='list');els.cardMode.classList.toggle('active',mode==='cards');els.listMode.setAttribute('aria-pressed',String(mode==='list'));els.cardMode.setAttribute('aria-pressed',String(mode==='cards'));renderQuestions();saveState();}
function selectPart(number) {
  if (!Number.isInteger(number) || number < 1 || number > 10) return;
  state.currentPart = number;
  state.currentQuestion = 1;
  renderParts();
  renderQuestions();
  saveState();
}

function setHintUI(question, card, visible) {
  const button = $('.hint-btn', card);
  const explanation = $('.explanation', card);
  button.classList.toggle('active', visible);
  button.setAttribute('aria-pressed', String(visible));
  button.setAttribute('aria-label', visible ? ui('hideHint') : ui('showHint'));

  if (visible) {
    const variants = $$( '.option-text', card).map(node => node.textContent);
    showAnswer(question, card, variants, explanation);
    return;
  }

  explanation.replaceChildren();
  explanation.classList.remove('visible');
  $$( '.option', card).forEach(option => {
    option.classList.remove('correct', 'incorrect', 'answer-revealed');
  });
}

function handleHint(questionId) {
  const question = state.parts.flatMap(p => p.questions).find(q => q.id === questionId);
  const card = document.getElementById(questionId);
  if (!question || !card) return;

  const shouldShow = !Boolean(state.hints[questionId]);
  if (shouldShow) state.hints[questionId] = true;
  else delete state.hints[questionId];

  setHintUI(question, card, shouldShow);
  saveState();
}

function checkPart() {
  const part = state.parts[state.currentPart - 1];
  const answered = part.questions.filter(q => state.answers[q.id] !== undefined);
  if (!answered.length) {
    showToast(ui('noAnswers'));
    return;
  }
  let correct = 0;
  part.questions.forEach(question => {
    const chosen = state.answers[question.id];
    if (chosen !== undefined && chosen.trim().toLocaleLowerCase() === question.correctAnswer.trim().toLocaleLowerCase()) correct++;
    if (chosen !== undefined) {
      state.hints[question.id] = true;
      const card = document.getElementById(question.id);
      if (card) setHintUI(question, card, true);
    }
  });
  const percent = Math.round(correct / answered.length * 100);
  els.resultText.textContent = fill(ui('partResult'), { correct, answered: answered.length, percent });
  els.result.classList.add('visible');
  pulseElement(els.result);
  if (percent >= 70) launchConfetti();
  state.checkedParts[state.currentPart] = { correct, answered: answered.length };
  saveState();
}

function resetPart() {
  const part = state.parts[state.currentPart - 1];
  if (!window.confirm(ui('resetConfirm'))) return;
  part.questions.forEach(q => {
    delete state.answers[q.id];
    delete state.hints[q.id];
  });
  delete state.checkedParts[state.currentPart];
  saveState();
  renderQuestions();
  showToast(ui('resetDone'));
}

let toastTimer;
function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
}

function bindEvents() {
  els.partNav.addEventListener('click', event => {
    const button = event.target.closest('[data-part]');
    if (button) selectPart(Number(button.dataset.part));
  });

  els.questions.addEventListener('change', event => {
    const input = event.target.closest('input[type="radio"][data-question-id]');
    if (!input) return;
    const { questionId, answer } = input.dataset;
    state.answers[questionId] = answer;
    const card = input.closest('.question-card');
    $$('.option', card).forEach(option => option.classList.toggle('selected', option.contains(input)));
    if (state.hints[questionId]) {
      const question = state.parts.flatMap(p => p.questions).find(q => q.id === questionId);
      showAnswer(question, card, $$('.option-text', card).map(node => node.textContent), $('.explanation', card));
    }
    saveState();
    updateProgress();
  });

  els.questions.addEventListener('click', event => {
    const hint = event.target.closest('.hint-btn');
    if (hint) handleHint(hint.dataset.questionId);
  });

  els.theme.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    setTheme(next);
  });
  els.languageKk.addEventListener('click', () => changeLanguage('kk'));
  els.languageRu.addEventListener('click', () => changeLanguage('ru'));
  els.listMode.addEventListener('click',()=>setViewMode('list'));
  els.cardMode.addEventListener('click',()=>setViewMode('cards'));
  els.prevQuestion.addEventListener('click',()=>goToQuestion(state.currentQuestion-1));
  els.nextQuestion.addEventListener('click',()=>goToQuestion(state.currentQuestion+1));
  els.reset.addEventListener('click', resetPart);
  els.check.addEventListener('click', checkPart);
  els.random.addEventListener('click', () => {
    const cards = $$('.question-card', els.questions);
    const part = state.parts[state.currentPart - 1];
    if (!part?.questions.length) return;
    const target = Math.floor(Math.random() * part.questions.length) + 1;
    if (state.viewMode === 'cards') goToQuestion(target);
    else {
      state.currentQuestion = target;
      saveState();
      document.getElementById(part.questions[target - 1].id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
  els.top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

async function loadQuestionBank(language) {
  const loadToken = ++languageLoadToken;
  state.language = language;
  loadSavedState();
  updateStaticLanguage();
  els.loading.hidden = false;
  els.error.hidden = true;
  els.questions.replaceChildren();
  els.partNav.replaceChildren();
  els.result.classList.remove('visible');
  try {
    const file = language === 'kk' ? './МИМ%20question1-300%2B%2B.txt' : './questions-ru.txt';
    const data = await new QuestionParser().initialize(file);
    if (loadToken !== languageLoadToken) return;
    state.parts = data.parts;
    state.currentPart = Math.max(1, Math.min(10, state.currentPart));
    const selectedPart = state.parts[state.currentPart - 1];
    state.currentQuestion = Math.max(1, Math.min(selectedPart.questions.length, state.currentQuestion));
    els.loading.hidden = true;
    els.total.textContent = data.totalQuestions;
    $('#bankInfo').textContent = language === 'kk' ? `${data.totalQuestions} сұрақ · 10 бөлім` : `${data.totalQuestions} вопросов · 10 частей`;
    if (data.validation.errors.length) {
      $('#dataNotice').textContent = fill(ui('missingQuestion'), { total: data.totalQuestions, last: data.parts[9].questions.length });
      $('#dataNotice').hidden = false;
    } else {
      $('#dataNotice').hidden = true;
    }
    updateStaticLanguage();
    renderParts();
    renderQuestions();
    saveState();
  } catch (error) {
    if (loadToken !== languageLoadToken) return;
    els.loading.hidden = true;
    els.error.hidden = false;
    els.errorText.textContent = ui('error');
    console.error('Question bank loading failed:', error);
  }
}

let languageLoadToken = 0;
async function changeLanguage(language) {
  if (!['kk', 'ru'].includes(language) || language === state.language) return;
  saveState();
  try { localStorage.setItem(LANGUAGE_KEY, language); } catch {}
  await loadQuestionBank(language);
}

async function init() {
  try { state.language = localStorage.getItem(LANGUAGE_KEY) === 'ru' ? 'ru' : 'kk'; } catch { state.language = 'kk'; }
  loadSavedState();
  els.top.innerHTML = icon('arrow');
  initTheme();
  bindEvents();
  updateStaticLanguage();
  await loadQuestionBank(state.language);
}

document.addEventListener('DOMContentLoaded', init);









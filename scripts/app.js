import { QuestionParser } from './parser.js';
import { launchConfetti, pulseElement } from './effects.js';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const STORAGE_KEY = 'mim-quiz-state-v2';
const THEME_KEY = 'mim-quiz-theme';
const parser = new QuestionParser();

const state = {
  parts: [],
  currentPart: 1,
  answers: {},
  hints: {},
  currentQuestion: 1,
  viewMode: 'list',
  observer: null,
  checkedParts: {}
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
  cardAnswered: $('#cardAnswered')
};

function loadSavedState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    state.answers = saved.answers && typeof saved.answers === 'object' ? saved.answers : {};
    state.hints = saved.hints && typeof saved.hints === 'object' ? saved.hints : {};
    state.checkedParts = saved.checkedParts && typeof saved.checkedParts === 'object' ? saved.checkedParts : {};
  } catch {
    state.answers = {};
    state.hints = {};
    state.checkedParts = {};
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      answers: state.answers,
      hints: state.hints,
      checkedParts: state.checkedParts
    }));
  } catch { /* Storage can be unavailable in private browsing. */ }
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(THEME_KEY, theme); } catch {}
  els.theme.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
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
    button.innerHTML = `<span class="part-label">Часть ${part.partNumber}</span><span class="part-meta">${part.questions.length} вопросов</span>`;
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
    $('.part-meta', button).textContent = `${done}/${part.questions.length} отвечено`;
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
  number.textContent = `ВОПРОС ${String(question.questionNumber).padStart(2, '0')}`;

  const hint = document.createElement('button');
  hint.className = 'hint-btn';
  hint.type = 'button';
  hint.dataset.questionId = question.id;
  const hintVisible = Boolean(state.hints[question.id]);
  hint.setAttribute('aria-label', hintVisible ? 'Скрыть правильный ответ и объяснение' : 'Показать правильный ответ и объяснение');
  hint.setAttribute('aria-pressed', String(hintVisible));
  hint.innerHTML = `${icon('bulb')}<span>Подсказка</span>`;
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
  return `«${a}» — правильный вариант: он соответствует тому, что спрашивается в формулировке «${q}». В исходном файле этот вариант отмечен как правильный. Отдельного авторского комментария к вопросу в файле нет.`;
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
  heading.textContent = 'Почему этот ответ правильный';
  const reason = document.createElement('p');
  reason.textContent = explanationFor(question);
  explanation.append(heading, reason);
  explanation.classList.add('visible');
}

function renderQuestions() {
 if(state.observer)state.observer.disconnect();const part=state.parts[state.currentPart-1],fragment=document.createDocumentFragment();const questions=state.viewMode==='cards'?[part.questions[state.currentQuestion-1]]:part.questions;questions.filter(Boolean).forEach(question=>{const card=createQuestionCard(question);card.style.setProperty('--card-index',question.questionNumber-1);fragment.append(card);});els.questions.replaceChildren(fragment);els.questions.classList.remove('part-enter');requestAnimationFrame(()=>els.questions.classList.add('part-enter'));els.questions.classList.toggle('card-view',state.viewMode==='cards');els.questions.classList.remove('is-empty');els.counter.textContent=`Вопрос ${state.currentQuestion} из ${part.questions.length}`;els.cardNavigation.hidden=state.viewMode!=='cards';updateCardNavigation();if(state.viewMode==='list'&&'IntersectionObserver'in window){state.observer=new IntersectionObserver(entries=>{const v=entries.filter(x=>x.isIntersecting).sort((x,y)=>y.intersectionRatio-x.intersectionRatio)[0];if(v){state.currentQuestion=Number(v.target.dataset.questionNumber);els.counter.textContent=`Вопрос ${state.currentQuestion} из ${part.questions.length}`;}},{root:null,rootMargin:'-15% 0px -65% 0px',threshold:[0,.2,.5]});$$('.question-card',els.questions).forEach(c=>state.observer.observe(c));}els.result.classList.remove('visible');updateProgress();
}
function updateCardNavigation(){const p=state.parts[state.currentPart-1];if(!p||state.viewMode!=='cards')return;const total=p.questions.length,done=p.questions.filter(q=>state.answers[q.id]!==undefined).length;els.cardPosition.textContent=`${state.currentQuestion} / ${total}`;els.cardAnswered.textContent=`${done} отвечено`;els.prevQuestion.disabled=state.currentQuestion<=1;els.nextQuestion.disabled=state.currentQuestion>=total;els.nextQuestion.textContent=state.currentQuestion>=total?'Последний вопрос':'Далее →';}
function goToQuestion(n){const total=state.parts[state.currentPart-1].questions.length;state.currentQuestion=Math.max(1,Math.min(total,n));renderQuestions();}

function updateProgress() {
  const part = state.parts[state.currentPart - 1];
  const answered = part.questions.filter(q => state.answers[q.id] !== undefined).length;
  const total = part.questions.length;
  els.answered.textContent = answered;
  els.partTotal.textContent = total;
  els.progress.style.width = `${total ? answered / total * 100 : 0}%`;
  els.progressText.textContent = `${Math.round(total ? answered / total * 100 : 0)}% завершено`;
  updatePartButtons();
}

function setViewMode(mode){if(!['list','cards'].includes(mode)||state.viewMode===mode)return;if(state.observer)state.observer.disconnect();state.viewMode=mode;els.listMode.classList.toggle('active',mode==='list');els.cardMode.classList.toggle('active',mode==='cards');els.listMode.setAttribute('aria-pressed',String(mode==='list'));els.cardMode.setAttribute('aria-pressed',String(mode==='cards'));renderQuestions();}
function selectPart(number) {
  if (!Number.isInteger(number) || number < 1 || number > 10) return;
  state.currentPart = number;
  renderParts();
  renderQuestions();
}

function setHintUI(question, card, visible) {
  const button = $('.hint-btn', card);
  const explanation = $('.explanation', card);
  button.classList.toggle('active', visible);
  button.setAttribute('aria-pressed', String(visible));
  button.setAttribute('aria-label', visible ? 'Скрыть правильный ответ и объяснение' : 'Показать правильный ответ и объяснение');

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
    showToast('Сначала ответь хотя бы на один вопрос.');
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
  els.resultText.textContent = `Правильно: ${correct} из ${answered.length} · ${percent}%`;
  els.result.classList.add('visible');
  pulseElement(els.result);
  if (percent >= 70) launchConfetti();
  state.checkedParts[state.currentPart] = { correct, answered: answered.length };
  saveState();
}

function resetPart() {
  const part = state.parts[state.currentPart - 1];
  if (!window.confirm(`Сбросить ответы и подсказки в части ${state.currentPart}?`)) return;
  part.questions.forEach(q => {
    delete state.answers[q.id];
    delete state.hints[q.id];
  });
  delete state.checkedParts[state.currentPart];
  saveState();
  renderQuestions();
  showToast('Прогресс этой части сброшен.');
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
      document.getElementById(part.questions[target - 1].id)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
  els.top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

async function init() {
  loadSavedState();
  els.top.innerHTML = icon('arrow');
  initTheme();
  bindEvents();
  try {
    const data = await parser.initialize('./МИМ%20question1-300%2B%2B.txt');
    state.parts = data.parts;
    els.loading.hidden = true;
    els.total.textContent = data.totalQuestions;
    $('#bankInfo').textContent = `${data.totalQuestions} вопросов · 10 частей`;
    if (data.validation.errors.length) {
      $('#dataNotice').textContent = `В исходнике найдено ${data.totalQuestions} вопросов. Последняя часть содержит ${data.parts[9].questions.length}; отсутствующий вопрос не добавлялся.`;
      $('#dataNotice').hidden = false;
    }
    renderParts();
    renderQuestions();
  } catch (error) {
    els.loading.hidden = true;
    els.error.hidden = false;
    els.errorText.textContent = error.message || 'Не удалось загрузить вопросы. Проверьте, что TXT-файл лежит рядом с index.html.';
  }
}

document.addEventListener('DOMContentLoaded', init);









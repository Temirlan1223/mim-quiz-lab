import assert from 'node:assert/strict';
import fs from 'node:fs';
import { QuestionParser } from '../scripts/parser.js';

const files = [
  { language: 'kk', path: '../МИМ question1-300++.txt' },
  { language: 'ru', path: '../questions-ru.txt' }
];

const banks = files.map(({ language, path }) => {
  const raw = fs.readFileSync(new URL(path, import.meta.url), 'utf8').replace(/^\uFEFF/, '');
  const markers = [...raw.matchAll(/<(question\d+)>/gi)].map(match => match[1].toLowerCase());
  const rightTags = [...raw.matchAll(/<variantright>/gi)].length;
  const parser = new QuestionParser();
  const questions = parser.parseQuestions(raw);
  const parts = parser.organizeParts();

  assert.equal(questions.length, 299, language + ': должно быть 299 вопросов');
  assert.equal(parts.length, 10, language + ': должно быть 10 частей');
  assert.deepEqual(parts.map(part => part.questions.length), [30, 30, 30, 30, 30, 30, 30, 30, 30, 29]);
  assert.equal(rightTags, 299, language + ': у каждого вопроса должен быть один правильный ответ');

  for (const question of questions) {
    assert.ok(question.text, language + ': пустая формулировка ' + question.id);
    assert.ok(question.correctAnswer, language + ': нет правильного ответа ' + question.id);
    assert.equal(question.variants.length, 5, language + ': неверное число вариантов ' + question.id);
    assert.ok(
      question.variants.some(option => option.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase()),
      language + ': правильный ответ отсутствует среди вариантов ' + question.id
    );
  }

  return { language, markers, questions };
});

assert.deepEqual(
  banks[0].markers,
  banks[1].markers,
  'Казахский и русский банки должны иметь одинаковый порядок разделов и вопросов'
);

for (let index = 0; index < banks[0].questions.length; index++) {
  assert.equal(banks[0].questions[index].sourceNumber, banks[1].questions[index].sourceNumber);
  assert.equal(banks[0].questions[index].variants.length, banks[1].questions[index].variants.length);
}

console.log('PASS bilingual: 299 вопросов в каждой версии; порядок, разделы и 5 вариантов сохранены.');

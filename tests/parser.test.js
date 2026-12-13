import assert from 'node:assert/strict';
import fs from 'node:fs';
import { QuestionParser } from '../scripts/parser.js';

const source = fs.readFileSync(new URL('../МИМ question1-300++.txt', import.meta.url), 'utf8');
const parser = new QuestionParser();
const questions = parser.parseQuestions(source);
const parts = parser.organizeParts();

assert.equal(questions.length, 299, 'Исходный банк должен содержать 299 вопросов');
assert.equal(parts.length, 10, 'Должно быть 10 частей');
assert.deepEqual(parts.map(part => part.questions.length), [30,30,30,30,30,30,30,30,30,29]);

for (const q of questions) {
  assert.ok(q.text, 'Пустой текст: ' + q.id);
  assert.ok(q.correctAnswer, 'Нет ключа: ' + q.id);
  assert.equal(q.variants.length, 5, 'Должно быть 5 вариантов: ' + q.id);
  assert.ok(q.variants.some(v => v.trim().toLowerCase() === q.correctAnswer.trim().toLowerCase()), 'Нет ключа среди вариантов: ' + q.id);
}

const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const app = fs.readFileSync(new URL('../scripts/app.js', import.meta.url), 'utf8');
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
assert.equal(new Set(ids).size, ids.length, 'В HTML обнаружены повторяющиеся id');
const requiredIds = [...app.matchAll(/\$\('#([^']+)'/g)].map(match => match[1]);
for (const id of requiredIds) assert.ok(ids.includes(id), 'Нет элемента #' + id + ' в index.html');

console.log('PASS: 299 вопросов; 10 частей; по 5 вариантов; HTML IDs и app.js selectors согласованы.');

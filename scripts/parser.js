/**
 * QuestionParser — resilient parser for the original MIM question bank.
 * Supports question1/question2/question3 and preserves source wording.
 */
export class QuestionParser {
  constructor() {
    this.questions = [];
    this.parts = [];
  }

  async loadFile(filePath = './МИМ question1-300++.txt') {
    const response = await fetch(filePath, { cache: 'no-cache' });
    if (!response.ok) throw new Error('Файл с вопросами не найден');
    return (await response.text()).replace(/^\uFEFF/, '');
  }

  parseQuestions(content) {
    const blocks = [...content.matchAll(/<question\d+>\s*([\s\S]*?)(?=<question\d+>|$)/gi)];
    const parsed = [];

    for (const [index, match] of blocks.entries()) {
      const block = match[1].trim();
      const firstTag = block.search(/<(?:variantright|variant)>/i);
      const questionText = (firstTag >= 0 ? block.slice(0, firstTag) : block)
        .replace(/\s+/g, ' ').trim();
      const correctMatch = block.match(/<variantright>\s*([^<\r\n]+)/i);
      const correctAnswer = correctMatch?.[1]?.replace(/\s+/g, ' ').trim() || '';
      const variants = [...block.matchAll(/<variant>\s*([^<\r\n]+)/gi)]
        .map(item => item[1].replace(/\s+/g, ' ').trim())
        .filter(Boolean);

      if (correctAnswer && !variants.some(v => normalize(v) === normalize(correctAnswer))) {
        variants.unshift(correctAnswer);
      }
      const uniqueVariants = [...new Map(variants.map(v => [normalize(v), v])).values()];

      if (!questionText || !correctAnswer || uniqueVariants.length < 2) continue;

      parsed.push({
        id: `q${index + 1}`,
        sourceNumber: index + 1,
        text: questionText,
        correctAnswer,
        variants: uniqueVariants
      });
    }

    this.questions = parsed;
    return parsed;
  }

  organizeParts() {
    const perPart = 30;
    this.parts = Array.from({ length: 10 }, (_, i) => {
      const questions = this.questions.slice(i * perPart, (i + 1) * perPart)
        .map((question, j) => ({
          ...question,
          id: `q${i + 1}_${j + 1}`,
          partNumber: i + 1,
          questionNumber: j + 1
        }));
      return { partNumber: i + 1, questions };
    });
    return this.parts;
  }

  validateStructure() {
    const errors = [];
    if (this.parts.length !== 10) errors.push(`Ожидалось 10 частей, найдено ${this.parts.length}`);
    this.parts.forEach((part, i) => {
      if (part.questions.length !== 30) {
        errors.push(`Часть ${i + 1}: ${part.questions.length} вопросов вместо 30`);
      }
      part.questions.forEach((q, j) => {
        if (!q.text || !q.correctAnswer || q.variants.length < 2) {
          errors.push(`Некорректный вопрос в части ${i + 1}, №${j + 1}`);
        }
      });
    });
    return { valid: errors.length === 0, errors };
  }

  async initialize(filePath) {
    const content = await this.loadFile(filePath);
    this.parseQuestions(content);
    this.organizeParts();
    return {
      parts: this.parts,
      totalQuestions: this.questions.length,
      validation: this.validateStructure()
    };
  }

  getPart(number) {
    if (!Number.isInteger(number) || number < 1 || number > 10) {
      throw new RangeError('Номер части должен быть от 1 до 10');
    }
    return this.parts[number - 1];
  }

  getAllParts() { return this.parts; }
}

function normalize(value) {
  return String(value).normalize('NFKC').replace(/\s+/g, ' ').trim().toLocaleLowerCase();
}

/**
 * QuestionDisplay - Renders questions and handles display logic
 */

export class QuestionDisplay {
  constructor(container, stateManager) {
    this.container = container;
    this.stateManager = stateManager;
    this.observer = null;
    this.questionCards = [];
  }

  /**
   * Render all questions for a part
   * @param {Array} questions - Array of questions
   */
  renderQuestions(questions) {
    // Clear container
    this.container.innerHTML = '';
    this.questionCards = [];
    
    // Create document fragment for performance
    const fragment = document.createDocumentFragment();
    
    questions.forEach((question, index) => {
      const card = this.createQuestionCard(question, index);
      this.questionCards.push(card);
      fragment.appendChild(card);
    });
    
    this.container.appendChild(fragment);
    
    // Set up intersection observer for scroll tracking
    this.setupScrollTracking();
    
    // Scroll to top
    this.container.scrollTop = 0;
  }

  /**
   * Create a question card element
   * @param {Object} question - Question data
   * @param {number} index - Question index
   * @returns {HTMLElement} Question card element
   */
  createQuestionCard(question, index) {
    const card = document.createElement('div');
    card.className = 'question-card';
    card.id = question.id;
    card.dataset.questionNumber = index + 1;
    
    // Header with question number and hint button
    const header = document.createElement('div');
    header.className = 'question-header';
    
    const questionNumber = document.createElement('span');
    questionNumber.className = 'question-number';
    questionNumber.textContent = `Вопрос ${index + 1} из 30`;
    
    const hintButton = document.createElement('button');
    hintButton.className = 'hint-btn';
    hintButton.dataset.questionId = question.id;
    hintButton.setAttribute('aria-label', 'Показать подсказку');
    hintButton.innerHTML = `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/>
      </svg>
    `;
    
    header.appendChild(questionNumber);
    header.appendChild(hintButton);
    
    // Question text
    const questionText = document.createElement('div');
    questionText.className = 'question-text';
    questionText.textContent = question.text;
    
    // Answer options
    const answerOptions = this.createAnswerOptions(question);
    
    // Explanation (hidden by default)
    const explanation = document.createElement('div');
    explanation.className = 'explanation';
    explanation.innerHTML = `<p><strong>Правильный ответ:</strong> ${question.correctAnswer}</p>`;
    
    // Assemble card
    card.appendChild(header);
    card.appendChild(questionText);
    card.appendChild(answerOptions);
    card.appendChild(explanation);
    
    return card;
  }

  /**
   * Create answer options for a question
   * @param {Object} question - Question data
   * @returns {HTMLElement} Answer options container
   */
  createAnswerOptions(question) {
    const container = document.createElement('div');
    container.className = 'answer-options';
    
    question.variants.forEach((variant, index) => {
      const label = document.createElement('label');
      label.className = 'option';
      
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = question.id;
      radio.value = index;
      radio.dataset.questionId = question.id;
      radio.dataset.variantIndex = index;
      
      // Check if this answer is already selected
      const savedAnswer = this.stateManager.getAnswer(question.id);
      if (savedAnswer === index) {
        radio.checked = true;
        label.classList.add('selected');
      }
      
      const span = document.createElement('span');
      span.textContent = variant;
      
      label.appendChild(radio);
      label.appendChild(span);
      container.appendChild(label);
    });
    
    return container;
  }

  /**
   * Setup scroll tracking with Intersection Observer
   */
  setupScrollTracking() {
    if (this.observer) {
      this.observer.disconnect();
    }
    
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const questionNumber = entry.target.dataset.questionNumber;
            this.updateQuestionCounter(questionNumber);
          }
        });
      },
      {
        root: this.container,
        threshold: 0.5
      }
    );
    
    // Observe all question cards
    this.questionCards.forEach(card => {
      this.observer.observe(card);
    });
  }

  /**
   * Update question counter display
   * @param {number} questionNumber - Current question number
   */
  updateQuestionCounter(questionNumber) {
    const counter = document.getElementById('questionCounter');
    if (counter) {
      counter.textContent = `Вопрос ${questionNumber} из 30`;
    }
  }

  /**
   * Clear all questions
   */
  clear() {
    if (this.observer) {
      this.observer.disconnect();
    }
    this.container.innerHTML = '';
    this.questionCards = [];
  }

  /**
   * Get question card by ID
   * @param {string} questionId - Question ID
   * @returns {HTMLElement|null} Question card element
   */
  getQuestionCard(questionId) {
    return this.container.querySelector(`#${questionId}`);
  }
}

/**
 * AnswerValidator - Handles answer selection, validation, and hint activation
 */

export class AnswerValidator {
  constructor(stateManager) {
    this.stateManager = stateManager;
  }

  /**
   * Track answer selection
   * @param {string} questionId - Question ID
   * @param {number} selectedIndex - Selected answer index
   */
  trackSelection(questionId, selectedIndex) {
    this.stateManager.setAnswer(questionId, selectedIndex);
    
    // Update visual styling
    this.updateSelectionVisuals(questionId, selectedIndex);
  }

  /**
   * Update visual styling for selected answer
   * @param {string} questionId - Question ID
   * @param {number} selectedIndex - Selected answer index
   */
  updateSelectionVisuals(questionId, selectedIndex) {
    const card = document.getElementById(questionId);
    if (!card) return;
    
    const options = card.querySelectorAll('.option');
    options.forEach((option, index) => {
      if (index === selectedIndex) {
        option.classList.add('selected');
      } else {
        option.classList.remove('selected');
      }
    });
  }

  /**
   * Reveal correct answer when hint is clicked
   * @param {string} questionId - Question ID
   */
  revealCorrectAnswer(questionId) {
    const question = this.stateManager.getQuestionById(questionId);
    if (!question) {
      console.error('Question not found:', questionId);
      return;
    }
    
    const card = document.getElementById(questionId);
    if (!card) return;
    
    // Find correct answer index
    const correctIndex = question.variants.indexOf(question.correctAnswer);
    
    if (correctIndex === -1) {
      console.error('Correct answer not found in variants');
      return;
    }
    
    // Highlight correct answer
    this.highlightCorrect(questionId, correctIndex);
    
    // Check if user selected answer
    const selectedIndex = this.stateManager.getAnswer(questionId);
    if (selectedIndex !== undefined && selectedIndex !== correctIndex) {
      // Highlight incorrect answer
      this.highlightIncorrect(questionId, selectedIndex);
    }
    
    // Mark hint as used
    this.stateManager.setHintUsed(questionId);
    
    // Update hint button state
    this.toggleHintButton(questionId, true);
    
    // Show explanation
    this.showExplanation(questionId);
  }

  /**
   * Highlight correct answer in green
   * @param {string} questionId - Question ID
   * @param {number} correctIndex - Correct answer index
   */
  highlightCorrect(questionId, correctIndex) {
    const card = document.getElementById(questionId);
    if (!card) return;
    
    const options = card.querySelectorAll('.option');
    if (options[correctIndex]) {
      options[correctIndex].classList.add('correct', 'answer-revealed');
      options[correctIndex].classList.remove('incorrect');
    }
  }

  /**
   * Highlight incorrect answer in red
   * @param {string} questionId - Question ID
   * @param {number} incorrectIndex - Incorrect answer index
   */
  highlightIncorrect(questionId, incorrectIndex) {
    const card = document.getElementById(questionId);
    if (!card) return;
    
    const options = card.querySelectorAll('.option');
    if (options[incorrectIndex]) {
      options[incorrectIndex].classList.add('incorrect', 'answer-revealed');
      options[incorrectIndex].classList.remove('correct');
    }
  }

  /**
   * Toggle hint button visual state
   * @param {string} questionId - Question ID
   * @param {boolean} isActivated - Whether hint is activated
   */
  toggleHintButton(questionId, isActivated) {
    const card = document.getElementById(questionId);
    if (!card) return;
    
    const hintBtn = card.querySelector('.hint-btn');
    if (hintBtn) {
      if (isActivated) {
        hintBtn.classList.add('active');
        hintBtn.setAttribute('aria-pressed', 'true');
      } else {
        hintBtn.classList.remove('active');
        hintBtn.setAttribute('aria-pressed', 'false');
      }
    }
  }

  /**
   * Show explanation text
   * @param {string} questionId - Question ID
   */
  showExplanation(questionId) {
    const card = document.getElementById(questionId);
    if (!card) return;
    
    const explanation = card.querySelector('.explanation');
    if (explanation) {
      explanation.classList.add('visible');
      explanation.style.display = 'block';
    }
  }

  /**
   * Hide explanation text
   * @param {string} questionId - Question ID
   */
  hideExplanation(questionId) {
    const card = document.getElementById(questionId);
    if (!card) return;
    
    const explanation = card.querySelector('.explanation');
    if (explanation) {
      explanation.classList.remove('visible');
      explanation.style.display = 'none';
    }
  }

  /**
   * Reset all highlighting and hints for current part
   */
  resetCurrentPart() {
    const currentPart = this.stateManager.getState().currentPart;
    
    // Find all question cards for current part
    const cards = document.querySelectorAll('.question-card');
    cards.forEach(card => {
      const questionId = card.id;
      
      if (!questionId.startsWith(`q${currentPart}_`)) return;
      
      // Remove all highlighting
      const options = card.querySelectorAll('.option');
      options.forEach(option => {
        option.classList.remove('selected', 'correct', 'incorrect', 'answer-revealed');
      });
      
      // Uncheck all radio buttons
      const radios = card.querySelectorAll('input[type="radio"]');
      radios.forEach(radio => {
        radio.checked = false;
      });
      
      // Reset hint button
      this.toggleHintButton(questionId, false);
      
      // Hide explanation
      this.hideExplanation(questionId);
    });
    
    // Reset state
    this.stateManager.resetPartState();
    
    // Scroll to top
    const container = document.getElementById('questionContainer');
    if (container) {
      container.scrollTop = 0;
    }
  }

  /**
   * Setup event delegation for answer selection and hints
   * @param {HTMLElement} container - Question container element
   */
  setupEventDelegation(container) {
    // Handle radio button clicks
    container.addEventListener('change', (e) => {
      if (e.target.type === 'radio') {
        const questionId = e.target.dataset.questionId;
        const variantIndex = parseInt(e.target.dataset.variantIndex);
        
        this.trackSelection(questionId, variantIndex);
      }
    });
    
    // Handle hint button clicks
    container.addEventListener('click', (e) => {
      const hintBtn = e.target.closest('.hint-btn');
      if (hintBtn) {
        const questionId = hintBtn.dataset.questionId;
        this.revealCorrectAnswer(questionId);
      }
    });
  }
}

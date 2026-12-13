/**
 * StateManager - Centralized state management for quiz application
 */

export class StateManager {
  constructor() {
    this.state = {
      questions: null,
      currentPart: 1,
      currentTheme: 'light',
      answers: {},
      hintsUsed: {},
      isLoading: false,
      error: null
    };
    
    this.listeners = [];
  }

  /**
   * Get current state
   * @returns {Object} Current state
   */
  getState() {
    return { ...this.state };
  }

  /**
   * Update state and trigger listeners
   * @param {Object} updates - State updates
   */
  setState(updates) {
    this.state = {
      ...this.state,
      ...updates
    };
    
    this.notifyListeners();
  }

  /**
   * Subscribe to state changes
   * @param {Function} listener - Callback function
   * @returns {Function} Unsubscribe function
   */
  subscribe(listener) {
    this.listeners.push(listener);
    
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  /**
   * Notify all listeners of state change
   */
  notifyListeners() {
    this.listeners.forEach(listener => listener(this.state));
  }

  /**
   * Reset state for current part
   */
  resetPartState() {
    const currentPart = this.state.currentPart;
    const newAnswers = { ...this.state.answers };
    const newHints = { ...this.state.hintsUsed };
    
    // Remove answers and hints for current part
    Object.keys(newAnswers).forEach(key => {
      if (key.startsWith(`q${currentPart}_`)) {
        delete newAnswers[key];
      }
    });
    
    Object.keys(newHints).forEach(key => {
      if (key.startsWith(`q${currentPart}_`)) {
        delete newHints[key];
      }
    });
    
    this.setState({
      answers: newAnswers,
      hintsUsed: newHints
    });
  }

  /**
   * Get question by ID
   * @param {string} questionId - Question ID
   * @returns {Object} Question data
   */
  getQuestionById(questionId) {
    if (!this.state.questions) return null;
    
    for (const part of this.state.questions.parts) {
      const question = part.questions.find(q => q.id === questionId);
      if (question) return question;
    }
    
    return null;
  }

  /**
   * Get current part questions
   * @returns {Array} Questions for current part
   */
  getCurrentPartQuestions() {
    if (!this.state.questions) return [];
    
    const part = this.state.questions.parts.find(
      p => p.partNumber === this.state.currentPart
    );
    
    return part ? part.questions : [];
  }

  /**
   * Set answer for question
   * @param {string} questionId - Question ID
   * @param {number} answerIndex - Selected answer index
   */
  setAnswer(questionId, answerIndex) {
    this.setState({
      answers: {
        ...this.state.answers,
        [questionId]: answerIndex
      }
    });
  }

  /**
   * Get answer for question
   * @param {string} questionId - Question ID
   * @returns {number|undefined} Answer index
   */
  getAnswer(questionId) {
    return this.state.answers[questionId];
  }

  /**
   * Mark hint as used
   * @param {string} questionId - Question ID
   */
  setHintUsed(questionId) {
    this.setState({
      hintsUsed: {
        ...this.state.hintsUsed,
        [questionId]: true
      }
    });
  }

  /**
   * Check if hint was used
   * @param {string} questionId - Question ID
   * @returns {boolean} Whether hint was used
   */
  isHintUsed(questionId) {
    return this.state.hintsUsed[questionId] || false;
  }

  /**
   * Set current part
   * @param {number} partNumber - Part number (1-10)
   */
  setCurrentPart(partNumber) {
    if (partNumber < 1 || partNumber > 10) {
      console.error('Invalid part number:', partNumber);
      return;
    }
    
    this.setState({ currentPart: partNumber });
  }

  /**
   * Set theme
   * @param {string} theme - Theme name ('light' or 'dark')
   */
  setTheme(theme) {
    this.setState({ currentTheme: theme });
  }

  /**
   * Set loading state
   * @param {boolean} isLoading - Loading state
   */
  setLoading(isLoading) {
    this.setState({ isLoading });
  }

  /**
   * Set error
   * @param {string|null} error - Error message
   */
  setError(error) {
    this.setState({ error });
  }

  /**
   * Clear error
   */
  clearError() {
    this.setState({ error: null });
  }

  /**
   * Initialize questions data
   * @param {Object} questionsData - Parsed questions data
   */
  setQuestions(questionsData) {
    this.setState({ questions: questionsData });
  }
}

// Create singleton instance
export const appState = new StateManager();

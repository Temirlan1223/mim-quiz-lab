/**
 * PartSelector - Handles part selection and navigation
 */

export class PartSelector {
  constructor(container, stateManager, onPartSelect) {
    this.container = container;
    this.stateManager = stateManager;
    this.onPartSelect = onPartSelect;
    this.buttons = [];
  }

  /**
   * Render part selection buttons
   */
  renderParts() {
    this.container.innerHTML = '';
    this.buttons = [];
    
    for (let i = 1; i <= 10; i++) {
      const button = document.createElement('button');
      button.className = 'part-btn';
      button.dataset.part = i;
      button.textContent = `Часть ${i}`;
      button.setAttribute('aria-label', `Выбрать часть ${i}`);
      
      // Add click handler
      button.addEventListener('click', () => this.selectPart(i));
      
      // Highlight if current part
      if (i === this.stateManager.getState().currentPart) {
        button.classList.add('active');
      }
      
      this.buttons.push(button);
      this.container.appendChild(button);
    }
  }

  /**
   * Select a part
   * @param {number} partNumber - Part number (1-10)
   */
  selectPart(partNumber) {
    if (partNumber < 1 || partNumber > 10) {
      console.error('Invalid part number:', partNumber);
      return;
    }
    
    // Update state
    this.stateManager.setCurrentPart(partNumber);
    
    // Update visual feedback
    this.highlightSelected(partNumber);
    
    // Call callback
    if (this.onPartSelect) {
      this.onPartSelect(partNumber);
    }
  }

  /**
   * Highlight selected part button
   * @param {number} partNumber - Part number (1-10)
   */
  highlightSelected(partNumber) {
    this.buttons.forEach((button, index) => {
      if (index + 1 === partNumber) {
        button.classList.add('active');
        button.setAttribute('aria-current', 'true');
      } else {
        button.classList.remove('active');
        button.removeAttribute('aria-current');
      }
    });
  }

  /**
   * Enable part switching
   */
  enableSwitching() {
    this.buttons.forEach(button => {
      button.disabled = false;
    });
  }

  /**
   * Disable part switching
   */
  disableSwitching() {
    this.buttons.forEach(button => {
      button.disabled = true;
    });
  }

  /**
   * Get current part number
   * @returns {number} Current part number
   */
  getCurrentPart() {
    return this.stateManager.getState().currentPart;
  }
}

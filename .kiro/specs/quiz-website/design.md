# Design Document: Quiz Website

## Overview

This design document describes the architecture and implementation approach for a web-based quiz application that presents 300+ questions organized into 10 sections of 30 questions each. The application is built as a static website using HTML, CSS, and JavaScript for deployment on GitHub Pages, featuring responsive design, theme switching, and interactive quiz functionality.

## Technology Stack

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Deployment**: GitHub Pages (static hosting)
- **Storage**: Browser Local Storage (for theme preferences)
- **Assets**: SVG icons for theme switcher and hint buttons

## Architecture

### System Architecture

The application follows a client-side Model-View-Controller (MVC) pattern:

```
┌─────────────────────────────────────────────────────────┐
│                     Quiz Application                     │
├─────────────────────────────────────────────────────────┤
│                                                          │
│  ┌────────────┐    ┌────────────┐    ┌──────────────┐ │
│  │   Model    │◄───│Controller  │───►│     View     │ │
│  │            │    │            │    │              │ │
│  │ - QuizData │    │ - QuizApp  │    │ - Renderer   │ │
│  │ - State    │    │ - Handlers │    │ - DOM Manip  │ │
│  └────────────┘    └────────────┘    └──────────────┘ │
│                                                          │
└─────────────────────────────────────────────────────────┘
         │                   │                   │
         ▼                   ▼                   ▼
   ┌──────────┐      ┌──────────┐       ┌──────────┐
   │Question  │      │Local     │       │   DOM    │
   │File      │      │Storage   │       │          │
   │(.txt)    │      │          │       │          │
   └──────────┘      └──────────┘       └──────────┘
```

### Component Architecture

```
QuizApplication
├── QuestionParser
│   ├── FileLoader
│   ├── MarkerExtractor
│   └── Organizer
├── PartSelector
│   ├── PartRenderer
│   └── SelectionHandler
├── QuestionDisplay
│   ├── QuestionRenderer
│   ├── AnswerRenderer
│   └── ScrollManager
├── AnswerValidator
│   ├── SelectionTracker
│   ├── HintActivator
│   └── HighlightManager
├── ThemeSwitcher
│   ├── ThemeApplicator
│   └── StorageManager
└── StateManager
    ├── AnswerState
    ├── HintState
    └── NavigationState
```

## Core Components

### 1. QuestionParser

**Purpose**: Load and parse the question file into structured data

**Data Structure**:
```javascript
{
  parts: [
    {
      partNumber: 1,
      questions: [
        {
          id: "q1_1",
          text: "Модель:",
          correctAnswer: "модельдеу мақсатына сәйкес маңызды белгілер",
          variants: [
            "модельдеу мақсатына сәйкес маңызды белгілер",
            "модельдеу мақсатына қарамастан объектінің барлық бар белгілері",
            // ... more variants
          ]
        }
        // ... 29 more questions
      ]
    }
    // ... 9 more parts
  ]
}
```

**Key Methods**:
- `loadFile()`: Fetch the question file from the same domain
- `parseQuestions()`: Extract questions, correct answers, and variants using regex patterns
- `organizeParts()`: Group questions into 10 parts of 30 questions each
- `validateStructure()`: Ensure data integrity (each part has 30 questions)

**Parsing Logic**:
```javascript
// Regex patterns for parsing
const QUESTION_PATTERN = /<question[12]>\s*([^<]+)/g;
const CORRECT_ANSWER_PATTERN = /<variantright>\s*([^<\n]+)/g;
const VARIANT_PATTERN = /<variant>\s*([^<\n]+)/g;

// Algorithm:
// 1. Split file content by question markers
// 2. For each question block:
//    - Extract question text
//    - Extract correct answer (variantright)
//    - Extract all variants
//    - Store as question object
// 3. Organize into parts (questions 1-30 → Part 1, 31-60 → Part 2, etc.)
```

### 2. PartSelector

**Purpose**: Handle part selection and navigation

**UI Elements**:
```html
<div class="part-selector">
  <button class="part-btn" data-part="1">Часть 1</button>
  <button class="part-btn" data-part="2">Часть 2</button>
  <!-- ... 8 more buttons -->
</div>
```

**Key Methods**:
- `renderParts()`: Create part selection buttons
- `selectPart(partNumber)`: Load and display questions for selected part
- `highlightSelected(partNumber)`: Apply visual feedback to selected part
- `enableSwitching()`: Allow switching between parts at any time

**State Management**:
```javascript
{
  currentPart: 1,
  availableParts: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
}
```

### 3. QuestionDisplay

**Purpose**: Render all 30 questions simultaneously with scrollable interface

**HTML Structure**:
```html
<div class="question-container">
  <div class="question-card" id="q1_1">
    <div class="question-header">
      <span class="question-number">Вопрос 1 из 30</span>
      <button class="hint-btn" aria-label="Показать подсказку">💡</button>
    </div>
    <div class="question-text">
      Модель:
    </div>
    <div class="answer-options">
      <label class="option">
        <input type="radio" name="q1_1" value="0">
        <span>модельдеу мақсатына сәйкес маңызды белгілер</span>
      </label>
      <!-- ... more options -->
    </div>
    <div class="explanation" style="display: none;">
      <!-- Explanation if available -->
    </div>
  </div>
  <!-- ... 29 more question cards -->
</div>
```

**Key Methods**:
- `renderQuestions(partData)`: Render all 30 questions for selected part
- `createQuestionCard(question)`: Create HTML for a single question
- `createAnswerOptions(variants)`: Create radio button options
- `enableScrolling()`: Configure scrollable container
- `updateQuestionCounter()`: Update "Вопрос X из 30" based on scroll position

**Scroll Tracking**:
```javascript
// Use Intersection Observer API to track visible question
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      updateQuestionCounter(entry.target.dataset.questionNumber);
    }
  });
}, { threshold: 0.5 });
```

### 4. AnswerValidator

**Purpose**: Handle answer selection, validation, and hint activation

**Key Methods**:
- `trackSelection(questionId, selectedIndex)`: Store user's answer selection
- `revealCorrectAnswer(questionId)`: Show correct answer when hint is clicked
- `highlightCorrect(questionId)`: Apply green styling to correct answer
- `highlightIncorrect(questionId, selectedIndex)`: Apply red styling to incorrect selection
- `toggleHintButton(questionId, isActivated)`: Update hint button visual state

**State Structure**:
```javascript
{
  answers: {
    "q1_1": 2,  // Selected answer index
    "q1_2": 0,
    // ...
  },
  hintsUsed: {
    "q1_1": true,
    "q1_2": false,
    // ...
  }
}
```

**Validation Logic**:
```javascript
// When hint button is clicked:
// 1. Get correct answer index for question
// 2. Highlight correct answer in green
// 3. If user selected answer:
//    - If incorrect, highlight in red
//    - If correct, only green highlight needed
// 4. Mark hint as used
// 5. Show explanation if available
```

### 5. ThemeSwitcher

**Purpose**: Toggle between light and dark themes with persistence

**Theme Definition**:
```javascript
const themes = {
  light: {
    '--bg-primary': '#ffffff',
    '--bg-secondary': '#f5f5f5',
    '--text-primary': '#333333',
    '--text-secondary': '#666666',
    '--accent-color': '#007bff',
    '--border-color': '#dddddd',
    '--correct-color': '#28a745',
    '--incorrect-color': '#dc3545',
    '--hint-active': '#ffc107'
  },
  dark: {
    '--bg-primary': '#1a1a1a',
    '--bg-secondary': '#2d2d2d',
    '--text-primary': '#e0e0e0',
    '--text-secondary': '#b0b0b0',
    '--accent-color': '#4da3ff',
    '--border-color': '#444444',
    '--correct-color': '#4caf50',
    '--incorrect-color': '#f44336',
    '--hint-active': '#ffa726'
  }
};
```

**Key Methods**:
- `toggleTheme()`: Switch between light and dark themes
- `applyTheme(themeName)`: Apply CSS custom properties for theme
- `saveThemePreference(themeName)`: Store theme in localStorage
- `loadThemePreference()`: Retrieve and apply saved theme on initialization

**Theme Application**:
```javascript
function applyTheme(themeName) {
  const theme = themes[themeName];
  const root = document.documentElement;
  
  Object.entries(theme).forEach(([property, value]) => {
    root.style.setProperty(property, value);
  });
  
  document.body.classList.toggle('dark-theme', themeName === 'dark');
}
```

### 6. StateManager

**Purpose**: Centralized state management for quiz application

**Global State**:
```javascript
const appState = {
  questions: null,          // Parsed question data
  currentPart: 1,           // Currently selected part (1-10)
  currentTheme: 'light',    // Current theme
  answers: {},              // User answer selections
  hintsUsed: {},            // Hint activation status
  isLoading: false,         // Loading state
  error: null               // Error message if any
};
```

**Key Methods**:
- `setState(updates)`: Update state and trigger UI re-render
- `resetPartState()`: Clear answers and hints for current part
- `getQuestionById(id)`: Retrieve question data by ID
- `getCurrentPartQuestions()`: Get all questions for current part

## Data Flow

### Application Initialization

```
1. App Start
   ↓
2. Load Theme Preference from localStorage
   ↓
3. Apply Theme
   ↓
4. Fetch Question File
   ↓
5. Parse Questions
   ↓
6. Organize into Parts
   ↓
7. Render Part Selector
   ↓
8. Load Part 1 (default)
   ↓
9. Render Questions
   ↓
10. Ready for User Interaction
```

### User Interaction Flows

**Part Selection Flow**:
```
User Clicks Part Button
   ↓
Update currentPart in State
   ↓
Clear Question Container
   ↓
Render 30 Questions for Selected Part
   ↓
Reset Scroll Position
   ↓
Update Part Button Styling
```

**Answer Selection Flow**:
```
User Clicks Radio Button
   ↓
Store Selection in State (answers object)
   ↓
Apply Selected Styling to Option
   ↓
Remove Previous Selection for Same Question
```

**Hint Activation Flow**:
```
User Clicks Hint Button
   ↓
Get Correct Answer Index
   ↓
Highlight Correct Answer (Green)
   ↓
Check if User Selected Answer
   ↓
If Incorrect: Highlight Selected Answer (Red)
   ↓
Mark Hint as Used in State
   ↓
Update Hint Button Appearance
   ↓
Show Explanation (if available)
```

**Theme Toggle Flow**:
```
User Clicks Theme Toggle
   ↓
Determine New Theme (light → dark or dark → light)
   ↓
Apply Theme CSS Variables
   ↓
Update Body Class
   ↓
Save Theme to localStorage
   ↓
Animate Transition (300ms)
```

**Reset Flow**:
```
User Clicks "Начать заново"
   ↓
Clear answers for Current Part from State
   ↓
Clear hintsUsed for Current Part from State
   ↓
Reset All Radio Buttons
   ↓
Remove All Highlighting
   ↓
Reset Hint Buttons to Initial State
   ↓
Hide All Explanations
   ↓
Scroll to Top of Questions
```

## Responsive Design

### Breakpoints

```css
/* Mobile First Approach */

/* Base styles (mobile: 320px - 767px) */
.question-container {
  padding: 10px;
}

.part-btn {
  width: 100%;
  margin-bottom: 8px;
}

.answer-options label {
  min-height: 44px; /* Touch-friendly */
  padding: 12px;
}

/* Tablet: 768px and up */
@media (min-width: 768px) {
  .part-selector {
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    gap: 10px;
  }
  
  .question-container {
    padding: 20px;
  }
}

/* Desktop: 1024px and up */
@media (min-width: 1024px) {
  .question-container {
    max-width: 1000px;
    margin: 0 auto;
  }
  
  .question-card {
    padding: 30px;
  }
}
```

### Mobile Considerations

1. **Touch Targets**: All interactive elements minimum 44x44 pixels
2. **Stack Layout**: Vertical stacking on mobile for readability
3. **Font Sizing**: Minimum 16px to prevent zoom on iOS
4. **Viewport Meta**: `<meta name="viewport" content="width=device-width, initial-scale=1.0">`

## Animation and Transitions

### Theme Transition

```css
:root {
  transition: background-color 0.3s ease,
              color 0.3s ease;
}

* {
  transition: background-color 0.3s ease,
              color 0.3s ease,
              border-color 0.3s ease;
}
```

### Hint Reveal Animation

```css
@keyframes revealAnswer {
  from {
    opacity: 0;
    transform: translateY(-10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.answer-revealed {
  animation: revealAnswer 0.4s ease-out;
}
```

### Hover Effects

```css
.option:hover {
  background-color: var(--bg-secondary);
  transform: translateX(5px);
  transition: all 0.15s ease;
}

.hint-btn:hover {
  transform: scale(1.1);
  transition: transform 0.1s ease;
}

.part-btn:hover {
  background-color: var(--accent-color);
  color: white;
  transition: all 0.15s ease;
}
```

## Error Handling

### File Loading Errors

```javascript
async function loadQuestionFile() {
  try {
    const response = await fetch('./МИМ question1-300++.txt');
    
    if (!response.ok) {
      throw new Error('Файл с вопросами не найден');
    }
    
    const content = await response.text();
    return content;
    
  } catch (error) {
    displayError('Файл с вопросами не найден');
    console.error('File loading error:', error);
    return null;
  }
}

function displayError(message) {
  const errorDiv = document.createElement('div');
  errorDiv.className = 'error-message';
  errorDiv.textContent = message;
  errorDiv.style.cssText = `
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    background-color: var(--incorrect-color);
    color: white;
    padding: 20px;
    border-radius: 8px;
    font-size: 18px;
  `;
  document.body.appendChild(errorDiv);
}
```

### Parsing Validation

```javascript
function validateParsedData(data) {
  const errors = [];
  
  // Check total parts
  if (data.parts.length !== 10) {
    errors.push(`Expected 10 parts, got ${data.parts.length}`);
  }
  
  // Check each part has 30 questions
  data.parts.forEach((part, index) => {
    if (part.questions.length !== 30) {
      errors.push(`Part ${index + 1} has ${part.questions.length} questions, expected 30`);
    }
    
    // Check each question has required fields
    part.questions.forEach((question, qIndex) => {
      if (!question.text) {
        errors.push(`Part ${index + 1}, Question ${qIndex + 1}: Missing text`);
      }
      if (!question.correctAnswer) {
        errors.push(`Part ${index + 1}, Question ${qIndex + 1}: Missing correct answer`);
      }
      if (!question.variants || question.variants.length === 0) {
        errors.push(`Part ${index + 1}, Question ${qIndex + 1}: Missing variants`);
      }
    });
  });
  
  if (errors.length > 0) {
    console.error('Validation errors:', errors);
    return false;
  }
  
  return true;
}
```

## Performance Optimization

### 1. Lazy Rendering

Only render visible questions initially, load more as user scrolls:

```javascript
// Option 1: Render all 30 (simpler, acceptable for 30 items)
function renderAllQuestions(questions) {
  const fragment = document.createDocumentFragment();
  questions.forEach(question => {
    fragment.appendChild(createQuestionCard(question));
  });
  container.appendChild(fragment);
}

// Option 2: Virtual scrolling (if performance issues arise)
// Render only visible + buffer questions
```

### 2. Event Delegation

Use event delegation instead of individual listeners:

```javascript
// Instead of adding listener to each radio button
document.querySelector('.question-container').addEventListener('click', (e) => {
  if (e.target.type === 'radio') {
    handleAnswerSelection(e.target);
  }
  
  if (e.target.classList.contains('hint-btn')) {
    handleHintClick(e.target);
  }
});
```

### 3. CSS Optimization

```css
/* Use transform instead of position changes for animations */
.option {
  will-change: transform;
  transform: translateZ(0); /* GPU acceleration */
}

/* Avoid expensive properties in animations */
/* Good: transform, opacity */
/* Bad: width, height, top, left */
```

### 4. Asset Optimization

- Use SVG for icons (scalable, small file size)
- Inline small assets to reduce HTTP requests
- Minify CSS and JavaScript for production

```html
<!-- Inline SVG for hint icon -->
<button class="hint-btn">
  <svg width="24" height="24" viewBox="0 0 24 24">
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17h-2v-2h2v2zm2.07-7.75l-.9.92C13.45 12.9 13 13.5 13 15h-2v-.5c0-1.1.45-2.1 1.17-2.83l1.24-1.26c.37-.36.59-.86.59-1.41 0-1.1-.9-2-2-2s-2 .9-2 2H8c0-2.21 1.79-4 4-4s4 1.79 4 4c0 .88-.36 1.68-.93 2.25z"/>
  </svg>
</button>
```

## File Structure

```
quiz-website/
├── index.html              # Main HTML file
├── styles/
│   ├── main.css           # Main stylesheet
│   ├── theme.css          # Theme definitions
│   └── responsive.css     # Responsive breakpoints
├── scripts/
│   ├── app.js             # Main application entry
│   ├── parser.js          # Question parsing logic
│   ├── quiz.js            # Quiz functionality
│   ├── theme.js           # Theme switching logic
│   └── utils.js           # Utility functions
├── assets/
│   └── icons/
│       ├── hint.svg       # Hint button icon
│       └── theme.svg      # Theme toggle icon
└── МИМ question1-300++.txt # Question data file
```

## GitHub Pages Deployment

### Configuration

1. **Repository Structure**: Place all files in root or `docs/` folder
2. **Relative Paths**: Use relative paths for all resources
3. **Base URL**: Configure if using custom domain

```html
<!-- index.html -->
<head>
  <base href="/quiz-website/">
  <link rel="stylesheet" href="./styles/main.css">
  <script src="./scripts/app.js" type="module"></script>
</head>
```

### Path Resolution

```javascript
// Use relative paths that work both locally and on GitHub Pages
const QUESTION_FILE_PATH = './МИМ question1-300++.txt';

// Or detect base URL dynamically
const baseUrl = document.querySelector('base')?.href || window.location.origin;
const questionFileUrl = new URL(QUESTION_FILE_PATH, baseUrl).href;
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system—essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property Reflection

After analyzing all acceptance criteria, the following redundancies were identified and resolved:

**Redundancies Eliminated**:
1. **Question rendering properties**: Properties about rendering question text (3.2) and answer variants (3.3) can be combined into a single comprehensive property that validates complete question rendering
2. **Hint button properties**: Properties about hint button presence (5.1), activation (5.2), and visual feedback (5.4) can be consolidated into a single property about hint button functionality
3. **Theme application properties**: Properties about theme persistence (7.4) and loading (7.5) are redundant with the round-trip theme property
4. **Answer highlighting**: Properties 6.1 and 6.2 can be combined into a single property about correct highlighting behavior

**Combined Properties**: The final property set eliminates 8 redundant properties by combining them into more comprehensive validations, reducing from 35 potential properties to 27 unique, non-redundant properties.

### Property 1: Question Marker Identification

*For any* text input containing `<question1>` or `<question2>` markers, the Question_Parser SHALL identify all question markers correctly.

**Validates: Requirements 1.2**

### Property 2: Correct Answer Extraction

*For any* question block containing a `<variantright>` marker, the Question_Parser SHALL extract the text following the marker as the correct answer.

**Validates: Requirements 1.3**

### Property 3: Variant Extraction Completeness

*For any* question block with N `<variant>` markers (where N ≥ 1), the Question_Parser SHALL extract exactly N variants.

**Validates: Requirements 1.4**

### Property 4: Part Organization Structure

*For any* set of parsed questions, the Question_Parser SHALL organize them into exactly 10 parts, each containing exactly 30 questions.

**Validates: Requirements 1.5**

### Property 5: Part Selection Loading

*For any* part number P where 1 ≤ P ≤ 10, when the Part_Selector loads part P, it SHALL display exactly 30 questions corresponding to questions [(P-1)×30 + 1] through [P×30] from the parsed data.

**Validates: Requirements 2.2**

### Property 6: Part Switching Consistency

*For any* sequence of part selections, the Quiz_System SHALL allow switching between parts without errors or data loss.

**Validates: Requirements 2.4**

### Property 7: Complete Question Rendering

*For any* selected part, the Question_Display SHALL render all 30 questions with their complete text and all answer variants simultaneously.

**Validates: Requirements 3.1, 3.2, 3.3**

### Property 8: Answer Option Presence

*For any* question with N variants, the Quiz_System SHALL provide exactly N selectable option elements (radio buttons).

**Validates: Requirements 4.1**

### Property 9: Answer Selection Indication

*For any* question and any answer variant, when selected by the user, the Quiz_System SHALL provide visual indication of the selection.

**Validates: Requirements 4.2**

### Property 10: Answer Change Idempotence

*For any* question, when the user makes multiple answer selections, only the most recent selection SHALL be active.

**Validates: Requirements 4.3**

### Property 11: Answer Selection Persistence

*For any* question and selected answer, the selection SHALL be retrievable from the state management system.

**Validates: Requirements 4.4**

### Property 12: Hint Button Functionality

*For any* question, the Quiz_System SHALL provide a functional hint button that reveals the correct answer when clicked and provides visual feedback of activation.

**Validates: Requirements 5.1, 5.2, 5.4**

### Property 13: Hint Button Idempotence

*For any* question, clicking the hint button multiple times SHALL not cause errors and SHALL consistently reveal the correct answer.

**Validates: Requirements 5.5**

### Property 14: Answer Highlighting Correctness

*For any* question, when the hint button is clicked, the correct answer SHALL be highlighted in green, and if an incorrect answer was selected, that answer SHALL be highlighted in red.

**Validates: Requirements 6.1, 6.2**

### Property 15: Theme Consistency

*For any* active theme (light or dark), all answer highlighting colors SHALL be consistent with that theme's color scheme.

**Validates: Requirements 6.3**

### Property 16: Theme Toggle Round-Trip

*For any* initial theme state, toggling the theme twice SHALL return the system to the initial theme state.

**Validates: Requirements 7.2**

### Property 17: Theme Application Completeness

*For any* theme change, all interface elements SHALL reflect the new theme's styling properties.

**Validates: Requirements 7.3**

### Property 18: Theme Persistence Round-Trip

*For any* selected theme, the theme SHALL be stored in localStorage and retrievable upon system initialization.

**Validates: Requirements 7.4, 7.5**

### Property 19: Touch Target Sizing

*For any* interactive element (button, radio button, clickable option), the element SHALL have minimum dimensions of 44×44 pixels.

**Validates: Requirements 8.3**

### Property 20: Theme Transition Timing

*For any* theme switch, the transition animation SHALL complete within 300 milliseconds.

**Validates: Requirements 9.1**

### Property 21: Hint Animation Presence

*For any* hint button activation, the correct answer reveal SHALL include a visual animation.

**Validates: Requirements 9.2**

### Property 22: Interactive Element Hover Effects

*For any* interactive element on desktop viewports, hovering over the element SHALL trigger a visual hover effect.

**Validates: Requirements 9.3**

### Property 23: Interaction Feedback Timing

*For any* clickable element, visual feedback SHALL be provided within 100 milliseconds of user interaction.

**Validates: Requirements 9.4**

### Property 24: Same-Origin Resource Loading

*For any* resource loaded by the Quiz_System (CSS, JavaScript, question file), the resource URL SHALL have the same origin as the application.

**Validates: Requirements 10.3**

### Property 25: Relative Path Resolution

*For any* resource reference in the application, relative paths SHALL resolve correctly when deployed to GitHub Pages.

**Validates: Requirements 10.5**

### Property 26: Question Counter Accuracy

*For any* question position N where 1 ≤ N ≤ 30, the question counter SHALL display "Вопрос N из 30".

**Validates: Requirements 11.1**

### Property 27: Reset State Clearing

*For any* quiz state with selected answers and activated hints, clicking the reset button SHALL clear all answers and hint activations, returning the part to its initial state.

**Validates: Requirements 11.4**

## Testing Strategy

The testing approach combines **property-based testing** for universal properties and **example-based unit testing** for specific scenarios:

### Property-Based Tests (27 tests minimum)

Each correctness property SHALL be implemented as a property-based test with minimum 100 iterations to validate behavior across randomly generated inputs:

1. **Property 1-4**: Test parser with generated text containing various marker patterns
2. **Property 5-6**: Test part selection with random part numbers and switching sequences
3. **Property 7-11**: Test question rendering and answer selection with random question data
4. **Property 12-15**: Test hint functionality and highlighting with random selections
5. **Property 16-18**: Test theme switching with random sequences
6. **Property 19-23**: Test UI responsiveness with random viewport sizes and interactions
7. **Property 24-27**: Test resource loading and state management with random operations

**Example property test structure**:
```javascript
// Property 5: Part Selection Loading
// Feature: quiz-website, Property 5: For any part number P where 1 ≤ P ≤ 10, when the Part_Selector loads part P, it SHALL display exactly 30 questions corresponding to questions [(P-1)×30 + 1] through [P×30] from the parsed data

test('property: part selection loads correct questions', () => {
  // Generate random part numbers 1-10
  fc.assert(
    fc.property(
      fc.integer({ min: 1, max: 10 }),
      (partNumber) => {
        const selector = new PartSelector(mockQuestionData);
        const questions = selector.selectPart(partNumber);
        
        // Verify exactly 30 questions
        expect(questions).toHaveLength(30);
        
        // Verify correct question range
        const expectedStartId = (partNumber - 1) * 30 + 1;
        const expectedEndId = partNumber * 30;
        
        const actualStartId = parseInt(questions[0].id.split('_')[1]);
        const actualEndId = parseInt(questions[29].id.split('_')[1]);
        
        expect(actualStartId).toBe(expectedStartId);
        expect(actualEndId).toBe(expectedEndId);
      }
    ),
    { numRuns: 100 }
  );
});
```

### Unit Tests for Examples and Edge Cases

**Example tests** (for specific scenarios):
- File not found error message display (1.6)
- Part selector UI rendering (2.1)
- Reset button presence (11.3)

**Integration tests** (for external dependencies and performance):
- File loading performance (12.1)
- Rendering performance (12.2)
- Interaction responsiveness (12.3)
- GitHub Pages deployment verification (10.4)

**Edge case tests** (boundary conditions):
- Mobile viewport at 320px, 480px, 600px, 767px widths (8.1)
- Empty question text handling
- Missing variant markers
- Malformed question blocks

### Test Organization

```
tests/
├── unit/
│   ├── parser.test.js          # QuestionParser unit tests
│   ├── selector.test.js        # PartSelector unit tests
│   ├── display.test.js         # QuestionDisplay unit tests
│   ├── validator.test.js       # AnswerValidator unit tests
│   └── theme.test.js           # ThemeSwitcher unit tests
├── property/
│   ├── parser.property.test.js     # Properties 1-4
│   ├── selection.property.test.js  # Properties 5-6
│   ├── rendering.property.test.js  # Properties 7-11
│   ├── hints.property.test.js      # Properties 12-15
│   ├── theme.property.test.js      # Properties 16-18
│   ├── ui.property.test.js         # Properties 19-23
│   └── system.property.test.js     # Properties 24-27
├── integration/
│   ├── performance.test.js     # Performance requirements
│   ├── deployment.test.js      # GitHub Pages compatibility
│   └── e2e.test.js            # End-to-end user flows
└── fixtures/
    ├── sample-questions.txt    # Test question data
    └── mock-data.js           # Mock objects for testing
```

## Security Considerations

### Content Security Policy

```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               style-src 'self' 'unsafe-inline'; 
               script-src 'self';">
```

### XSS Prevention

- Sanitize all user input (though minimal in this application)
- Use `textContent` instead of `innerHTML` for user-provided data
- Escape special characters in question text

```javascript
function sanitizeText(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
```

### Local Storage Safety

- Store only theme preference (no sensitive data)
- Validate data before storing
- Handle corrupted data gracefully

```javascript
function saveTheme(theme) {
  try {
    localStorage.setItem('quiz-theme', theme);
  } catch (e) {
    console.warn('Could not save theme preference:', e);
  }
}

function loadTheme() {
  try {
    const saved = localStorage.getItem('quiz-theme');
    return ['light', 'dark'].includes(saved) ? saved : 'light';
  } catch (e) {
    console.warn('Could not load theme preference:', e);
    return 'light';
  }
}
```

## Accessibility

### ARIA Labels

```html
<button class="hint-btn" 
        aria-label="Показать правильный ответ"
        aria-pressed="false">
  💡
</button>

<div class="question-card" 
     role="article" 
     aria-labelledby="question-1-title">
  <h3 id="question-1-title">Вопрос 1</h3>
  <!-- ... -->
</div>
```

### Keyboard Navigation

- Tab through all interactive elements
- Space/Enter to activate buttons
- Arrow keys for radio button groups

```javascript
// Enhance keyboard navigation
document.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && e.target.classList.contains('hint-btn')) {
    e.target.click();
  }
});
```

### Color Contrast

Ensure WCAG AA compliance (4.5:1 contrast ratio for text):

```javascript
// Light theme: #333333 on #ffffff = 12.6:1 ✓
// Dark theme: #e0e0e0 on #1a1a1a = 11.6:1 ✓
// Green highlight: Ensure sufficient contrast with background
// Red highlight: Ensure sufficient contrast with background
```

## Future Enhancements

Potential improvements for future iterations:

1. **Progress Tracking**: Track completed parts and overall progress
2. **Score Calculation**: Calculate and display score based on correct answers
3. **Time Tracking**: Optional timer for timed practice
4. **Bookmarking**: Mark questions for later review
5. **Export Results**: Export answers and score as PDF or text
6. **Multiple Question Sets**: Support multiple question files or categories
7. **Study Mode**: Review incorrect answers from previous attempts
8. **Offline Support**: Progressive Web App with Service Worker for offline access
9. **Internationalization**: Support for multiple languages
10. **Analytics**: Track usage patterns and question difficulty

## Conclusion

This design provides a comprehensive architecture for a static web-based quiz application with emphasis on correctness, performance, and user experience. The component-based structure allows for maintainability and future enhancements, while the property-based testing approach ensures robust validation of system behavior across all scenarios.

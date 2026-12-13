# Implementation Plan: Quiz Website

## Overview

This implementation plan converts the quiz website design into actionable coding tasks. The application is built using HTML, CSS, and JavaScript for static deployment on GitHub Pages. The implementation follows a structured approach: establishing the foundation (file structure, HTML skeleton, core CSS), implementing the data layer (question parsing), building the UI components (part selector, question display), adding interactivity (answer selection, hint system), implementing theme switching, and finalizing with responsive design and performance optimizations.

## Tasks

- [x] 1. Set up project structure and HTML skeleton
  - Create directory structure: `styles/`, `scripts/`, `assets/icons/`
  - Create `index.html` with semantic HTML5 structure, viewport meta tag, and base element for GitHub Pages
  - Link CSS files and JavaScript modules
  - Add Content Security Policy meta tag
  - _Requirements: 10.1, 10.2_

- [ ] 2. Implement core CSS foundation and theme variables
  - Create `styles/theme.css` with CSS custom properties for light and dark themes
  - Define color schemes (background, text, accent, border, correct/incorrect, hint colors)
  - Create `styles/main.css` with base typography, layout containers, and smooth transitions
  - _Requirements: 7.3, 9.1_

- [ ] 3. Implement Question Parser module
  - [x] 3.1 Create `scripts/parser.js` with QuestionParser class
    - Implement `loadFile()` method using Fetch API with error handling
    - Implement `parseQuestions()` with regex patterns for `<question1>`, `<question2>`, `<variantright>`, and `<variant>` markers
    - Implement `organizeParts()` to group questions into 10 parts of 30 questions each
    - Implement `validateStructure()` to verify 10 parts with 30 questions per part
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_
  
  - [ ]* 3.2 Write property test for question marker identification
    - **Property 1: Question Marker Identification**
    - **Validates: Requirements 1.2**
  
  - [ ]* 3.3 Write property test for correct answer extraction
    - **Property 2: Correct Answer Extraction**
    - **Validates: Requirements 1.3**
  
  - [ ]* 3.4 Write property test for variant extraction completeness
    - **Property 3: Variant Extraction Completeness**
    - **Validates: Requirements 1.4**
  
  - [ ]* 3.5 Write property test for part organization structure
    - **Property 4: Part Organization Structure**
    - **Validates: Requirements 1.5**

- [~] 4. Checkpoint - Verify parser functionality
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 5. Implement Part Selector component
  - [~] 5.1 Create `scripts/partSelector.js` with PartSelector class
    - Implement `renderParts()` to create 10 part buttons labeled "Часть 1" through "Часть 10"
    - Implement `selectPart(partNumber)` to load 30 questions for selected part
    - Implement `highlightSelected(partNumber)` to apply active styling to selected button
    - Add event listeners for part button clicks
    - _Requirements: 2.1, 2.2, 2.3_
  
  - [ ]* 5.2 Write property test for part selection loading
    - **Property 5: Part Selection Loading**
    - **Validates: Requirements 2.2**
  
  - [ ]* 5.3 Write property test for part switching consistency
    - **Property 6: Part Switching Consistency**
    - **Validates: Requirements 2.4**
  
  - [~] 5.4 Add CSS styles for part selector
    - Style part buttons with hover effects and active states
    - Implement responsive grid layout (5 columns on tablet, stacked on mobile)
    - _Requirements: 2.3, 8.1, 9.3_

- [ ] 6. Implement Question Display component
  - [~] 6.1 Create `scripts/questionDisplay.js` with QuestionDisplay class
    - Implement `renderQuestions(partData)` to render all 30 questions using DocumentFragment
    - Implement `createQuestionCard(question)` to generate HTML structure for each question
    - Implement `createAnswerOptions(variants)` to create radio button options
    - Add question counter display "Вопрос X из 30"
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 11.1_
  
  - [~] 6.2 Implement scroll tracking with Intersection Observer
    - Configure Intersection Observer with 50% threshold
    - Implement `updateQuestionCounter()` to update counter based on visible question
    - _Requirements: 3.5, 11.2_
  
  - [ ]* 6.3 Write property test for complete question rendering
    - **Property 7: Complete Question Rendering**
    - **Validates: Requirements 3.1, 3.2, 3.3**
  
  - [ ]* 6.4 Write property test for answer option presence
    - **Property 8: Answer Option Presence**
    - **Validates: Requirements 4.1**
  
  - [~] 6.5 Add CSS styles for question cards
    - Style question cards with padding, borders, and shadows
    - Style radio buttons and labels with hover effects
    - Ensure visual separation between questions
    - Add scrollable container styles
    - _Requirements: 3.4, 9.3_

- [~] 7. Checkpoint - Verify rendering and navigation
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Implement Answer Validator and state management
  - [~] 8.1 Create `scripts/stateManager.js` with global state object
    - Define appState with questions, currentPart, answers, hintsUsed, currentTheme
    - Implement `setState(updates)` to update state and trigger re-renders
    - Implement `resetPartState()` to clear answers and hints for current part
    - _Requirements: 4.4_
  
  - [~] 8.2 Create `scripts/answerValidator.js` with AnswerValidator class
    - Implement `trackSelection(questionId, selectedIndex)` to store answer in state
    - Implement event delegation for radio button clicks
    - Apply visual styling to selected options
    - Ensure only one answer can be selected per question
    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  
  - [ ]* 8.3 Write property test for answer selection indication
    - **Property 9: Answer Selection Indication**
    - **Validates: Requirements 4.2**
  
  - [ ]* 8.4 Write property test for answer change idempotence
    - **Property 10: Answer Change Idempotence**
    - **Validates: Requirements 4.3**
  
  - [ ]* 8.5 Write property test for answer selection persistence
    - **Property 11: Answer Selection Persistence**
    - **Validates: Requirements 4.4**

- [ ] 9. Implement Hint Button functionality
  - [~] 9.1 Add hint buttons to question cards
    - Add SVG inline icon for hint button (lightbulb)
    - Position hint button in question header
    - _Requirements: 5.1_
  
  - [~] 9.2 Implement hint reveal logic in AnswerValidator
    - Implement `revealCorrectAnswer(questionId)` to highlight correct answer in green
    - Implement `highlightIncorrect(questionId, selectedIndex)` to highlight wrong answer in red
    - Implement event delegation for hint button clicks
    - Mark hint as used in state
    - _Requirements: 5.2, 6.1, 6.2_
  
  - [~] 9.3 Add hint reveal animation
    - Create CSS keyframe animation `revealAnswer` with opacity and translateY
    - Apply animation to highlighted answers (400ms ease-out)
    - _Requirements: 9.2_
  
  - [ ]* 9.4 Write property test for hint button functionality
    - **Property 12: Hint Button Functionality**
    - **Validates: Requirements 5.1, 5.2, 5.4**
  
  - [ ]* 9.5 Write property test for hint button idempotence
    - **Property 13: Hint Button Idempotence**
    - **Validates: Requirements 5.5**
  
  - [ ]* 9.6 Write property test for answer highlighting correctness
    - **Property 14: Answer Highlighting Correctness**
    - **Validates: Requirements 6.1, 6.2**
  
  - [~] 9.7 Add CSS for hint button and highlighting
    - Style hint button with hover effect and scale transform
    - Define highlight classes for correct (green) and incorrect (red) answers
    - Ensure theme-consistent colors
    - _Requirements: 5.4, 6.3_

- [~] 10. Checkpoint - Verify answer validation and hints
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 11. Implement Theme Switcher
  - [~] 11.1 Create `scripts/themeSwitcher.js` with ThemeSwitcher class
    - Implement `toggleTheme()` to switch between light and dark themes
    - Implement `applyTheme(themeName)` to apply CSS custom properties
    - Implement `saveThemePreference(themeName)` using localStorage
    - Implement `loadThemePreference()` to restore saved theme on initialization
    - _Requirements: 7.1, 7.2, 7.4, 7.5_
  
  - [~] 11.2 Add theme toggle button to HTML
    - Add toggle button with SVG icon (sun/moon)
    - Position in header or fixed position
    - _Requirements: 7.1_
  
  - [ ]* 11.3 Write property test for theme toggle round-trip
    - **Property 16: Theme Toggle Round-Trip**
    - **Validates: Requirements 7.2**
  
  - [ ]* 11.4 Write property test for theme application completeness
    - **Property 17: Theme Application Completeness**
    - **Validates: Requirements 7.3**
  
  - [ ]* 11.5 Write property test for theme persistence round-trip
    - **Property 18: Theme Persistence Round-Trip**
    - **Validates: Requirements 7.4, 7.5**
  
  - [ ]* 11.6 Write property test for theme consistency
    - **Property 15: Theme Consistency**
    - **Validates: Requirements 6.3**

- [ ] 12. Implement responsive design
  - [~] 12.1 Create `styles/responsive.css` with media queries
    - Define mobile base styles (320px+): full-width buttons, stacked layout, touch-friendly sizing
    - Define tablet breakpoint (768px+): grid layout for part selector, increased padding
    - Define desktop breakpoint (1024px+): max-width container, optimal spacing
    - _Requirements: 8.1, 8.2, 8.4_
  
  - [~] 12.2 Ensure touch target minimum sizes
    - Apply minimum 44x44px to all interactive elements
    - Test on mobile viewport sizes
    - _Requirements: 8.3_
  
  - [ ]* 12.3 Write property test for touch target sizing
    - **Property 19: Touch Target Sizing**
    - **Validates: Requirements 8.3**
  
  - [~] 12.3 Ensure mobile accessibility
    - Verify Theme_Switcher and Part_Selector are accessible on mobile
    - Test text readability on small screens (minimum 16px font size)
    - _Requirements: 8.5_

- [ ] 13. Implement Reset functionality
  - [~] 13.1 Add "Начать заново" button to UI
    - Position button prominently (above or below question container)
    - _Requirements: 11.3_
  
  - [~] 13.2 Implement reset logic
    - Clear answers for current part from state
    - Clear hintsUsed for current part from state
    - Reset all radio buttons to unchecked
    - Remove all highlighting classes
    - Reset hint buttons to initial state
    - Scroll to top of questions
    - _Requirements: 11.4_
  
  - [ ]* 13.3 Write property test for reset state clearing
    - **Property 27: Reset State Clearing**
    - **Validates: Requirements 11.4**

- [~] 14. Checkpoint - Verify complete functionality
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 15. Implement main application entry point
  - [~] 15.1 Create `scripts/app.js` as main module
    - Import all component modules
    - Initialize QuestionParser and load question file
    - Initialize ThemeSwitcher and load saved theme
    - Initialize PartSelector with parsed data
    - Initialize QuestionDisplay
    - Initialize AnswerValidator
    - Set up error handling for file loading failures
    - Render initial UI (Part 1 by default)
    - _Requirements: 1.1, 1.6, 2.2, 7.5_
  
  - [ ]* 15.2 Write property test for same-origin resource loading
    - **Property 24: Same-Origin Resource Loading**
    - **Validates: Requirements 10.3**
  
  - [ ]* 15.3 Write property test for relative path resolution
    - **Property 25: Relative Path Resolution**
    - **Validates: Requirements 10.5**

- [ ] 16. Add performance optimizations
  - [~] 16.1 Implement event delegation for all click handlers
    - Use single listener on question-container for radio buttons and hint buttons
    - _Requirements: 12.3_
  
  - [~] 16.2 Optimize CSS for animations
    - Add `will-change: transform` to animated elements
    - Use GPU-accelerated properties (transform, opacity)
    - _Requirements: 9.5_
  
  - [ ]* 16.3 Write property test for theme transition timing
    - **Property 20: Theme Transition Timing**
    - **Validates: Requirements 9.1**
  
  - [ ]* 16.4 Write property test for hint animation presence
    - **Property 21: Hint Animation Presence**
    - **Validates: Requirements 9.2**
  
  - [ ]* 16.5 Write property test for interactive element hover effects
    - **Property 22: Interactive Element Hover Effects**
    - **Validates: Requirements 9.3**
  
  - [ ]* 16.6 Write property test for interaction feedback timing
    - **Property 23: Interaction Feedback Timing**
    - **Validates: Requirements 9.4**
  
  - [ ]* 16.7 Write property test for question counter accuracy
    - **Property 26: Question Counter Accuracy**
    - **Validates: Requirements 11.1**

- [ ] 17. Prepare for GitHub Pages deployment
  - [~] 17.1 Configure base URL and relative paths
    - Add base element to HTML if using subdirectory
    - Verify all resource paths are relative
    - _Requirements: 10.5_
  
  - [~] 17.2 Create production-ready files
    - Ensure Question_File is in correct location relative to index.html
    - Verify Content Security Policy allows same-origin resources
    - _Requirements: 10.3, 10.4_
  
  - [~] 17.3 Add error handling for GitHub Pages deployment
    - Display user-friendly error message if question file not found
    - Test 404 handling
    - _Requirements: 1.6_

- [~] 18. Final checkpoint - Integration testing
  - Test complete user flow: load app, select part, answer questions, use hints, switch themes, reset
  - Verify all 27 properties pass
  - Test on multiple browsers (Chrome, Firefox, Safari)
  - Test responsive design on mobile, tablet, and desktop viewports
  - Verify GitHub Pages deployment works correctly
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional property-based tests and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation at logical breaks
- Property tests validate universal correctness properties from the design document
- The implementation follows a bottom-up approach: foundation → data layer → UI components → interactivity → optimization
- All JavaScript uses ES6+ modules for clean code organization
- Event delegation is used throughout for performance optimization
- CSS custom properties enable seamless theme switching
- The application is fully client-side with no server dependencies for GitHub Pages compatibility

## Task Dependency Graph

```json
{
  "waves": [
    {
      "id": 0,
      "tasks": ["1", "2"]
    },
    {
      "id": 1,
      "tasks": ["3.1"]
    },
    {
      "id": 2,
      "tasks": ["3.2", "3.3", "3.4", "3.5", "5.1", "5.4"]
    },
    {
      "id": 3,
      "tasks": ["5.2", "5.3", "6.1", "6.2", "6.5"]
    },
    {
      "id": 4,
      "tasks": ["6.3", "6.4", "8.1", "8.2"]
    },
    {
      "id": 5,
      "tasks": ["8.3", "8.4", "8.5", "9.1", "9.2", "9.3", "9.7"]
    },
    {
      "id": 6,
      "tasks": ["9.4", "9.5", "9.6", "11.1", "11.2"]
    },
    {
      "id": 7,
      "tasks": ["11.3", "11.4", "11.5", "11.6", "12.1", "12.2"]
    },
    {
      "id": 8,
      "tasks": ["12.3", "12.3", "13.1", "13.2"]
    },
    {
      "id": 9,
      "tasks": ["13.3", "15.1"]
    },
    {
      "id": 10,
      "tasks": ["15.2", "15.3", "16.1", "16.2"]
    },
    {
      "id": 11,
      "tasks": ["16.3", "16.4", "16.5", "16.6", "16.7", "17.1", "17.2", "17.3"]
    }
  ]
}
```

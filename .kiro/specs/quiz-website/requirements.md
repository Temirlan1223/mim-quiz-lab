# Requirements Document

## Introduction

Веб-приложение для тестирования представляет собой интерактивный интерфейс для прохождения тестов по 10 различным разделам, каждый из которых содержит 30 вопросов из базы в 300+ вопросов. Система предназначена для самостоятельной проверки знаний с возможностью просмотра правильных ответов и пояснений. Приложение разработано с использованием HTML, CSS и JavaScript для развертывания на GitHub Pages, с поддержкой адаптивного дизайна, тематического оформления и интерактивных элементов.

## Glossary

- **Quiz_System**: Веб-приложение для прохождения тестов
- **Question_Parser**: Модуль разбора вопросов из исходного текстового файла
- **Part_Selector**: Компонент выбора раздела теста (1-10)
- **Question_Display**: Компонент отображения всех 30 вопросов одновременно
- **Answer_Validator**: Модуль проверки правильности ответов
- **Hint_Button**: Кнопка-лампочка для показа правильного ответа
- **Theme_Switcher**: Переключатель светлой/темной темы
- **User**: Пользователь, проходящий тест
- **Question_File**: Файл "МИМ question1-300++.txt" с вопросами
- **Variant_Right**: Маркер правильного ответа в исходном файле
- **Variant**: Маркер варианта ответа в исходном файле

## Requirements

### Requirement 1: Загрузка и парсинг вопросов

**User Story:** Как пользователь, я хочу, чтобы система загружала вопросы из файла, чтобы я мог проходить тесты без ручного ввода данных.

#### Acceptance Criteria

1. WHEN the Quiz_System initializes, THE Question_Parser SHALL load the Question_File "МИМ question1-300++.txt"
2. THE Question_Parser SHALL identify questions by the marker `<question1>` or `<question2>`
3. THE Question_Parser SHALL extract the correct answer marked with `<variantright>`
4. THE Question_Parser SHALL extract all answer variants marked with `<variant>`
5. THE Question_Parser SHALL organize questions into 10 parts with 30 questions each
6. IF the Question_File is not found, THEN THE Quiz_System SHALL display an error message "Файл с вопросами не найден"

### Requirement 2: Выбор раздела теста

**User Story:** Как пользователь, я хочу выбирать один из 10 разделов теста, чтобы проходить тестирование по определенной теме.

#### Acceptance Criteria

1. THE Quiz_System SHALL display 10 selectable parts labeled "Часть 1" through "Часть 10"
2. WHEN the User selects a part, THE Part_Selector SHALL load 30 questions corresponding to that part
3. THE Part_Selector SHALL provide visual feedback for the selected part
4. THE Quiz_System SHALL allow the User to switch between parts at any time

### Requirement 3: Отображение всех вопросов одновременно

**User Story:** Как пользователь, я хочу видеть все 30 вопросов на одной странице с прокруткой, чтобы иметь полный обзор теста и свободно перемещаться между вопросами.

#### Acceptance Criteria

1. WHEN a part is selected, THE Question_Display SHALL render all 30 questions simultaneously on a single scrollable page
2. THE Question_Display SHALL display each question with its full text
3. THE Question_Display SHALL display all answer variants as selectable options for each question
4. THE Question_Display SHALL maintain visual separation between questions
5. THE Question_Display SHALL enable vertical scrolling through all 30 questions

### Requirement 4: Выбор и отображение ответов

**User Story:** Как пользователь, я хочу выбирать ответы на вопросы, чтобы проходить тест.

#### Acceptance Criteria

1. THE Quiz_System SHALL provide radio buttons or clickable options for each answer variant
2. WHEN the User selects an answer, THE Quiz_System SHALL visually indicate the selected option
3. THE Quiz_System SHALL allow the User to change the selected answer before validation
4. THE Quiz_System SHALL store the User's selection for each question

### Requirement 5: Кнопка-лампочка для подсказки

**User Story:** Как пользователь, я хочу иметь возможность увидеть правильный ответ с объяснением, чтобы проверить свои знания и понять правильное решение.

#### Acceptance Criteria

1. THE Question_Display SHALL display a Hint_Button (lamp icon) for each question
2. WHEN the User clicks the Hint_Button, THE Answer_Validator SHALL reveal the correct answer
3. WHEN the Hint_Button is activated, THE Quiz_System SHALL display an explanation if available
4. THE Hint_Button SHALL provide visual feedback indicating it has been used
5. THE Quiz_System SHALL allow the Hint_Button to be clicked multiple times for the same question

### Requirement 6: Визуальная индикация правильных и неправильных ответов

**User Story:** Как пользователь, я хочу видеть, правильно ли я ответил, чтобы оценить свои знания.

#### Acceptance Criteria

1. WHEN the Hint_Button is clicked, THE Answer_Validator SHALL highlight the correct answer in green
2. IF the User selected an incorrect answer, THEN THE Answer_Validator SHALL highlight the selected answer in red
3. THE Quiz_System SHALL maintain color coding consistent with the current theme

### Requirement 7: Переключение темы (светлая/темная)

**User Story:** Как пользователь, я хочу переключать между светлой и темной темами, чтобы комфортно использовать приложение в разных условиях освещения.

#### Acceptance Criteria

1. THE Quiz_System SHALL provide a Theme_Switcher control accessible from any page
2. WHEN the User activates the Theme_Switcher, THE Quiz_System SHALL toggle between light and dark themes
3. THE Theme_Switcher SHALL apply color scheme changes to all interface elements
4. THE Theme_Switcher SHALL persist the User's theme preference in browser local storage
5. WHEN the Quiz_System initializes, THE Theme_Switcher SHALL load the saved theme preference

### Requirement 8: Адаптивный дизайн для мобильных устройств

**User Story:** Как пользователь мобильного устройства, я хочу, чтобы интерфейс был удобен на маленьких экранах, чтобы проходить тесты с любого устройства.

#### Acceptance Criteria

1. THE Quiz_System SHALL adapt the layout for screen widths below 768 pixels
2. THE Question_Display SHALL stack elements vertically on mobile devices
3. THE Quiz_System SHALL ensure touch-friendly button sizes (minimum 44x44 pixels)
4. THE Quiz_System SHALL maintain readability of text on small screens
5. THE Quiz_System SHALL ensure the Theme_Switcher and Part_Selector are accessible on mobile devices

### Requirement 9: Анимации и интерактивные элементы

**User Story:** Как пользователь, я хочу, чтобы интерфейс был приятным и отзывчивым, чтобы взаимодействие с приложением было комфортным.

#### Acceptance Criteria

1. THE Quiz_System SHALL provide smooth transitions when switching themes (duration within 300 milliseconds)
2. THE Quiz_System SHALL animate the appearance of correct answers when the Hint_Button is clicked
3. THE Quiz_System SHALL provide hover effects for interactive elements on desktop devices
4. THE Quiz_System SHALL provide visual feedback for all clickable elements within 100 milliseconds of interaction
5. THE Quiz_System SHALL ensure animations do not interfere with page performance

### Requirement 10: Развертывание на GitHub Pages

**User Story:** Как разработчик, я хочу, чтобы приложение было развернуто на GitHub Pages, чтобы оно было доступно по публичному URL.

#### Acceptance Criteria

1. THE Quiz_System SHALL be implemented using only HTML, CSS, and JavaScript
2. THE Quiz_System SHALL not require server-side processing
3. THE Quiz_System SHALL load all resources (including the Question_File) from the same domain
4. THE Quiz_System SHALL function correctly when accessed via GitHub Pages URL
5. THE Quiz_System SHALL handle relative file paths correctly for GitHub Pages deployment

### Requirement 11: Прогресс и навигация по тесту

**User Story:** Как пользователь, я хочу видеть, сколько вопросов я уже просмотрел, чтобы отслеживать свой прогресс.

#### Acceptance Criteria

1. THE Quiz_System SHALL display a question counter showing "Вопрос X из 30"
2. THE Quiz_System SHALL update the counter as the User scrolls through questions
3. THE Quiz_System SHALL provide a "Начать заново" button to reset all answers for the current part
4. WHEN the User clicks "Начать заново", THE Quiz_System SHALL clear all selected answers and hint activations

### Requirement 12: Производительность и оптимизация

**User Story:** Как пользователь, я хочу, чтобы приложение загружалось и работало быстро, чтобы не тратить время на ожидание.

#### Acceptance Criteria

1. WHEN the Quiz_System loads, THE Question_Parser SHALL parse the Question_File within 2 seconds
2. WHEN the User switches parts, THE Question_Display SHALL render all 30 questions within 1 second
3. THE Quiz_System SHALL respond to User interactions (clicks, scrolls) within 100 milliseconds
4. THE Quiz_System SHALL optimize image assets (icons, buttons) for web delivery
5. THE Quiz_System SHALL minimize CSS and JavaScript files for production deployment

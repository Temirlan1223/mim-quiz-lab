/** Theme switching is initialized in app.js; this module is retained for extension. */
export class ThemeSwitcher {
  constructor(button) { this.button = button; }
  applyTheme(theme) {
    document.documentElement.dataset.theme = theme === 'light' ? 'light' : 'dark';
    try { localStorage.setItem('mim-quiz-theme', document.documentElement.dataset.theme); } catch {}
  }
  toggleTheme() {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    this.applyTheme(next);
    return next;
  }
}

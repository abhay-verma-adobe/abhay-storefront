/*
 * Light/dark theme. Keep STORAGE_KEY, values and fallback in sync with the
 * inline early-init script in head.html.
 */
const STORAGE_KEY = 'theme';
const THEMES = ['light', 'dark'];

function getStoredTheme() {
  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return THEMES.includes(value) ? value : null;
  } catch (e) {
    return null;
  }
}

function getSystemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function getTheme() {
  const current = document.documentElement.dataset.theme;
  return THEMES.includes(current) ? current : (getStoredTheme() || getSystemTheme());
}

export function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
}

function persistTheme(theme) {
  try {
    window.localStorage.setItem(STORAGE_KEY, theme);
  } catch (e) {
    // storage unavailable (private mode, blocked): theme still applies for this page
  }
}

function updateButton(button, theme) {
  const isDark = theme === 'dark';
  // Moon (in light mode) offers dark; sun (in dark mode) offers light.
  button.dataset.icon = isDark ? 'sun' : 'moon';
  button.setAttribute('aria-pressed', String(isDark));
  button.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
  button.title = button.getAttribute('aria-label');
}

/**
 * Adds a single theme toggle button to the header tools. Safe to call repeatedly.
 * @param {Element} navTools the .nav-tools element
 */
export function initThemeToggle(navTools) {
  if (!navTools || navTools.querySelector('.nav-theme-button')) return;

  applyTheme(getTheme());

  const wrapper = document.createElement('div');
  wrapper.className = 'theme-wrapper nav-tools-wrapper';
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'nav-theme-button';
  wrapper.append(button);
  navTools.append(wrapper);

  updateButton(button, getTheme());

  button.addEventListener('click', () => {
    const next = getTheme() === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    persistTheme(next);
    updateButton(button, next);
  });

  // Follow system changes only while the user has no saved preference.
  window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', () => {
    if (getStoredTheme()) return;
    const theme = getSystemTheme();
    applyTheme(theme);
    updateButton(button, theme);
  });
}

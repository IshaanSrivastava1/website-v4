const tabButtons = document.querySelectorAll('.tab-btn');
const panels = document.querySelectorAll('.tab-panel');

function activateTab(btn, { focus = true, updateHash = false } = {}) {
  tabButtons.forEach((b) => {
    const isActive = b === btn;
    b.classList.toggle('active', isActive);
    b.setAttribute('aria-selected', String(isActive));
    b.tabIndex = isActive ? 0 : -1;
  });
  panels.forEach((panel) => {
    panel.hidden = panel.id !== btn.dataset.tab;
  });
  if (focus) btn.focus();
  if (updateHash) {
    history.pushState(null, '', `#${btn.dataset.tab}`);
  }
}

function tabForHash() {
  const id = location.hash.slice(1);
  return document.querySelector(`.tab-btn[data-tab="${id}"]`);
}

activateTab(tabForHash() || document.querySelector('.tab-btn.active'), { focus: false });

window.addEventListener('popstate', () => {
  const btn = tabForHash() || document.querySelector('.tab-btn[data-tab="about"]');
  activateTab(btn, { focus: false });
});

tabButtons.forEach((btn, index) => {
  btn.addEventListener('click', () => activateTab(btn, { focus: false, updateHash: true }));

  btn.addEventListener('keydown', (e) => {
    const lastIndex = tabButtons.length - 1;
    let newIndex;
    switch (e.key) {
      case 'ArrowRight':
        newIndex = index === lastIndex ? 0 : index + 1;
        break;
      case 'ArrowLeft':
        newIndex = index === 0 ? lastIndex : index - 1;
        break;
      case 'Home':
        newIndex = 0;
        break;
      case 'End':
        newIndex = lastIndex;
        break;
      default:
        return;
    }
    e.preventDefault();
    activateTab(tabButtons[newIndex], { updateHash: true });
  });
});

// --- Print / save as PDF ---
document.getElementById('print-button').addEventListener('click', () => {
  window.print();
});

// --- Dark mode toggle ---
const themeToggle = document.getElementById('theme-toggle');
const iconMoon = themeToggle.querySelector('.icon-moon');
const iconSun = themeToggle.querySelector('.icon-sun');
const THEME_KEY = 'theme';

function getPreferredTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === 'dark' || stored === 'light') return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  const isDark = theme === 'dark';
  // SVG elements don't reflect the `.hidden` property to the attribute like
  // HTML elements do, so toggle the attribute directly.
  iconMoon.toggleAttribute('hidden', isDark);
  iconSun.toggleAttribute('hidden', !isDark);
  const nextLabel = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  themeToggle.setAttribute('aria-label', nextLabel);
  themeToggle.setAttribute('title', nextLabel);
}

applyTheme(getPreferredTheme());

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  applyTheme(next);
});

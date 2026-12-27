const THEME_KEY = 'skinderma_theme_v1';

export const THEMES = [
  {
    id: 'teal',
    swatch: '#1B6B5F',
    deep: '#0F4D44',
    label: { en: 'Teal', id: 'Teal' },
  },
  {
    id: 'pink',
    swatch: '#C45A78',
    deep: '#8B3A52',
    label: { en: 'Pink', id: 'Merah muda' },
  },
  {
    id: 'gold',
    swatch: '#A6844A',
    deep: '#6F572C',
    label: { en: 'Gold', id: 'Emas' },
  },
];

export function loadTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (THEMES.some((t) => t.id === saved)) return saved;
  } catch {
    /* ignore */
  }
  return 'teal';
}

export function applyTheme(themeId) {
  const theme = THEMES.find((t) => t.id === themeId) || THEMES[0];
  const root = document.documentElement;
  root.dataset.theme = theme.id;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', theme.deep);
  try {
    localStorage.setItem(THEME_KEY, theme.id);
  } catch {
    /* ignore */
  }
  return theme.id;
}

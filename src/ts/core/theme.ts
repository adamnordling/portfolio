import { qs, qsa, on } from '../utils/dom';
import { readStorage, writeStorage } from '../utils/storage';

type FontType = 'default' | 'serif' | 'monospace';

/** The browser bar colour per theme. The inline theme script in src/prerender/chrome.ts uses these too. */
export const THEME_COLOR = { light: '#dfe1e6', dark: '#16181d' } as const;

const FONTS: Record<FontType, string> = {
    default: 'var(--font-default)',
    serif: 'var(--font-serif)',
    monospace: 'var(--font-mono)'
};

export function initTheme(): void {
    const themeToggle = qs('.theme-toggle');
    const savedTheme = readStorage('site_theme');

    if (savedTheme === 'dark') {
        document.body.classList.remove('light-theme');
    } else {
        document.body.classList.add('light-theme');
    }

    on(themeToggle, 'click', () => {
        toggleTheme();
    });

    initFonts();
}

export function toggleTheme(): void {
    const isLight = document.body.classList.toggle('light-theme');
    const theme = isLight ? 'light' : 'dark';
    writeStorage('site_theme', theme);
    qsa('meta[name="theme-color"]').forEach(meta => {
        meta.setAttribute('content', isLight ? THEME_COLOR.light : THEME_COLOR.dark);
    });
    window.dispatchEvent(new CustomEvent('site:themechange', { detail: { theme } }));
}

function isFontType(value: string | null): value is FontType {
    return value === 'default' || value === 'serif' || value === 'monospace';
}

let currentFont: FontType = 'default';

function applyFont(font: FontType): void {
    currentFont = font;
    document.documentElement.style.setProperty('--font-stack', FONTS[font]);
    writeStorage('site_font', font);
}

export function cycleFont(): void {
    const order = Object.keys(FONTS).filter(isFontType);
    applyFont(order[(order.indexOf(currentFont) + 1) % order.length] ?? 'default');
}

function initFonts(): void {
    on(qs('.font-toggle'), 'click', cycleFont);

    const saved = readStorage('site_font');
    applyFont(isFontType(saved) ? saved : 'default');
}

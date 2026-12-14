import { qs, qsa, on } from '../utils/dom';

export type SiteTheme = 'light' | 'dark';
export type FontType = 'default' | 'serif' | 'monospace';

const FONTS: Record<FontType, string> = {
    default: 'var(--font-default)',
    serif: 'var(--font-serif)',
    monospace: 'var(--font-mono)'
};

// src/ts/core/theme.ts
export function initTheme(): void {
    const themeToggle = qs('.theme-toggle');
    const savedTheme = localStorage.getItem('site_theme') as SiteTheme | null;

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
    localStorage.setItem('site_theme', theme);
    window.dispatchEvent(new CustomEvent('site:themechange', { detail: { theme } }));
}

function isFontType(value: string | null | undefined): value is FontType {
    return value === 'default' || value === 'serif' || value === 'monospace';
}

function applyFont(font: FontType): void {
    qsa('.font-btn').forEach(button => {
        button.classList.toggle('active', button.getAttribute('data-font') === font);
    });
    document.documentElement.style.setProperty('--font-stack', FONTS[font]);
    localStorage.setItem('site_font', font);
}

/** Moves on from the active button, so mouse and keyboard stay in sync. */
export function cycleFont(): void {
    const order = Object.keys(FONTS).filter(isFontType);
    const active = order.findIndex(font => qs(`.font-btn.active[data-font="${font}"]`));
    applyFont(order[(active + 1) % order.length] ?? 'default');
}

function initFonts(): void {
    qsa('.font-btn').forEach(button => {
        on(button, 'click', () => {
            const font = button.getAttribute('data-font');
            if (isFontType(font)) applyFont(font);
        });
    });

    const saved = localStorage.getItem('site_font');
    applyFont(isFontType(saved) ? saved : 'default');
}

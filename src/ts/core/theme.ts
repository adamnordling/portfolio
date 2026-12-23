import { qs, qsa, on, prefersReducedMotion } from '../utils/dom';
import { readStorage, writeStorage } from '../utils/storage';

type FontType = 'default' | 'serif' | 'monospace';

/** The browser bar colour per theme. The inline theme script in src/prerender/chrome.ts uses these too. */
export const THEME_COLOR = { light: '#f5f4f1', dark: '#080808' } as const;

const FONTS: Record<FontType, string> = {
    default: 'var(--font-default)',
    serif: 'var(--font-serif)',
    monospace: 'var(--font-mono)'
};

/** The inline theme script has already set the theme, font and animations to start with, before the first paint. */
export function initTheme(): void {
    on(qs('.theme-toggle'), 'click', () => {
        toggleTheme();
    });

    on(qs('.font-toggle'), 'click', cycleFont);
    restoreFont();

    on(qs('.motion-toggle'), 'click', toggleMotion);
    restoreMotion();
    // The system's setting can change while the page is open
    window.matchMedia(REDUCED_MOTION).addEventListener('change', restoreMotion);

    // Back and Forward can show this page as it was left, before another page changed the theme, font or animations
    on(window, 'pageshow', e => {
        if (!e.persisted) return;
        const saved = readStorage('site_theme');
        if (saved && (saved !== 'dark') !== isLightTheme()) applyTheme(saved !== 'dark');
        restoreFont();
        restoreMotion();
    });
}

function isLightTheme(): boolean {
    return document.body.classList.contains('light-theme');
}

function toggleTheme(): void {
    const isLight = !isLightTheme();
    // Saved only when chosen: until then the site keeps following the system
    writeStorage('site_theme', isLight ? 'light' : 'dark');
    applyTheme(isLight);
}

function applyTheme(isLight: boolean): void {
    document.body.classList.toggle('light-theme', isLight);
    qsa('meta[name="theme-color"]').forEach(meta => {
        meta.setAttribute('content', isLight ? THEME_COLOR.light : THEME_COLOR.dark);
    });
    window.dispatchEvent(new Event('site:themechange'));
}

function isFontType(value: string | null): value is FontType {
    return value === 'default' || value === 'serif' || value === 'monospace';
}

let currentFont: FontType = 'default';

function applyFont(font: FontType): void {
    currentFont = font;
    document.documentElement.style.setProperty('--font-stack', FONTS[font]);
}

function cycleFont(): void {
    const order = Object.keys(FONTS).filter(isFontType);
    applyFont(order[(order.indexOf(currentFont) + 1) % order.length] ?? 'default');
    writeStorage('site_font', currentFont);
}

function restoreFont(): void {
    const saved = readStorage('site_font');
    if (isFontType(saved) && saved !== currentFont) applyFont(saved);
}

const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

/** The stylesheet and `prefersReducedMotion` both go by this attribute. */
function applyMotion(isOn: boolean): void {
    document.documentElement.dataset.motion = isOn ? 'on' : 'off';
    qs('.motion-toggle')?.setAttribute('aria-pressed', String(isOn));
    window.dispatchEvent(new Event('site:motionchange'));
}

function toggleMotion(): void {
    const isOn = prefersReducedMotion();
    // Saved only when chosen, like the theme
    writeStorage('site_motion', isOn ? 'on' : 'off');
    applyMotion(isOn);
}

function restoreMotion(): void {
    const saved = readStorage('site_motion');
    applyMotion(saved ? saved === 'on' : !window.matchMedia(REDUCED_MOTION).matches);
}

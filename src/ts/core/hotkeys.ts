import { qsa, on } from '../utils/dom';
import { readStorage, writeStorage } from '../utils/storage';
import { setLanguage } from './i18n';
import { cycleFont, toggleTheme } from './theme';

const STORAGE_KEY = 'site_hotkeys';

let enabled = readStorage(STORAGE_KEY) !== 'off';

/** Off on touch devices. Elsewhere they must be possible to turn off (WCAG 2.1.4). */
export function areHotkeysEnabled(): boolean {
    return enabled && !window.matchMedia('(hover: none) and (pointer: coarse)').matches;
}

/** The shortcuts every page has: theme, language and font. */
export function handlePageHotkey(key: string): void {
    if (!areHotkeysEnabled()) return;
    if (key === 't') toggleTheme();
    if (key === 'l') setLanguage(document.documentElement.lang === 'sv' ? 'en' : 'sv');
    if (key === 'f') cycleFont();
}

export function initHotkeyToggle(): void {
    const buttons = qsa('.hotkey-toggle');

    const render = (): void => {
        buttons.forEach(button => {
            button.setAttribute('aria-pressed', String(enabled));
            const state = button.querySelector('.hotkey-state');
            if (state) state.textContent = enabled ? 'ON' : 'OFF';
        });
    };

    buttons.forEach(button => {
        on(button, 'click', () => {
            enabled = !enabled;
            writeStorage(STORAGE_KEY, enabled ? 'on' : 'off');
            render();
        });
    });

    render();
}

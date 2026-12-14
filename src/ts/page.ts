/** Entry point for the standalone pages (privacy, 404): the site's header, background and hotkeys. */
import { setLanguage, initI18n } from './core/i18n';
import { cycleFont, initTheme, toggleTheme } from './core/theme';
import { initCanvasBackground } from './features/canvas-bg';
import { initClipboard } from './features/clipboard';

initTheme();
initI18n();
initCanvasBackground();
initClipboard();

document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement) return;

    const key = e.key.toLowerCase();
    if (key === 't') toggleTheme();
    if (key === 'l') setLanguage(document.documentElement.lang === 'sv' ? 'en' : 'sv');
    if (key === 'f') cycleFont();
});

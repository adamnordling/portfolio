/** Entry point for the standalone pages (privacy, 404): the site's header, background and hotkeys. */
import { setLanguage, initI18n } from './core/i18n';
import { cycleFont, initTheme, toggleTheme } from './core/theme';
import { initCanvasBackground } from './features/canvas-bg';
import { qs } from './utils/dom';

initTheme();
initI18n();
initCanvasBackground();
initScrollFades();

document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.target instanceof HTMLInputElement) return;

    const key = e.key.toLowerCase();
    if (key === 't') toggleTheme();
    if (key === 'l') setLanguage(document.documentElement.lang === 'sv' ? 'en' : 'sv');
    if (key === 'f') cycleFont();
});

/** Tells the CSS which edges of the scroll box still have text beyond them. */
function initScrollFades(): void {
    const frame = qs('.scroll-frame');
    const box = qs('.scroll-box');
    if (!frame || !box) return;

    const update = (): void => {
        // 1px of slack: zoomed and high-density screens report fractional scroll positions
        frame.classList.toggle('has-more-above', box.scrollTop > 1);
        frame.classList.toggle('has-more-below', box.scrollHeight - box.clientHeight - box.scrollTop > 1);
    };

    box.addEventListener('scroll', update, { passive: true });
    // The other language has a different text height
    window.addEventListener('site:languagechange', update);
    new ResizeObserver(update).observe(box);
}

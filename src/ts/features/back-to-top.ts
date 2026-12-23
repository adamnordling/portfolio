import { qs, qsa, on, isTwoPanel } from '../utils/dom';
import { glideToTop } from '../utils/scroll';

/** Skip link and "Top" links: scrolls the window and, on desktop, both panels. */
export function initBackToTop(): void {
    const mainContent = qs('#main-content');
    const panels = qsa('.left-panel, #projects-view');

    qsa('a[href="#main-content"], a[href="#top"], .return-to-top').forEach(link => {
        on(link, 'click', (e: MouseEvent) => {
            e.preventDefault();
            glideToTop(document.documentElement);
            if (isTwoPanel()) panels.forEach(glideToTop);
            mainContent?.focus({ preventScroll: true });
        });
    });
}

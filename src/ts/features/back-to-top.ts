import { qs, qsa, on, isTwoPanel, scrollBehavior } from '../utils/dom';

/** Skip link and "Top" links: scrolls the window and, on desktop, both panels. */
export function initBackToTop(): void {
    const mainContent = qs('#main-content');
    const panels = qsa('.left-panel, #projects-view');

    qsa('a[href="#main-content"], a[href="#top"], .return-to-top').forEach(link => {
        on(link, 'click', (e: MouseEvent) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: scrollBehavior() });
            if (isTwoPanel()) {
                panels.forEach(panel => {
                    panel.scrollTo({ top: 0, behavior: scrollBehavior() });
                });
            }
            mainContent?.focus({ preventScroll: true });
        });
    });
}

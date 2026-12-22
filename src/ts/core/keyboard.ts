import { qs, qsa, on, closeMenus, isTwoPanel, scrollBehavior } from '../utils/dom';
import { closeModal, isModalOpen } from '../features/modal';

/** Escape closes what is open, and the arrow keys move in the category menu or scroll a panel. */
export function initKeyboard(): void {
    const scrollPanel = initPanelScrolling();

    on(document, 'keydown', (e: KeyboardEvent) => {
        const activeEl = document.activeElement as HTMLElement | null;

        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl?.tagName ?? '')) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        if (e.key === 'Escape') {
            if (isModalOpen()) {
                e.preventDefault();
                closeModal();
            } else {
                closeOnEscape(activeEl);
            }
            return;
        }

        if (isModalOpen() || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
        const step = e.key === 'ArrowDown' ? 1 : -1;

        if (activeEl?.classList.contains('filter-btn')) {
            e.preventDefault();
            const filterBtns = qsa('.filter-btn');
            filterBtns.at((filterBtns.indexOf(activeEl) + step) % filterBtns.length)?.focus();
        } else if (isTwoPanel() && !e.shiftKey && (!activeEl || activeEl.matches('body, #main-content'))) {
            // Clicking plain text focuses the main content. Shift is left alone, as it extends a text selection
            e.preventDefault();
            scrollPanel(step);
        }
    });
}

function closeOnEscape(activeEl: HTMLElement | null): void {
    // Closing a menu must not drop keyboard users back to the top of the page
    let returnTo: HTMLElement | null = null;
    if (qs('#profile-card')?.classList.contains('profile-menu-open')) returnTo = qs('#profile-card-trigger');
    else if (activeEl?.closest('#projects-filter')) returnTo = qs('#active-filter-label');

    closeMenus();
    returnTo?.focus();
}

/**
 * The desktop window itself does not scroll, so with nothing focused the arrow keys would do nothing.
 * They scroll the panel last pointed at or focused in.
 */
function initPanelScrolling(): (step: number) => void {
    const leftPanel = qs('.left-panel');
    const rightPanel = qs('#projects-view');
    let target = leftPanel;

    for (const panel of [leftPanel, rightPanel]) {
        on(panel, 'mouseenter', () => {
            target = panel;
        });
    }
    on(document, 'focusin', e => {
        const focused = e.target as HTMLElement;
        if (focused.closest('.right-panel')) target = rightPanel;
        else if (focused.closest('.left-panel')) target = leftPanel;
    });

    return step => {
        target?.scrollBy({ top: step * 140, behavior: scrollBehavior() });
    };
}

import { qs, qsa, on, closeMenus, isTwoPanel, scrollBehavior } from '../utils/dom';
import { closeModal, isModalOpen } from '../features/modal';

/** Escape closes what is open, the arrow keys move in the category menu, and the usual keys scroll a panel. */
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

        if (isModalOpen()) return;
        const step = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;

        if (step !== 0 && activeEl?.classList.contains('filter-btn')) {
            e.preventDefault();
            const filterBtns = qsa('.filter-btn');
            filterBtns.at((filterBtns.indexOf(activeEl) + step) % filterBtns.length)?.focus();
        } else if (isTwoPanel() && (!activeEl || activeEl.matches('body, #main-content'))) {
            // Clicking plain text focuses the main content
            if (scrollPanel(e)) e.preventDefault();
        }
    });
}

function closeOnEscape(activeEl: HTMLElement | null): void {
    // Closing a menu must not drop keyboard users back to the top of the page
    let returnTo: HTMLElement | null = null;
    if (activeEl?.closest('#projects-filter')) returnTo = qs('#active-filter-label');

    closeMenus();
    returnTo?.focus();
}

/** How far a key scrolls a panel, in pixels. Null for a key that does not scroll. */
function scrollDistance({ key, shiftKey }: KeyboardEvent, panel: HTMLElement): number | null {
    // Not the full height: the last lines in view must not end up behind the fade at the other edge
    const page = panel.clientHeight * 0.75;
    if (key === ' ') return shiftKey ? -page : page;
    // With the other keys, Shift extends a text selection
    if (shiftKey) return null;

    const distances: Record<string, number | undefined> = {
        ArrowDown: 140,
        ArrowUp: -140,
        PageDown: page,
        PageUp: -page,
        Home: -panel.scrollHeight,
        End: panel.scrollHeight
    };
    return distances[key] ?? null;
}

/**
 * The desktop window itself does not scroll, so with nothing focused the keys that scroll would do nothing.
 * They scroll the panel last pointed at or focused in. True if the key was one of them.
 */
function initPanelScrolling(): (e: KeyboardEvent) => boolean {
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

    return e => {
        const top = target && scrollDistance(e, target);
        if (top === null) return false;
        target?.scrollBy({ top, behavior: scrollBehavior() });
        return true;
    };
}

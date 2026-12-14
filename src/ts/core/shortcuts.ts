import { qs, qsa, on, closeMenus, isTwoPanel, scrollBehavior } from '../utils/dom';
import { areHotkeysEnabled, handlePageHotkey, initHotkeyToggle } from './hotkeys';
import { initKeyboardNav, isProfileMenuOpen } from './keyboard-nav';
import { openModal, closeModal, isModalOpen } from '../features/modal';

export function initShortcuts(): void {
    const navigate = initKeyboardNav();

    on(document, 'keydown', (e: KeyboardEvent) => {
        const activeEl = document.activeElement as HTMLElement | null;

        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(activeEl?.tagName ?? '')) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;

        const key = e.key.toLowerCase();

        if (isModalOpen()) {
            if (e.key === 'Escape' || (key === 'c' && areHotkeysEnabled())) {
                e.preventDefault();
                closeModal();
            }
            return;
        }

        if (e.key === 'Escape') {
            closeOnEscape(activeEl);
            return;
        }

        navigate(e, activeEl);
        handlePageHotkey(key);
        if (areHotkeysEnabled()) handleProjectHotkey(e, key);
    });

    initHotkeyToggle();
    initBackToTop();
}

function closeOnEscape(activeEl: HTMLElement | null): void {
    const cardTrigger = qs('#profile-card-trigger');
    // Closing a menu must not drop keyboard users back to the top of the page
    let returnTo: HTMLElement | null = null;
    if (isProfileMenuOpen()) returnTo = cardTrigger;
    else if (activeEl?.closest('#projects-filter')) returnTo = qs('#active-filter-label');

    closeMenus();
    returnTo?.focus();
}

/** C opens the CV, 1-3 open the visible projects. */
function handleProjectHotkey(e: KeyboardEvent, key: string): void {
    if (key === 'c') {
        e.preventDefault();
        openModal();
    }
    if (/^[1-3]$/.test(key)) {
        const visibleCards = qsa('.app-card').filter(card => card.style.display !== 'none');
        const link = visibleCards[Number(key) - 1]?.querySelector<HTMLAnchorElement>('a.btn-primary[href]');
        if (link && link.href.length > 0) {
            window.open(link.href, '_blank', 'noopener,noreferrer');
        }
    }
}

/** Skip link and "Top" links: scrolls the window and, on desktop, both panels. */
function initBackToTop(): void {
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

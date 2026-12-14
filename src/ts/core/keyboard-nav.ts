import { qs, qsa, on } from '../utils/dom';
import { setLanguage } from './i18n';

let lastFocusedElement: HTMLElement | null = null;

// Helper: Find first visible project card
function getFirstVisibleProjectCard(): HTMLElement | null {
    const cards = qsa('.app-card');
    const visible = cards.find(card => card.style.display !== 'none' && card.offsetWidth > 0);
    return visible ?? cards[0] ?? null;
}

export function isProfileMenuOpen(): boolean {
    return qs('#profile-card')?.classList.contains('profile-menu-open') ?? false;
}

// Helper: Focusable elements in Top Header
function getTopHeaderElements(): HTMLElement[] {
    const header = qs('.site-header');
    if (!header) return [];
    return Array.from(
        header.querySelectorAll<HTMLElement>('button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(el => !el.closest('.lang-menu'));
}

// Helper: Focusable elements in Main Portfolio Wrapper (including the Metacard)
function getMainContentElements(): HTMLElement[] {
    const wrapper = qs('.portfolio-wrapper');
    if (!wrapper) return [];
    return Array.from(
        wrapper.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
    ).filter(el => {
        if (
            el.closest('.profile-img-menu') &&
            !el.closest('.profile-card-inner')?.classList.contains('profile-menu-open')
        ) {
            return false;
        }
        const card = el.closest<HTMLElement>('.app-card');
        if (card && card.style.display === 'none') {
            return false;
        }
        return (
            el.offsetWidth > 0 &&
            el.offsetHeight > 0 &&
            !el.hidden &&
            window.getComputedStyle(el).visibility !== 'hidden' &&
            !el.closest('[aria-hidden="true"]')
        );
    });
}

/** Tab and arrow-key order across the header and the two panels. */
export function initKeyboardNav(): (e: KeyboardEvent, activeEl: HTMLElement | null) => void {
    const leftPanel = qs('.left-panel');
    const rightPanel = qs('.right-panel');
    let activeScrollTarget: HTMLElement | null = leftPanel;

    if (leftPanel) {
        on(leftPanel, 'mouseenter', () => {
            activeScrollTarget = leftPanel;
        });
    }
    if (rightPanel) {
        on(rightPanel, 'mouseenter', () => {
            activeScrollTarget = rightPanel;
        });
    }

    document.addEventListener('focusin', e => {
        const target = e.target as HTMLElement | null;
        if (target && target !== document.body && !target.classList.contains('skip-link')) {
            lastFocusedElement = target;
            if (rightPanel && target.closest('.right-panel')) {
                activeScrollTarget = rightPanel;
            } else if (leftPanel && target.closest('.left-panel')) {
                activeScrollTarget = leftPanel;
            }
        }
    });

    return (e, activeEl) => {
            // 1. Tab Memory Restoration
            if (e.key === 'Tab' && (!activeEl || activeEl === document.body)) {
                const cardTrigger = qs('#profile-card-trigger');
                if (
                    cardTrigger &&
                    lastFocusedElement &&
                    lastFocusedElement.closest('.profile-img-menu') &&
                    !isProfileMenuOpen()
                ) {
                    lastFocusedElement = cardTrigger;
                }

                if (lastFocusedElement && document.contains(lastFocusedElement)) {
                    e.preventDefault();
                    lastFocusedElement.focus();
                    return;
                }
            }

            // 2. Enter on Language Button: Toggles language directly
            if ((e.key === 'Enter' || e.key === ' ') && activeEl && activeEl.classList.contains('lang-trigger')) {
                e.preventDefault();
                const currentLang = document.documentElement.lang;
                setLanguage(currentLang === 'sv' ? 'en' : 'sv');
                return;
            }

            // 3. Category Selection with Enter
            if ((e.key === 'Enter' || e.key === ' ') && activeEl && activeEl.classList.contains('filter-btn')) {
                e.preventDefault();
                activeEl.click();
                requestAnimationFrame(() => {
                    const firstProject = getFirstVisibleProjectCard();
                    if (firstProject) firstProject.focus();
                });
                return;
            }

            // 4. Category Navigation (Tab / Arrows)
            if (
                activeEl &&
                activeEl.classList.contains('filter-btn') &&
                (e.key === 'Tab' || e.key === 'ArrowDown' || e.key === 'ArrowUp')
            ) {
                const isForward = e.key === 'Tab' ? !e.shiftKey : e.key === 'ArrowDown';
                const filterBtns = qsa('.filter-btn');
                const currentIndex = filterBtns.indexOf(activeEl);

                if (currentIndex !== -1) {
                    if (isForward) {
                        if (currentIndex < filterBtns.length - 1) {
                            e.preventDefault();
                            filterBtns[currentIndex + 1]?.focus();
                            return;
                        } else {
                            e.preventDefault();
                            if (!filterBtns[0]?.classList.contains('active')) {
                                filterBtns[0]?.click();
                            }
                            requestAnimationFrame(() => {
                                const firstProject = getFirstVisibleProjectCard();
                                if (firstProject) firstProject.focus();
                            });
                            return;
                        }
                    } else {
                        if (currentIndex > 0) {
                            e.preventDefault();
                            filterBtns[currentIndex - 1]?.focus();
                            return;
                        } else {
                            e.preventDefault();
                            if (!filterBtns[0]?.classList.contains('active')) {
                                filterBtns[0]?.click();
                            }
                            const lastActivityItem = qs('.activity-feed a:last-child');
                            if (lastActivityItem) {
                                lastActivityItem.focus();
                            } else if (leftPanel) {
                                leftPanel.focus();
                            }
                            return;
                        }
                    }
                }
            }

            // 5. Backward navigation from first visible project card into Category filter
            if (
                activeEl &&
                (e.key === 'ArrowUp' || (e.key === 'Tab' && e.shiftKey)) &&
                activeEl.classList.contains('app-card') &&
                activeEl === getFirstVisibleProjectCard()
            ) {
                const filterBtns = qsa('.filter-btn');
                if (filterBtns.length > 0) {
                    e.preventDefault();
                    const dropdown = qs('.filter-dropdown');
                    if (dropdown) dropdown.classList.add('menu-open');
                    filterBtns.at(-1)?.focus();
                    return;
                }
            }

            // 6. Global Desktop Tab & Arrow Sequence
            if (window.innerWidth > 1250 && (e.key === 'Tab' || e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                const isForward = e.key === 'Tab' ? !e.shiftKey : e.key === 'ArrowDown';
                const skipLink = qs('.skip-link');
                const topHeaderElements = getTopHeaderElements();
                const mainElements = getMainContentElements();

                const topCount = topHeaderElements.length;
                const mainCount = mainElements.length;

                // Profile photo menu item navigation
                if (activeEl && activeEl.closest('.profile-img-menu')) {
                    const profileCard = qs('#profile-card-trigger');
                    const firstContactBtn = qs('.contact-btn-1');

                    if (isForward && activeEl.id === 'copy-img-link-btn') {
                        e.preventDefault();
                        qs('#profile-card')?.classList.remove('profile-menu-open');
                        profileCard?.setAttribute('aria-expanded', 'false');
                        if (firstContactBtn) firstContactBtn.focus();
                        return;
                    }
                    if (
                        !isForward &&
                        activeEl.classList.contains('profile-menu-item') &&
                        activeEl === qs('.profile-menu-item')
                    ) {
                        e.preventDefault();
                        if (profileCard) profileCard.focus();
                        return;
                    }
                }

                // Scroll panel if whole panel target is focused
                if (rightPanel && activeEl === rightPanel && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                    e.preventDefault();
                    rightPanel.scrollBy({ top: isForward ? 140 : -140, behavior: 'smooth' });
                    return;
                }
                if (leftPanel && activeEl === leftPanel && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                    e.preventDefault();
                    leftPanel.scrollBy({ top: isForward ? 140 : -140, behavior: 'smooth' });
                    return;
                }

                // Scroll active panel if body is focused
                if ((!activeEl || activeEl === document.body) && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
                    e.preventDefault();
                    if (activeScrollTarget) {
                        activeScrollTarget.scrollBy({ top: isForward ? 140 : -140, behavior: 'smooth' });
                    }
                    return;
                }

                // FORWARD SEQUENCING
                if (isForward) {
                    if (activeEl === skipLink && topCount > 0) {
                        e.preventDefault();
                        topHeaderElements[0]?.focus();
                        return;
                    }
                    if (topCount > 0 && activeEl === topHeaderElements[topCount - 1] && mainCount > 0) {
                        e.preventDefault();
                        mainElements[0]?.focus();
                        return;
                    }
                    // Wrap around at the end of all projects
                    if (mainCount > 0 && activeEl === mainElements[mainCount - 1]) {
                        e.preventDefault();
                        if (skipLink) {
                            skipLink.focus();
                        } else {
                            topHeaderElements[0]?.focus();
                        }
                        return;
                    }
                }

                // BACKWARD SEQUENCING
                if (!isForward) {
                    if (activeEl === skipLink && mainCount > 0) {
                        e.preventDefault();
                        mainElements[mainCount - 1]?.focus();
                        return;
                    }
                    if (topCount > 0 && activeEl === topHeaderElements[0] && skipLink) {
                        e.preventDefault();
                        skipLink.focus();
                        return;
                    }
                    if (mainCount > 0 && activeEl === mainElements[0] && topCount > 0) {
                        e.preventDefault();
                        topHeaderElements[topCount - 1]?.focus();
                        return;
                    }
                }
            }
    };
}

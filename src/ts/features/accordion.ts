import { qs, qsa, on, isTwoPanel, onScrolledOut, scrollBehavior } from '../utils/dom';
import type { Popup } from './popup';

interface AccordionOptions {
    section: HTMLElement;
    groupSelector: string;
    headerSelector: string;
    itemSelector: string;
    popup: Popup;
}

/** Long enough to cross other items on the way into a bubble without opening theirs. */
const HOVER_OPEN_MS = 300;
const HOVER_CLOSE_MS = 250;

/** Matches the groups' 280ms expand transition, so the final height can be measured. */
const EXPAND_SETTLE_MS = 300;
/** Clearance for the fixed site header, and breathing room at the bottom edge. */
const VIEW_TOP_INSET = 72;
const VIEW_BOTTOM_INSET = 16;
const ACCORDION_OPEN_EVENT = 'accordion:open';

/** Nudges the page just enough that an opened group is visible, single column only. */
function revealGroup(group: HTMLElement): void {
    if (isTwoPanel()) return;

    const { top, bottom, height } = group.getBoundingClientRect();
    const bottomEdge = window.innerHeight - VIEW_BOTTOM_INSET;
    const fits = height <= bottomEdge - VIEW_TOP_INSET;
    let delta = top - VIEW_TOP_INSET;
    // A group that fits is only moved if it is clipped; a tall one gets its header placed at the top
    if (fits && top >= VIEW_TOP_INSET) delta = Math.max(bottom - bottomEdge, 0);
    if (Math.abs(delta) < 1) return;

    window.scrollBy({ top: delta, behavior: scrollBehavior() });
}

/**
 * A list of collapsible groups, one open at a time, whose items open a popup.
 * Closes on Escape, outside clicks, when another accordion opens, and when scrolled off a single column layout.
 */
export function initAccordion({ section, groupSelector, headerSelector, itemSelector, popup }: AccordionOptions): void {
    const collapse = (): void => {
        popup.close();
        qsa(groupSelector, section).forEach(group => {
            group.classList.remove('is-expanded');
            qs(headerSelector, group)?.setAttribute('aria-expanded', 'false');
        });
    };

    document.addEventListener(ACCORDION_OPEN_EVENT, e => {
        if (e.target !== section) collapse();
    });

    on(section, 'click', (e: MouseEvent) => {
        const target = e.target as HTMLElement;

        if (target.closest('.bubble-close-btn')) {
            e.stopPropagation();
            popup.close();
            return;
        }
        if (target.closest('.white-talk-bubble')) {
            popup.pin();
            return;
        }

        const header = target.closest<HTMLElement>(headerSelector);
        const group = header?.closest<HTMLElement>(groupSelector);
        if (header && group) {
            e.stopPropagation();
            const wasExpanded = group.classList.contains('is-expanded');
            collapse();
            if (!wasExpanded) {
                group.classList.add('is-expanded');
                header.setAttribute('aria-expanded', 'true');
                section.dispatchEvent(new Event(ACCORDION_OPEN_EVENT, { bubbles: true }));
                setTimeout(() => {
                    revealGroup(group);
                }, EXPAND_SETTLE_MS);
            }
            return;
        }

        const item = target.closest<HTMLElement>(itemSelector);
        if (item) {
            e.stopPropagation();
            popup.toggle(item);
        }
    });

    let hovered: Element | null = null;
    let openTimer: ReturnType<typeof setTimeout> | undefined;
    let closeTimer: ReturnType<typeof setTimeout> | undefined;

    const leaveItems = (): void => {
        clearTimeout(openTimer);
        clearTimeout(closeTimer);
        hovered = null;
        closeTimer = setTimeout(popup.endPreview, HOVER_CLOSE_MS);
    };

    // Mouse only: a tap is a click. The bubble sits inside its item, so hovering it counts as the item
    on(section, 'pointerover', (e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const item = (e.target as HTMLElement).closest<HTMLElement>(itemSelector);
        if (!item) {
            leaveItems();
            return;
        }
        clearTimeout(closeTimer);
        if (item === hovered) return;
        hovered = item;
        clearTimeout(openTimer);
        openTimer = setTimeout(() => {
            popup.preview(item);
        }, HOVER_OPEN_MS);
    });
    on(section, 'pointerleave', (e: PointerEvent) => {
        if (e.pointerType === 'mouse') leaveItems();
    });

    on(document, 'click', (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!section.contains(target)) {
            collapse();
        } else if (!target.closest(`${itemSelector}, ${headerSelector}`)) {
            popup.close();
        }
    });

    on(document, 'keydown', (e: KeyboardEvent) => {
        if (e.key !== 'Escape') return;

        // Focus inside a closing group would be lost, so it moves to the group's header
        const active = document.activeElement;
        const group = section.contains(active) ? active?.closest(groupSelector) : null;
        collapse();
        if (group) qs(headerSelector, group)?.focus();
    });

    // At the very bottom the list can still be partly in view, so the observer below would not fire
    const collapseAtBottom = ({ scrollTop, clientHeight, scrollHeight }: Element): void => {
        if (scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 2) collapse();
    };

    window.addEventListener(
        'scroll',
        () => {
            if (isTwoPanel()) return;
            popup.close();
            collapseAtBottom(document.documentElement);
        },
        { passive: true }
    );

    const panel = section.closest('.left-panel');
    panel?.addEventListener(
        'scroll',
        () => {
            popup.close();
            collapseAtBottom(panel);
        },
        { passive: true }
    );

    onScrolledOut(section, collapse);
}

import { qs, qsa, on } from '../utils/dom';
import { closeOncePassed, foldOncePassed, isAutoScrolling, isOutOfPanel, reveal } from '../utils/scroll';
import type { Popup } from './popup';

interface AccordionOptions {
    section: HTMLElement;
    groupSelector: string;
    headerSelector: string;
    itemSelector: string;
    popup: Popup;
    /** For a list that ends up partly in view at the bottom of its panel, though the visitor has scrolled past it. */
    closeAtBottom?: boolean;
}

const ACCORDION_OPEN_EVENT = 'accordion:open';

/**
 * A list of collapsible groups, one open at a time, whose items open a popup.
 * Closes on Escape, outside clicks, when another accordion opens, and when scrolled past.
 */
export function initAccordion({
    section,
    groupSelector,
    headerSelector,
    itemSelector,
    popup,
    closeAtBottom = false
}: AccordionOptions): void {
    const collapse = (): void => {
        popup.close();
        qsa(`${groupSelector}.is-expanded`, section).forEach(group => {
            group.classList.remove('is-expanded');
            qs(headerSelector, group)?.setAttribute('aria-expanded', 'false');
        });
    };

    document.addEventListener(ACCORDION_OPEN_EVENT, e => {
        if (e.target !== section) collapse();
    });

    // The items sit in closed groups, so the texts have time to arrive between entering the section and opening one
    on(section, 'pointerenter', popup.prefetch, { once: true });
    on(section, 'focusin', popup.prefetch, { once: true });

    on(section, 'click', (e: MouseEvent) => {
        const target = e.target as HTMLElement;

        if (target.closest('.bubble-close-btn')) {
            e.stopPropagation();
            popup.close();
            return;
        }
        if (target.closest('.white-talk-bubble')) return;

        const header = target.closest<HTMLElement>(headerSelector);
        const group = header?.closest<HTMLElement>(groupSelector);
        if (header && group) {
            e.stopPropagation();
            const wasExpanded = group.classList.contains('is-expanded');
            if (!wasExpanded) reveal(group);
            collapse();
            if (!wasExpanded) {
                group.classList.add('is-expanded');
                header.setAttribute('aria-expanded', 'true');
                section.dispatchEvent(new Event(ACCORDION_OPEN_EVENT, { bubbles: true }));
            }
            return;
        }

        const item = target.closest<HTMLElement>(itemSelector);
        if (item) {
            e.stopPropagation();
            popup.toggle(item);
        }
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

    // Only the desktop panel scrolls by itself
    const panel = section.closest<HTMLElement>('.left-panel');
    panel?.addEventListener(
        'scroll',
        () => {
            // Our own reveal scroll must not close what it just revealed
            if (isAutoScrolling()) return;
            const open = popup.openSpan();
            if (open && isOutOfPanel(panel, open)) popup.close();

            // At the very bottom the list can still be partly in view, so it would not fold by itself
            const { scrollTop, clientHeight, scrollHeight } = panel;
            if (closeAtBottom && scrollTop > 0 && scrollTop + clientHeight >= scrollHeight - 2) collapse();
        },
        { passive: true }
    );

    closeOncePassed(section, popup.openSpan, popup.close);
    foldOncePassed(section, () => qs(`${groupSelector}.is-expanded`, section) !== null, collapse);
}

import { qs, qsa, on, isTwoPanel } from '../utils/dom';
import { closeOncePassed, foldOncePassed, reveal } from '../utils/scroll';
import type { Popup } from './popup';

interface AccordionOptions {
    section: HTMLElement;
    groupSelector: string;
    headerSelector: string;
    itemSelector: string;
    popup: Popup;
}

/**
 * A list of collapsible groups, one open at a time, whose items open a popup.
 * Closes on Escape, when scrolled past or to the very end, and on desktop also on outside clicks.
 */
export function initAccordion({ section, groupSelector, headerSelector, itemSelector, popup }: AccordionOptions): void {
    const collapse = (): void => {
        popup.close();
        qsa(`${groupSelector}.is-expanded`, section).forEach(group => {
            group.classList.remove('is-expanded');
            qs(headerSelector, group)?.setAttribute('aria-expanded', 'false');
        });
    };

    // The items sit in closed groups, so the texts have time to arrive between entering the section and opening one
    on(section, 'pointerenter', popup.prefetch, { once: true });
    on(section, 'focusin', popup.prefetch, { once: true });

    on(section, 'click', (e: MouseEvent) => {
        const target = e.target as HTMLElement;

        if (target.closest('.bubble-close-btn')) {
            popup.close();
            return;
        }
        if (target.closest('.white-talk-bubble')) return;

        const header = target.closest<HTMLElement>(headerSelector);
        const group = header?.closest<HTMLElement>(groupSelector);
        if (header && group) {
            const wasExpanded = group.classList.contains('is-expanded');
            if (!wasExpanded) reveal(group, { toggles: [group, ...qsa(`${groupSelector}.is-expanded`, section)] });
            collapse();
            if (!wasExpanded) {
                group.classList.add('is-expanded');
                header.setAttribute('aria-expanded', 'true');
            }
            return;
        }

        const item = target.closest<HTMLElement>(itemSelector);
        if (item) popup.toggle(item);
    });

    on(document, 'click', (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (!section.contains(target)) {
            // On one column the lists are long, and closing one would move what the visitor went on to
            if (isTwoPanel()) collapse();
            else popup.close();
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

    closeOncePassed(section, popup.openSpan, popup.close);
    foldOncePassed(section, () => qs(`${groupSelector}.is-expanded`, section) !== null, collapse, true);
}

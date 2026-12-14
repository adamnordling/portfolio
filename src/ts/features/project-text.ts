import { on, qs, qsa } from '../utils/dom';
import { onScrolledOut } from './accordion';

/** On desktop, a pointer this far from an open card means it is no longer being read. */
const LEAVE_DISTANCE = 500;

/** Scrolls back to the title if it is above the screen, so the text is read from its start. */
function revealTitle(card: HTMLElement): void {
    const title = qs('h3', card);
    if (window.innerWidth > 1250 || !title || title.getBoundingClientRect().top >= 0) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    title.scrollIntoView({ block: 'start', behavior: still ? 'instant' : 'smooth' });
}

/** "Read more" on the project cards. */
export function initProjectText(): void {
    qsa('.app-card').forEach(card => {
        const clamp = qs('.desc-clamp', card);
        const paragraph = qs('p', card);
        const button = qs('.desc-hint', card);
        const text = qs('.app-text', card);
        if (!clamp || !paragraph || !button || !text) return;

        const setExpanded = (expanded: boolean): void => {
            card.classList.toggle('is-expanded', expanded);
            button.setAttribute('aria-expanded', String(expanded));
        };

        const measure = (): void => {
            clamp.style.setProperty('--desc-height', `${paragraph.offsetHeight.toString()}px`);
            // Without a layout (filtered out, or not yet rendered) there is nothing to compare
            if (!card.classList.contains('is-expanded') && clamp.clientHeight > 0) {
                card.classList.toggle('fits', paragraph.offsetHeight <= clamp.clientHeight + 1);
            }
        };

        // The paragraph changes height with the width, language and font
        new ResizeObserver(measure).observe(paragraph);
        on(clamp, 'transitionend', measure);

        const toggle = (): void => {
            setExpanded(!card.classList.contains('is-expanded'));
            revealTitle(card);
        };

        // Anywhere from the title to "Read more" works. Selecting text must not fold it
        on(text, 'click', (e: MouseEvent) => {
            if (card.classList.contains('fits')) return;
            if (button.contains(e.target as Node) || !window.getSelection()?.toString()) toggle();
        });

        // Close once scrolled out of view, in either direction, like the bio
        onScrolledOut(card, () => {
            setExpanded(false);
        });

        on(document, 'click', (e: MouseEvent) => {
            if (window.innerWidth > 1250 && !card.contains(e.target as Node)) setExpanded(false);
        });

        on(
            document,
            'mousemove',
            (e: MouseEvent) => {
                if (window.innerWidth <= 1250 || !card.classList.contains('is-expanded')) return;

                const { left, right, top, bottom } = card.getBoundingClientRect();
                const dx = Math.max(left - e.clientX, 0, e.clientX - right);
                const dy = Math.max(top - e.clientY, 0, e.clientY - bottom);
                if (Math.hypot(dx, dy) > LEAVE_DISTANCE) setExpanded(false);
            },
            { passive: true }
        );
    });
}

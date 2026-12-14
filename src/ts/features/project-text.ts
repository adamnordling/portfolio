import { on, qs, qsa } from '../utils/dom';

/** "Read more" on the project cards. */
export function initProjectText(): void {
    qsa('.app-card').forEach(card => {
        const clamp = qs('.desc-clamp', card);
        const paragraph = qs('p', card);
        const button = qs('.desc-hint', card);
        if (!clamp || !paragraph || !button) return;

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

        on(button, 'click', () => {
            const expanded = card.classList.toggle('is-expanded');
            button.setAttribute('aria-expanded', String(expanded));
        });
    });
}

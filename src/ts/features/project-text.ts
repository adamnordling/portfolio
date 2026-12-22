import { on, qs, qsa, isTwoPanel, onScrolledOut, scrollBehavior, scrollIntoView } from '../utils/dom';

/** Matches the description's 450ms expand transition, so the final height can be measured. */
const EXPAND_SETTLE_MS = 460;

/** On desktop, a pointer this far from an open card means it is no longer being read. */
const LEAVE_DISTANCE = 500;

/** Scrolls back to the title if it is above the screen, so the text is read from its start. */
function revealTitle(card: HTMLElement): void {
    const title = qs('h3', card);
    if (isTwoPanel() || !title || title.getBoundingClientRect().top >= 0) return;

    title.scrollIntoView({ block: 'start', behavior: scrollBehavior() });
}

/** "Read more" on the project cards. */
export function initProjectText(): void {
    const cards: { card: HTMLElement; setExpanded: (expanded: boolean) => void }[] = [];
    const grid = qs('.apps-grid');
    let releaseTimer: ReturnType<typeof setTimeout> | undefined;

    /** Cards in a row share its height. While one is open or folding they keep what they had, or their buttons jump. */
    const holdHeights = (): void => {
        clearTimeout(releaseTimer);
        if (!grid || grid.classList.contains('is-held')) return;
        const heights = cards.map(({ card }) => card.getBoundingClientRect().height);
        cards.forEach(({ card }, index) => {
            card.style.minHeight = `${(heights[index] ?? 0).toString()}px`;
        });
        grid.classList.add('is-held');
    };

    /** Waits for the fold to finish: until then the row is still as tall as the open card. */
    const releaseHeights = (): void => {
        clearTimeout(releaseTimer);
        releaseTimer = setTimeout(() => {
            if (cards.some(({ card }) => card.classList.contains('is-expanded'))) return;
            grid?.classList.remove('is-held');
            cards.forEach(({ card }) => {
                card.style.minHeight = '';
            });
        }, EXPAND_SETTLE_MS);
    };

    qsa('.app-card').forEach(card => {
        const clamp = qs('.desc-clamp', card);
        const paragraph = qs('p', card);
        const button = qs('.desc-hint', card);
        const text = qs('.app-text', card);
        if (!clamp || !paragraph || !button || !text) return;

        const setExpanded = (expanded: boolean): void => {
            if (card.classList.contains('is-expanded') === expanded) return;
            if (expanded) holdHeights();
            else releaseHeights();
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
            const expanded = !card.classList.contains('is-expanded');
            setExpanded(expanded);
            if (!expanded) {
                revealTitle(card);
                return;
            }
            setTimeout(() => {
                scrollIntoView(card, { pinTop: true });
            }, EXPAND_SETTLE_MS);
        };

        // Anywhere from the title to "Read more" works
        on(text, 'click', (e: MouseEvent) => {
            if (card.classList.contains('fits')) return;
            const isOpen = card.classList.contains('is-expanded');
            // Only the open text can be selected, and doing so must not fold it. The button always works
            if (isOpen && !button.contains(e.target as Node) && window.getSelection()?.toString()) return;
            toggle();
        });

        // Close once scrolled out of view, in either direction, like the bio
        onScrolledOut(card, () => {
            setExpanded(false);
        });

        cards.push({ card, setExpanded });
    });

    // One pair of document listeners serves every card
    on(document, 'click', (e: MouseEvent) => {
        if (!isTwoPanel()) return;
        for (const { card, setExpanded } of cards) {
            if (!card.contains(e.target as Node)) setExpanded(false);
        }
    });

    on(
        document,
        'mousemove',
        (e: MouseEvent) => {
            if (!isTwoPanel()) return;
            for (const { card, setExpanded } of cards) {
                if (!card.classList.contains('is-expanded')) continue;

                const { left, right, top, bottom } = card.getBoundingClientRect();
                const dx = Math.max(left - e.clientX, 0, e.clientX - right);
                const dy = Math.max(top - e.clientY, 0, e.clientY - bottom);
                if (Math.hypot(dx, dy) > LEAVE_DISTANCE) setExpanded(false);
            }
        },
        { passive: true }
    );
}

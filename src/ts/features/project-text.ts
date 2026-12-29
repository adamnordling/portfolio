import { on, qs, qsa, isTwoPanel } from '../utils/dom';
import { canFoldInView, foldOncePassed, reveal, type Span } from '../utils/scroll';

/** Matches the description's 450ms expand transition. */
const EXPAND_SETTLE_MS = 460;

/** On desktop, a pointer this far from an open card means it is no longer being read. */
const LEAVE_DISTANCE = 500;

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

    /** When the place below a card is empty, as beside a last odd one, it opens into that. */
    const useRoomBelow = (card: HTMLElement): void => {
        // Cards that are filtered out have no height
        const lower = cards.filter(other => other.card.offsetHeight > 0 && other.card.offsetTop > card.offsetTop);
        const hasRoom = lower.length > 0 && lower.every(other => other.card.offsetLeft !== card.offsetLeft);
        card.classList.toggle('has-room-below', hasRoom);
    };

    const releaseHeights = (): void => {
        clearTimeout(releaseTimer);
        if (cards.some(({ card }) => card.classList.contains('is-expanded'))) return;
        grid?.classList.remove('is-held');
        cards.forEach(({ card }) => {
            card.style.minHeight = '';
            card.classList.remove('has-room-below');
        });
    };

    /** Until the fold has finished, the row is still as tall as the open card. */
    const releaseAfterFold = (): void => {
        clearTimeout(releaseTimer);
        releaseTimer = setTimeout(releaseHeights, EXPAND_SETTLE_MS);
    };

    qsa('.app-card').forEach(card => {
        const clamp = qs('.desc-clamp', card);
        const paragraph = qs('p', card);
        const button = qs('.desc-hint', card);
        const text = qs('.app-text', card);
        if (!clamp || !paragraph || !button || !text) return;

        const setExpanded = (expanded: boolean): void => {
            if (card.classList.contains('is-expanded') === expanded) return;
            if (expanded) {
                holdHeights();
                useRoomBelow(card);
            } else {
                releaseAfterFold();
            }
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

        const textSpan = (): Span => text.getBoundingClientRect();
        /** The whole card if the screen has room for it, or else from the title on. */
        const readableSpan = (): Span => {
            const whole = card.getBoundingClientRect();
            return whole.height < window.innerHeight ? whole : textSpan();
        };

        const toggle = (): void => {
            const expanded = !card.classList.contains('is-expanded');
            if (expanded) reveal(card, { toggles: [card], spanOf: readableSpan });
            // On phones the title can be above the screen when the text folds
            else if (!isTwoPanel()) reveal(card, { toggles: [card], spanOf: textSpan });
            setExpanded(expanded);
        };

        // Anywhere from the title to "Read more" works
        on(text, 'click', (e: MouseEvent) => {
            if (card.classList.contains('fits')) return;
            const isOpen = card.classList.contains('is-expanded');
            // Only the open text can be selected, and doing so must not fold it. The button always works
            if (isOpen && !button.contains(e.target as Node) && window.getSelection()?.toString()) return;
            toggle();
        });

        foldOncePassed(
            card,
            () => card.classList.contains('is-expanded'),
            () => {
                setExpanded(false);
                // There is no transition to wait for
                releaseHeights();
                measure();
            }
        );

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
                if (Math.hypot(dx, dy) > LEAVE_DISTANCE && canFoldInView(card)) setExpanded(false);
            }
        },
        { passive: true }
    );
}

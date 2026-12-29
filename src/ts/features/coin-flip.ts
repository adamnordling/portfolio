import { qs, on, prefersReducedMotion, restingRect } from '../utils/dom';
import { reveal } from '../utils/scroll';

/** A click on the portrait flips it like a coin, and brings it into view if it is partly scrolled past. */
export function initCoinFlip(): void {
    const coin = qs('.profile-card-container');
    if (!coin) return;

    // On the card, as that is round: the corners outside the photo do nothing
    on(qs('.profile-card-inner'), 'click', () => {
        if (prefersReducedMotion()) return;
        reveal(coin, { spanOf: () => restingRect(coin) });
        coin.classList.add('is-spinning');
    });
    on(coin, 'animationend', () => {
        coin.classList.remove('is-spinning');
    });
}

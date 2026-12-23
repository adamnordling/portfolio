import { qs, on, prefersReducedMotion } from '../utils/dom';

/** A click on the portrait flips it like a coin. */
export function initCoinFlip(): void {
    const coin = qs('.profile-card-container');

    // On the card, as that is round: the corners outside the photo do nothing
    on(qs('.profile-card-inner'), 'click', () => {
        if (!prefersReducedMotion()) coin?.classList.add('is-spinning');
    });
    on(coin, 'animationend', () => {
        coin?.classList.remove('is-spinning');
    });
}

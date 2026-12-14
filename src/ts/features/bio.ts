import { qs, on } from '../utils/dom';
import { onScrolledOut } from './accordion';

function setExpanded(bioCard: HTMLElement, expanded: boolean): void {
    bioCard.classList.toggle('is-expanded', expanded);
    qs('.bio-hint', bioCard)?.setAttribute('aria-expanded', String(expanded));

    const hintEn = qs('.bio-hint-text [lang="en"]', bioCard);
    const hintSv = qs('.bio-hint-text [lang="sv"]', bioCard);
    if (hintEn) hintEn.textContent = expanded ? 'Read less' : 'Read more';
    if (hintSv) hintSv.textContent = expanded ? 'Läs mindre' : 'Läs mer';
}

export function initBio(): void {
    const bioCard = qs('#bio-card');
    if (!bioCard) return;

    // Clicks on the hint button bubble up here, so keyboard and pointer share one path
    on(bioCard, 'click', () => {
        if (window.getSelection()?.toString()) return;
        setExpanded(bioCard, !bioCard.classList.contains('is-expanded'));
    });

    // Collapse once it has been scrolled past, not when it is still below the screen
    onScrolledOut(bioCard, entry => {
        if (entry.boundingClientRect.top < window.innerHeight / 2 && bioCard.classList.contains('is-expanded')) {
            setExpanded(bioCard, false);
        }
    });
}

import { qs, on, onScrolledOut, scrollIntoView } from '../utils/dom';

/** Matches the bio's 450ms expand transition, so the final height can be measured. */
const EXPAND_SETTLE_MS = 460;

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
    on(bioCard, 'click', (e: MouseEvent) => {
        const expanded = !bioCard.classList.contains('is-expanded');
        const onButton = (e.target as Element).closest('.bio-hint') !== null;
        // Only the open text can be selected, and doing so must not fold it. The button always works
        if (!expanded && !onButton && window.getSelection()?.toString()) return;
        setExpanded(bioCard, expanded);
        if (expanded) {
            setTimeout(() => {
                scrollIntoView(bioCard);
            }, EXPAND_SETTLE_MS);
        }
    });

    // Collapse once scrolled out of view, in either direction
    onScrolledOut(bioCard, () => {
        if (bioCard.classList.contains('is-expanded')) {
            setExpanded(bioCard, false);
        }
    });
}

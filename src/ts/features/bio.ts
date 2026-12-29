import { qs, on, isTwoPanel } from '../utils/dom';
import { foldOncePassed, reveal } from '../utils/scroll';

function setExpanded(bioCard: HTMLElement, expanded: boolean): void {
    bioCard.classList.toggle('is-expanded', expanded);
    qs('.bio-hint', bioCard)?.setAttribute('aria-expanded', String(expanded));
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
        // On phones its start can be above the screen when it folds
        if (expanded || !isTwoPanel()) reveal(bioCard, { toggles: [bioCard] });
        setExpanded(bioCard, expanded);
    });

    on(document, 'click', (e: MouseEvent) => {
        if (isTwoPanel() && !bioCard.contains(e.target as Node)) setExpanded(bioCard, false);
    });

    foldOncePassed(
        bioCard,
        () => bioCard.classList.contains('is-expanded'),
        () => {
            setExpanded(bioCard, false);
        }
    );
}

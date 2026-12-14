import { qs, qsa, on, prefersReducedMotion } from '../utils/dom';

export function initProjectFilter(): void {
    const filterDropdown = qs('.filter-dropdown');
    const filterButtons = qsa('.filter-btn');
    const searchInput = qs('#project-search-input') as HTMLInputElement | null;
    const cards = qsa('.app-card');

    const applyFilters = (): void => {
        const query = searchInput?.value.toLowerCase().trim() ?? '';
        const activeFilter = qs('.filter-btn.active')?.getAttribute('data-filter') ?? 'all';

        cards.forEach(card => {
            const category = card.getAttribute('data-category') ?? '';
            const title = card.querySelector('h3')?.textContent.toLowerCase() ?? '';
            const matchesCategory = activeFilter === 'all' || category === activeFilter;
            const matchesQuery = query === '' || title.includes(query);

            card.style.display = matchesCategory && matchesQuery ? 'flex' : 'none';
        });

        const emptyMessage = qs('.no-projects');
        if (emptyMessage) emptyMessage.hidden = cards.some(card => card.style.display !== 'none');
    };

    // 2. Search input filtering
    if (searchInput) {
        on(searchInput, 'input', applyFilters);
    }

    // 3. Category button selection
    if (filterButtons.length > 0) {
        filterButtons.forEach(button => {
            on(button, 'click', (e: MouseEvent) => {
                filterButtons.forEach(btn => {
                    btn.classList.remove('active');
                    btn.setAttribute('aria-pressed', 'false');
                });
                button.classList.add('active');
                button.setAttribute('aria-pressed', 'true');

                // The trigger shows the same label as the chosen button, in both languages
                const filterSelected = qs('.filter-selected');
                const label = qs('span', button);
                if (filterSelected && label) filterSelected.innerHTML = label.innerHTML;

                // Chosen by keyboard: carry focus on to the first project, once it is showing
                const update = (): void => {
                    applyFilters();
                    if (e.detail === 0) cards.find(card => card.style.display !== 'none')?.focus();
                };

                if ('startViewTransition' in document && !prefersReducedMotion()) {
                    document.startViewTransition(update);
                } else {
                    update();
                }

                filterDropdown?.classList.remove('menu-open');
                qs('#active-filter-label')?.setAttribute('aria-expanded', 'false');
            });
        });
    }

    updateCategoryCounts();
}

function updateCategoryCounts(): void {
    const allCards = qsa('.app-card');
    const filterBtns = qsa('.filter-btn');

    filterBtns.forEach(btn => {
        const category = btn.getAttribute('data-filter') ?? 'all';
        const countSpan = qs('.filter-count', btn);
        if (!countSpan) return;

        const count = category === 'all' ? allCards.length : qsa(`.app-card[data-category="${category}"]`).length;
        countSpan.textContent = `(${count.toString()})`;
    });
}

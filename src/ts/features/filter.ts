import { qs, qsa, on, closeMenus, crossfade } from '../utils/dom';

export function initProjectFilter(): void {
    const filterButtons = qsa('.filter-btn');
    const searchInput = qs('#project-search-input') as HTMLInputElement | null;
    const searchToggle = qs('.search-toggle');
    const cards = qsa('.app-card');

    const applyFilters = (): void => {
        const query = searchInput?.value.toLowerCase().trim() ?? '';
        const activeFilter = qs('.filter-btn.active')?.getAttribute('data-filter') ?? 'all';

        cards.forEach(card => {
            const category = card.getAttribute('data-category') ?? '';
            // Not the description: it mentions too much that the project is not about
            const searchable = qsa('h3, .app-tech', card).map(el => el.textContent.toLowerCase());
            const matchesCategory = activeFilter === 'all' || category === activeFilter;
            const matchesQuery = query === '' || searchable.some(text => text.includes(query));

            card.style.display = matchesCategory && matchesQuery ? 'flex' : 'none';
        });

        const emptyMessage = qs('.no-projects');
        if (emptyMessage) emptyMessage.hidden = cards.some(card => card.style.display !== 'none');
    };

    // 2. Search input filtering. The field slides out of its icon, and closing it clears the search
    if (searchInput && searchToggle) {
        const setSearchOpen = (open: boolean): void => {
            if (searchInput.inert !== open) return;
            searchInput.inert = !open;
            searchInput.parentElement?.classList.toggle('is-open', open);
            searchToggle.setAttribute('aria-expanded', String(open));
            if (open) {
                searchInput.focus();
                return;
            }
            searchInput.blur();
            if (searchInput.value === '') return;
            searchInput.value = '';
            applyFilters();
        };

        on(searchInput, 'input', applyFilters);
        // Leaving it empty closes it
        on(searchInput, 'blur', () => {
            if (searchInput.value === '') setSearchOpen(false);
        });
        on(searchInput, 'keydown', (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            searchToggle.focus();
            setSearchOpen(false);
        });
        // Keeps the focus in the field, or it would close before the click and open again
        on(searchToggle, 'mousedown', e => {
            e.preventDefault();
        });
        on(searchToggle, 'click', () => {
            setSearchOpen(searchInput.inert);
        });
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
                crossfade(() => {
                    applyFilters();
                    if (e.detail === 0) cards.find(card => card.style.display !== 'none')?.focus();
                });
            });
        });
    }

    initFilterMenu();
    updateCategoryCounts();
}

function initFilterMenu(): void {
    const trigger = qs('#active-filter-label');
    const dropdown = qs('#projects-filter');
    if (!trigger || !dropdown) return;

    on(trigger, 'click', () => {
        const isOpen = dropdown.classList.toggle('menu-open');
        trigger.setAttribute('aria-expanded', String(isOpen));
    });

    // Tabbing out of the menu closes it
    on(dropdown, 'focusout', (e: FocusEvent) => {
        if (e.relatedTarget && !dropdown.contains(e.relatedTarget as Node)) closeMenus();
    });

    // So does any click, also on a category. The button's own has just opened or closed it
    on(document, 'click', (e: MouseEvent) => {
        if (!trigger.contains(e.target as Node)) closeMenus();
    });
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

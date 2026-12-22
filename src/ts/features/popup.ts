import { currentLanguage, type Language } from '../core/i18n';
import { isScrolledOut, qs, scrollIntoView } from '../utils/dom';

interface PopupOptions<T> {
    /** Fetches the texts, which are kept out of the first download. */
    load: () => Promise<Record<string, T | undefined>>;
    /** Attribute on the item that holds its key in `data`. */
    keyAttribute: string;
    render: (entry: T, lang: Language) => string;
}

export interface Popup {
    /** Fetches the texts ahead of time, so the first click opens at once. */
    prefetch: () => void;
    /** Opens the item's bubble, or closes it if it is open. */
    toggle: (item: HTMLElement) => void;
    close: () => void;
    /** Closes only once the open bubble and its item have scrolled out of view. */
    closeIfHidden: () => void;
}

/** One speech bubble shared by many items: it moves to whichever item is open. */
export function createPopup<T>({ load, keyAttribute, render }: PopupOptions<T>): Popup {
    const bubble = document.createElement('div');
    bubble.className = 'white-talk-bubble dynamic-bubble';
    let activeItem: HTMLElement | null = null;
    /** Clicked, but its text has not arrived yet. */
    let pendingItem: HTMLElement | null = null;
    let data: Record<string, T | undefined> | null = null;
    let request: Promise<void> | null = null;

    const fetchData = (): Promise<void> =>
        (request ??= load().then(
            entries => {
                data = entries;
            },
            (err: unknown) => {
                request = null; // The next click tries again
                console.warn('Popup text failed to load:', err);
            }
        ));

    const setOpen = (item: HTMLElement, open: boolean): void => {
        item.classList.toggle('has-bubble-open', open);
        item.classList.toggle('is-selected', open);
        qs('.item-trigger', item)?.setAttribute('aria-expanded', String(open));
    };

    const show = (item: HTMLElement): void => {
        const entry = data?.[item.getAttribute(keyAttribute) ?? ''];
        if (!entry) return;

        bubble.innerHTML = render(entry, currentLanguage());
        item.appendChild(bubble);
        setOpen(item, true);
        activeItem = item;
    };

    const close = (): void => {
        pendingItem = null;
        if (!activeItem) return;
        // Removing the focused close button would drop keyboard users back to the top of the page
        if (bubble.contains(document.activeElement)) qs('.item-trigger', activeItem)?.focus();
        setOpen(activeItem, false);
        bubble.remove();
        activeItem = null;
    };

    /** Also scrolls so the bubble, which sits above its item, is fully visible. */
    const showAndReveal = (item: HTMLElement): void => {
        show(item);
        requestAnimationFrame(() => {
            const itemRect = item.getBoundingClientRect();
            const bubbleRect = bubble.getBoundingClientRect();
            scrollIntoView(item, {
                rect: {
                    top: Math.min(itemRect.top, bubbleRect.top),
                    bottom: Math.max(itemRect.bottom, bubbleRect.bottom)
                }
            });
        });
    };

    window.addEventListener('site:languagechange', () => {
        if (activeItem) show(activeItem);
    });

    return {
        prefetch: (): void => {
            void fetchData();
        },
        close,
        closeIfHidden: (): void => {
            if (!activeItem) return;
            const itemRect = activeItem.getBoundingClientRect();
            const bubbleRect = bubble.getBoundingClientRect();
            if (isScrolledOut(activeItem, { top: Math.min(itemRect.top, bubbleRect.top), bottom: itemRect.bottom }))
                close();
        },
        toggle: (item: HTMLElement): void => {
            const wasOpen = item === activeItem || item === pendingItem;
            close();
            if (wasOpen) return;
            if (data) {
                showAndReveal(item);
                return;
            }
            pendingItem = item;
            void fetchData().then(() => {
                // Unless something else was clicked or closed while waiting
                if (pendingItem !== item) return;
                pendingItem = null;
                if (data) showAndReveal(item);
            });
        }
    };
}

import { currentLanguage, type Language } from '../core/i18n';
import { isScrolledOut, qs, scrollIntoView, whenIdle } from '../utils/dom';

interface PopupOptions<T> {
    /** Fetches the texts, which are kept out of the first download. */
    load: () => Promise<Record<string, T | undefined>>;
    /** Attribute on the item that holds its key in `data`. */
    keyAttribute: string;
    render: (entry: T, lang: Language) => string;
    onToggle?: (item: HTMLElement, open: boolean) => void;
}

export interface Popup {
    /** A click: opens and keeps it open, or closes the one already kept. */
    toggle: (item: HTMLElement) => void;
    /** Hover: shows it until the pointer leaves, unless another is kept open. */
    preview: (item: HTMLElement) => void;
    endPreview: () => void;
    /** Keeps a previewed bubble open. */
    pin: () => void;
    close: () => void;
    /** Closes only once the open bubble and its item have scrolled out of view. */
    closeIfHidden: () => void;
}

/** One speech bubble shared by many items: it moves to whichever item is open. */
export function createPopup<T>({ load, keyAttribute, render, onToggle }: PopupOptions<T>): Popup {
    const bubble = document.createElement('div');
    bubble.className = 'white-talk-bubble dynamic-bubble';
    let activeItem: HTMLElement | null = null;
    /** Clicked, but its text has not arrived yet. */
    let pendingItem: HTMLElement | null = null;
    /** Opened by a click, so moving the pointer away leaves it. */
    let pinned = false;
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
        onToggle?.(item, open);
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
        pinned = false;
        if (!activeItem) return;
        // Removing the focused close button would drop keyboard users back to the top of the page
        if (bubble.contains(document.activeElement)) qs('.item-trigger', activeItem)?.focus();
        setOpen(activeItem, false);
        bubble.remove();
        activeItem = null;
    };

    /** Opens by a click: also scrolls so the bubble, which sits above its item, is fully visible. */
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

    // Fetched ahead of time, so the first click opens at once
    whenIdle(() => {
        void fetchData();
    });

    return {
        close,
        closeIfHidden: (): void => {
            if (!activeItem) return;
            const itemRect = activeItem.getBoundingClientRect();
            const bubbleRect = bubble.getBoundingClientRect();
            if (isScrolledOut(activeItem, { top: Math.min(itemRect.top, bubbleRect.top), bottom: itemRect.bottom }))
                close();
        },
        preview: (item: HTMLElement): void => {
            if (pinned || pendingItem || item === activeItem) return;
            close();
            show(item);
        },
        endPreview: (): void => {
            if (!pinned && !pendingItem) close();
        },
        pin: (): void => {
            pinned = activeItem !== null;
        },
        toggle: (item: HTMLElement): void => {
            if (item === activeItem && !pinned) {
                pinned = true;
                return;
            }
            const wasOpen = item === activeItem || item === pendingItem;
            close();
            if (wasOpen) return;
            pinned = true;
            if (data) {
                showAndReveal(item);
                return;
            }
            pendingItem = item;
            void fetchData().then(() => {
                // Unless something else was clicked or closed while waiting
                if (pendingItem !== item) return;
                pendingItem = null;
                // A failed load opened nothing, so hovering must preview again
                if (!data) {
                    pinned = false;
                    return;
                }
                showAndReveal(item);
            });
        }
    };
}

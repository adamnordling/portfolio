import { currentLanguage, type Language } from '../core/i18n';
import { qs } from '../utils/dom';
import { reveal, type Span } from '../utils/scroll';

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
    /** From the top of the open bubble to the bottom of its item. Null while closed. */
    openSpan: () => Span | null;
}

/** Matches `bubble-out` in bubble.css. */
const LEAVE_MS = 150;

/** One speech bubble shared by many items: it moves to whichever item is open. */
export function createPopup<T>({ load, keyAttribute, render }: PopupOptions<T>): Popup {
    const bubble = document.createElement('div');
    bubble.className = 'white-talk-bubble dynamic-bubble';
    let activeItem: HTMLElement | null = null;
    /** Clicked, but its text has not arrived yet. */
    let pendingItem: HTMLElement | null = null;
    /** Closed, but its bubble is still fading out. */
    let leavingItem: HTMLElement | null = null;
    let leaveTimer: ReturnType<typeof setTimeout> | undefined;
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
        item.classList.toggle('is-selected', open);
        qs('.item-trigger', item)?.setAttribute('aria-expanded', String(open));
    };

    const finishLeaving = (): void => {
        if (!leavingItem) return;
        clearTimeout(leaveTimer);
        leavingItem.classList.remove('has-bubble-open');
        leavingItem = null;
        bubble.remove();
        bubble.classList.remove('is-leaving');
    };

    const show = (item: HTMLElement): void => {
        const entry = data?.[item.getAttribute(keyAttribute) ?? ''];
        if (!entry) return;

        finishLeaving();
        bubble.innerHTML = render(entry, currentLanguage());
        // Adding it again would restart its animation when only the language changes
        if (bubble.parentElement !== item) item.appendChild(bubble);
        item.classList.add('has-bubble-open');
        setOpen(item, true);
        activeItem = item;
    };

    const close = (): void => {
        pendingItem = null;
        if (!activeItem) return;
        // Removing the focused close button would drop keyboard users back to the top of the page.
        // Without scrolling there: it also closes by itself once scrolled past
        if (bubble.contains(document.activeElement)) {
            qs('.item-trigger', activeItem)?.focus({ preventScroll: true });
        }
        setOpen(activeItem, false);
        // `has-bubble-open` stays until it has faded out, as it keeps the bubble above its neighbours
        bubble.classList.add('is-leaving');
        leavingItem = activeItem;
        activeItem = null;
        leaveTimer = setTimeout(finishLeaving, LEAVE_MS);
    };

    // On touch screens a tap anywhere on the bubble closes it. With a mouse, people click and select text there
    bubble.addEventListener('click', e => {
        if (!window.matchMedia('(pointer: coarse)').matches) return;
        if ((e.target as Element).closest('a') || window.getSelection()?.toString()) return;
        close();
    });

    /** Also scrolls so the bubble, which sits above its item, is fully visible. */
    const showAndReveal = (item: HTMLElement): void => {
        show(item);
        if (activeItem !== item) return;

        // By its height above the item, which stays the same if it is closed on the way.
        // Not measured on screen, where it is still growing
        const rise = -bubble.offsetTop;
        const spanOf = (): Span => {
            const { top, bottom } = item.getBoundingClientRect();
            return { top: top - rise, bottom };
        };
        reveal(item, { spanOf });
    };

    window.addEventListener('site:languagechange', () => {
        if (activeItem) show(activeItem);
    });

    return {
        prefetch: (): void => {
            void fetchData();
        },
        close,
        openSpan: (): Span | null =>
            activeItem && {
                top: bubble.getBoundingClientRect().top,
                bottom: activeItem.getBoundingClientRect().bottom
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

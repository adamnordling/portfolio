import { qs } from '../utils/dom';

export type Lang = 'en' | 'sv';

interface PopupOptions<T> {
    data: Record<string, T | undefined>;
    /** Attribute on the item that holds its key in `data`. */
    keyAttribute: string;
    render: (entry: T, lang: Lang) => string;
    onToggle?: (item: HTMLElement, open: boolean) => void;
}

export interface Popup {
    toggle: (item: HTMLElement) => void;
    close: () => void;
    isOpen: () => boolean;
}

/** One speech bubble shared by many items: it moves to whichever item is open. */
export function createPopup<T>({ data, keyAttribute, render, onToggle }: PopupOptions<T>): Popup {
    const bubble = document.createElement('div');
    bubble.className = 'white-talk-bubble dynamic-bubble';
    let activeItem: HTMLElement | null = null;

    const setOpen = (item: HTMLElement, open: boolean): void => {
        item.classList.toggle('has-bubble-open', open);
        item.classList.toggle('is-selected', open);
        qs('.item-trigger', item)?.setAttribute('aria-expanded', String(open));
        onToggle?.(item, open);
    };

    const show = (item: HTMLElement): void => {
        const entry = data[item.getAttribute(keyAttribute) ?? ''];
        if (!entry) return;

        bubble.innerHTML = render(entry, document.documentElement.lang === 'sv' ? 'sv' : 'en');
        item.appendChild(bubble);
        setOpen(item, true);
        activeItem = item;
    };

    const close = (): void => {
        if (!activeItem) return;
        // Removing the focused close button would drop keyboard users back to the top of the page
        if (bubble.contains(document.activeElement)) qs('.item-trigger', activeItem)?.focus();
        setOpen(activeItem, false);
        bubble.remove();
        activeItem = null;
    };

    window.addEventListener('site:languagechange', () => {
        if (activeItem) show(activeItem);
    });

    return {
        close,
        isOpen: () => activeItem !== null,
        toggle: item => {
            const wasOpen = item === activeItem;
            close();
            if (!wasOpen) show(item);
        }
    };
}

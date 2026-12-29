export function qs(selector: string, parent: ParentNode = document): HTMLElement | null {
    return parent.querySelector<HTMLElement>(selector);
}

export function qsa(selector: string, parent: ParentNode = document): HTMLElement[] {
    return Array.from(parent.querySelectorAll<HTMLElement>(selector));
}

export function on<K extends keyof DocumentEventMap>(
    element: Document,
    event: K,
    handler: (e: DocumentEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions
): void;
export function on<K extends keyof WindowEventMap>(
    element: Window,
    event: K,
    handler: (e: WindowEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions
): void;
export function on<K extends keyof HTMLElementEventMap>(
    element: HTMLElement | null,
    event: K,
    handler: (e: HTMLElementEventMap[K]) => void,
    options?: boolean | AddEventListenerOptions
): void;
export function on(
    element: EventTarget | null,
    event: string,
    handler: EventListenerOrEventListenerObject,
    options?: boolean | AddEventListenerOptions
): void {
    if (!element) return;
    element.addEventListener(event, handler, options);
}

/** Where an element sits in the window, without its own transforms: a spin would give another answer every frame. */
export function restingRect(element: HTMLElement): DOMRect {
    const parent = element.offsetParent?.getBoundingClientRect();
    const left = (parent?.left ?? 0) + element.offsetLeft;
    const top = (parent?.top ?? 0) + element.offsetTop;
    return new DOMRect(left, top, element.offsetWidth, element.offsetHeight);
}

/** Runs work that can wait until the page has settled. */
export function whenIdle(callback: () => void): void {
    if ('requestIdleCallback' in window) {
        window.requestIdleCallback(callback, { timeout: 1500 });
    } else {
        setTimeout(callback, 100);
    }
}

/** The side by side desktop layout. The stylesheets break at the same width. */
export function isTwoPanel(width = window.innerWidth): boolean {
    return width > 1250;
}

/** The visitor's choice with the header button, or else their system's setting. See core/theme.ts. */
export function prefersReducedMotion(): boolean {
    return document.documentElement.dataset.motion !== 'on';
}

/** For scripted scrolling: an explicit `smooth` would override the stylesheet. */
export function scrollBehavior(): ScrollBehavior {
    return prefersReducedMotion() ? 'instant' : 'smooth';
}

/** Makes a change to the page while the old look fades into the new one, or at once with animations off. */
export function crossfade(change: () => void): void {
    if ('startViewTransition' in document && !prefersReducedMotion()) {
        // Rejects when the next click cuts the fade short. The change is made all the same
        document.startViewTransition(change).ready.catch(() => undefined);
    } else {
        change();
    }
}

/** Closes the filter menu. */
export function closeMenus(): void {
    qsa('.menu-open').forEach(el => {
        el.classList.remove('menu-open');
        qs('[aria-expanded]', el)?.setAttribute('aria-expanded', 'false');
    });
}

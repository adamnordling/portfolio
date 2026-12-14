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

export function prefersReducedMotion(): boolean {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** For scripted scrolling: an explicit `smooth` would override the stylesheet. */
export function scrollBehavior(): ScrollBehavior {
    return prefersReducedMotion() ? 'instant' : 'smooth';
}

/** Runs when the element leaves view, whether the page or a desktop panel scrolls. */
export function onScrolledOut(element: HTMLElement, callback: (entry: IntersectionObserverEntry) => void): void {
    if (typeof IntersectionObserver === 'undefined') return;

    new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) callback(entry);
        });
    }).observe(element);
}

/** Closes the language, filter and portrait menus. */
export function closeMenus(): void {
    qsa('.menu-open, .profile-menu-open').forEach(el => {
        el.classList.remove('menu-open', 'profile-menu-open');
        qs('[aria-expanded]', el)?.setAttribute('aria-expanded', 'false');
    });
}

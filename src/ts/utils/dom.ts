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

/** The visitor's choice with the header button, or else their system's setting. See core/theme.ts. */
export function prefersReducedMotion(): boolean {
    return document.documentElement.dataset.motion !== 'on';
}

/** For scripted scrolling: an explicit `smooth` would override the stylesheet. */
export function scrollBehavior(): ScrollBehavior {
    return prefersReducedMotion() ? 'instant' : 'smooth';
}

/** Clearance for the fixed site header, and breathing room at the bottom edge. */
const VIEW_TOP_INSET = 72;
const VIEW_BOTTOM_INSET = 16;

/**
 * How far from the edges of what scrolls a rect counts as cropped (`topTolerance`, `bottomTolerance`),
 * and where it is placed when moved (`topInset`, `bottomInset`). The desktop panels fade out at their
 * edges and have more room, so they are less strict.
 */
const SINGLE_COLUMN = { topInset: VIEW_TOP_INSET, bottomInset: VIEW_BOTTOM_INSET, topTolerance: 8, bottomTolerance: 8 };
const PANEL = { topInset: 80, bottomInset: 40, topTolerance: 24, bottomTolerance: 0 };

/** Set while a scroll from `scrollIntoView` is under way, so scroll listeners do not mistake it for the user. */
let autoScrollUntil = 0;
const AUTO_SCROLL_MS = 900;

export function isAutoScrolling(): boolean {
    return performance.now() < autoScrollUntil;
}

/** What scrolls for an element: the page on one column, or the desktop panel it sits in. */
function scrollArea(element: HTMLElement): { panel: HTMLElement | null; view: { top: number; bottom: number } } | null {
    const panel = isTwoPanel() ? element.closest<HTMLElement>('.left-panel, #projects-view') : null;
    if (isTwoPanel() && !panel) return null;
    return { panel, view: panel?.getBoundingClientRect() ?? { top: 0, bottom: window.innerHeight } };
}

/** True once a rect has scrolled out of the usable part of its page or panel. */
export function isScrolledOut(element: HTMLElement, { top, bottom }: { top: number; bottom: number }): boolean {
    const area = scrollArea(element);
    if (!area) return false;
    const { topInset, bottomInset } = area.panel ? PANEL : SINGLE_COLUMN;
    return bottom < area.view.top + topInset || top > area.view.bottom - bottomInset;
}

/**
 * Scrolls only when the element, or `rect` if given, is cropped, and only as far as needed. That is the page
 * on one column, or the desktop panel the element sits in.
 * One taller than the view is moved only if its start is cropped or so far down that little of it shows,
 * or, with `pinTop`, whenever its end is cropped so the start (an image) stays fully in view.
 */
export function scrollIntoView(
    element: HTMLElement,
    {
        rect = element.getBoundingClientRect(),
        pinTop = false
    }: { rect?: { top: number; bottom: number }; pinTop?: boolean } = {}
): void {
    const area = scrollArea(element);
    if (!area) return;

    const { panel, view } = area;
    const { topInset, bottomInset, topTolerance, bottomTolerance } = panel ? PANEL : SINGLE_COLUMN;
    const top = rect.top - view.top;
    const bottom = rect.bottom - view.top;
    const height = view.bottom - view.top;
    const topCropped = top < topTolerance;
    const bottomCropped = bottom > height - bottomTolerance;
    let delta = 0;

    if (bottom - top <= height - topInset - bottomInset) {
        if (topCropped) delta = top - topInset;
        else if (bottomCropped) delta = bottom - (height - bottomInset);
    } else if (topCropped || top > height * 0.75 || (pinTop && bottomCropped)) {
        delta = top - topInset;
    }
    if (Math.abs(delta) < 1) return;

    autoScrollUntil = performance.now() + AUTO_SCROLL_MS;
    (panel ?? window).scrollBy({ top: delta, behavior: scrollBehavior() });
}

/** Runs when the element leaves view, whether the page or a desktop panel scrolls. Fires a little early, as it passes under the header. */
export function onScrolledOut(element: HTMLElement, callback: (entry: IntersectionObserverEntry) => void): void {
    if (typeof IntersectionObserver === 'undefined') return;

    new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) return;
                // Safari before 27 lets the text being read jump when something above it folds, so there it stays open
                const isAbove = entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0);
                if (isAbove && !CSS.supports('overflow-anchor', 'auto')) return;
                callback(entry);
            });
        },
        { rootMargin: `-${String(VIEW_TOP_INSET)}px 0px -${String(VIEW_BOTTOM_INSET)}px 0px` }
    ).observe(element);
}

/** Closes the filter and portrait menus, or only those matching `selector`. */
export function closeMenus(selector = '.menu-open, .profile-menu-open'): void {
    qsa(selector).forEach(el => {
        el.classList.remove('menu-open', 'profile-menu-open');
        qs('[aria-expanded]', el)?.setAttribute('aria-expanded', 'false');
    });
}

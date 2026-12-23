/** Everything that moves the page by itself, or folds what the visitor has scrolled past. */
import { on, isTwoPanel, prefersReducedMotion, qsa } from './dom';

/** The top and bottom edge of something, measured from the top of the window. */
export interface Span {
    top: number;
    bottom: number;
}

const page = document.documentElement;

/**
 * Where something opened ends up: this far from the edges (`topInset`, `bottomInset`). Its start counts as cropped
 * when closer to the top than `topTolerance`. The desktop panels fade out at their edges, so they need more room.
 */
const PAGE = { topInset: 72, bottomInset: 16, topTolerance: 8 };
const PANEL = { topInset: 80, bottomInset: 40, topTolerance: 24 };

/** What scrolls for an element: the page on one column, or the desktop panel it sits in. */
function scrollerOf(element: HTMLElement): HTMLElement | null {
    return isTwoPanel() ? element.closest<HTMLElement>('.left-panel, #projects-view') : page;
}

function viewOf(scroller: HTMLElement): Span {
    return scroller === page ? { top: 0, bottom: window.innerHeight } : scroller.getBoundingClientRect();
}

/** Longer than the 250 to 450ms that things take to unfold, so the page follows along and comes to rest last. */
const GLIDE_MS = 550;

/** What stops the glide under way, per scroller. */
const glides = new Map<HTMLElement, () => void>();
let lastGlide = -Infinity;

/** True while the page moves by itself and just after, so scroll listeners do not mistake it for the visitor. */
export function isAutoScrolling(): boolean {
    return performance.now() - lastGlide < 100;
}

/**
 * Scrolls from `from` to `to`, asking for both again at every frame. The browser's own smooth scrolling cannot be used:
 * it aims at where things were when it started, while they are still unfolding or folding.
 * Stops as soon as the visitor scrolls, taps or types.
 */
function glide(scroller: HTMLElement, duration: number, aim: () => { from: number; to: number }): void {
    glides.get(scroller)?.();

    const ms = prefersReducedMotion() ? 0 : duration;
    const startedAt = performance.now();
    const listeners = new AbortController();
    let frame = 0;

    const stop = (): void => {
        cancelAnimationFrame(frame);
        listeners.abort();
        scroller.style.removeProperty('overflow-anchor');
        glides.delete(scroller);
    };

    const step = (now: number): void => {
        const elapsed = Math.max(0, now - startedAt);
        const t = ms > 0 ? Math.min(1, elapsed / ms) : 1;
        const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

        const { from, to } = aim();
        const view = viewOf(scroller);
        const limit = scroller.scrollHeight - (view.bottom - view.top);
        const start = Math.max(0, Math.min(from, limit));
        const end = Math.max(0, Math.min(to, limit));
        scroller.scrollTo({ top: start + (end - start) * eased, behavior: 'instant' });
        lastGlide = performance.now();

        // A few frames more: with animations off, things still take one or two to unfold
        if (elapsed < ms + 50) frame = requestAnimationFrame(step);
        else stop();
    };

    glides.set(scroller, stop);
    // The browser's own correction for changes above the screen would come on top of ours
    scroller.style.setProperty('overflow-anchor', 'none');
    for (const type of ['wheel', 'touchstart', 'mousedown', 'keydown']) {
        window.addEventListener(type, stop, { passive: true, signal: listeners.signal });
    }
    frame = requestAnimationFrame(step);
}

/**
 * Brings something into view while it unfolds, moving only as far as needed: its end comes into view, but its start
 * never leaves it. Call it before anything changes, as it also keeps the start where it was tapped when
 * something above folds at the same time.
 */
export function reveal(element: HTMLElement, spanOf: () => Span = (): Span => element.getBoundingClientRect()): void {
    const scroller = scrollerOf(element);
    if (!scroller) return;

    const { topInset, bottomInset, topTolerance } = scroller === page ? PAGE : PANEL;
    const tappedAt = spanOf().top - viewOf(scroller).top;
    const clearance = tappedAt < topTolerance ? topInset : Math.min(tappedAt, topInset);

    glide(scroller, GLIDE_MS, () => {
        const view = viewOf(scroller);
        const { top, bottom } = spanOf();
        // As scroll positions, which stay the same while the page moves
        const startAtTop = scroller.scrollTop + top - view.top;
        const endAtBottom = scroller.scrollTop + bottom - view.bottom;
        const from = startAtTop - tappedAt;
        return { from, to: Math.min(Math.max(from, endAtBottom + bottomInset), startAtTop - clearance) };
    });
}

export function glideToTop(scroller: HTMLElement): void {
    const from = scroller.scrollTop;
    if (from <= 0) return;
    glide(scroller, Math.min(1100, 450 + from / 6), () => ({ from, to: 0 }));
}

/** One of these is always in view on one column. In reading order they all move alike when something above folds. */
const LANDMARKS = '.left-panel > *, .right-header, .app-card, .mobile-footer';

/** Makes a change to the page that is out of sight, without what is in sight moving. */
function keepInPlace(change: () => void): void {
    const landmark =
        qsa(LANDMARKS).find(el => {
            const { top, bottom } = el.getBoundingClientRect();
            return bottom > top && bottom > 0 && top < window.innerHeight;
        }) ?? document.body;

    const before = landmark.getBoundingClientRect().top;
    change();
    const moved = landmark.getBoundingClientRect().top - before;
    if (moved !== 0) window.scrollBy({ top: moved, behavior: 'instant' });
}

/** Lays out the sections the stylesheet skipped to start fast, so none changes height in the middle of a scroll. */
export function settleLayout(): void {
    keepInPlace(() => {
        page.classList.add('is-settled');
    });
}

interface Watched {
    element: HTMLElement;
    /** Null while closed. */
    openSpan: () => Span | null;
    close: () => void;
}

const watched: Watched[] = [];

/** No scrolling for this long means the page is at rest, also after a flick. */
const REST_MS = 150;
/** Phones let the page show through behind their own bars, a little beyond the window. */
const OUT_OF_SIGHT = 100;

let restTimer: ReturnType<typeof setTimeout> | undefined;
let isTouching = false;

function closePassed(): void {
    if (isTwoPanel() || isTouching || glides.size > 0) return;

    const passed = watched.filter(({ openSpan }) => {
        const span = openSpan();
        if (!span) return false;
        // Without a height it is filtered out
        const { top, bottom } = span;
        return top === bottom || bottom < -OUT_OF_SIGHT || top > window.innerHeight + OUT_OF_SIGHT;
    });
    if (passed.length === 0) return;

    passed.forEach(({ element }) => {
        element.classList.add('is-instant');
    });
    keepInPlace(() => {
        passed.forEach(({ close }) => {
            close();
        });
    });
    passed.forEach(({ element }) => {
        element.classList.remove('is-instant');
    });
}

function watchForRest(): void {
    const wait = (): void => {
        clearTimeout(restTimer);
        restTimer = setTimeout(closePassed, REST_MS);
    };
    const trackTouch = (e: TouchEvent): void => {
        isTouching = e.touches.length > 0;
        if (!isTouching) wait();
    };

    on(window, 'scroll', wait, { passive: true });
    on(window, 'touchstart', trackTouch, { passive: true });
    on(window, 'touchend', trackTouch, { passive: true });
    on(window, 'touchcancel', trackTouch, { passive: true });
}

/**
 * On one column, closes something the visitor has scrolled past. Only once it is entirely out of sight and the page is
 * at rest, and then at once: nothing is seen closing, and nothing moves during a scroll.
 */
export function closeOncePassed(element: HTMLElement, openSpan: () => Span | null, close: () => void): void {
    if (watched.length === 0) watchForRest();
    watched.push({ element, openSpan, close });
}

/**
 * Folds an element by itself once the visitor has scrolled past it, on one column as well as in the desktop panels.
 * `fold` is told whether it happens at once, without a transition.
 */
export function foldOncePassed(element: HTMLElement, isOpen: () => boolean, fold: (atOnce: boolean) => void): void {
    closeOncePassed(
        element,
        () => (isOpen() ? element.getBoundingClientRect() : null),
        () => {
            fold(true);
        }
    );

    if (typeof IntersectionObserver === 'undefined') return;
    new IntersectionObserver(
        entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting || !isTwoPanel()) return;
                // Safari before 27 lets the text being read jump when something above it folds, so there it stays open
                const isAbove = entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0);
                if (isAbove && !CSS.supports('overflow-anchor', 'auto')) return;
                fold(false);
            });
        },
        // A little early, as the panels fade out at their edges
        { rootMargin: '-72px 0px -16px 0px' }
    ).observe(element);
}

/** True once something has scrolled under the faded edges of a desktop panel. */
export function isOutOfPanel(panel: HTMLElement, { top, bottom }: Span): boolean {
    const view = panel.getBoundingClientRect();
    return bottom < view.top + PANEL.topInset || top > view.bottom - PANEL.bottomInset;
}

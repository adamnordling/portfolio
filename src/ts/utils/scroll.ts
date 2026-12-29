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
const PAGE = { topInset: 24, bottomInset: 16, topTolerance: -8 };
const PANEL = { topInset: 80, bottomInset: 40, topTolerance: 24 };
/** With this much of the screen left for it, there is enough to see on a phone without moving the page. */
const ENOUGH_IN_VIEW = 150;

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

interface Aim {
    from: number;
    to: number;
    /** How far along it is, from 0 to 1, when it follows something else than the time. */
    progress?: number | undefined;
}

/**
 * Scrolls from `from` to `to`, asking for both again at every frame. The browser's own smooth scrolling cannot be used:
 * it aims at where things were when it started, while they are still unfolding or folding.
 * Stops as soon as the visitor scrolls, taps or types.
 */
function glide(scroller: HTMLElement, duration: number, aim: () => Aim): void {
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
        // Ending up there by a glide does not count: it would close what was just opened
        hasReachedEnd(scroller);
    };

    const step = (now: number): void => {
        const elapsed = Math.max(0, now - startedAt);
        const t = ms > 0 ? Math.min(1, elapsed / ms) : 1;
        const eased = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;

        const { from, to, progress = eased } = aim();
        const view = viewOf(scroller);
        const limit = scroller.scrollHeight - (view.bottom - view.top);
        const start = Math.max(0, Math.min(from, limit));
        const end = Math.max(0, Math.min(to, limit));
        const target = start + (end - start) * progress;
        // When it only holds its place, rounding must not nudge it
        if (start !== end || Math.abs(target - scroller.scrollTop) >= 1) {
            scroller.scrollTo({ top: target, behavior: 'instant' });
        }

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

/** How close to the top the start of something may come, given where it would be without scrolling. */
function clearanceOf(scroller: HTMLElement, restsAt: number): number {
    const { topInset, topTolerance } = scroller === page ? PAGE : PANEL;
    if (restsAt < topTolerance) return topInset;
    if (scroller !== page) return Math.min(restsAt, topInset);

    // The page only comes up when there is hardly anything to see: small moves under the thumb are just dizzying
    const height = window.innerHeight;
    return height - restsAt < ENOUGH_IN_VIEW ? Math.min(restsAt, height * 0.3) : restsAt;
}

/**
 * How far something on the page is about to move up, because the lists open above it close when it opens.
 * Found by closing them for a moment, which is over before anything is drawn.
 */
function foldingAbove(element: HTMLElement): number {
    const lists = qsa(':is(.edu-group, .skill-group).is-expanded').filter(list => !list.contains(element));
    if (lists.length === 0) return 0;

    const scrolled = page.scrollTop;
    const topOnPage = (): number => page.scrollTop + element.getBoundingClientRect().top;
    const before = topOnPage();
    lists.forEach(list => {
        list.classList.add('is-instant');
        list.classList.remove('is-expanded');
    });
    const folds = before - topOnPage();

    lists.forEach(list => {
        list.classList.add('is-expanded');
    });
    // Asking for the position also lays the page out as it was, for the real closing to start from.
    // Without the lists the page can have been too short to stay scrolled this far
    if (page.scrollTop !== scrolled) page.scrollTo({ top: scrolled, behavior: 'instant' });
    lists.forEach(list => {
        list.classList.remove('is-instant');
    });
    return folds < 1 ? 0 : folds;
}

/**
 * Brings something into view while it unfolds, moving only as far as needed: its end comes into view, but its start
 * never leaves it. Call it before anything changes, as things above can fold at the same time. A desktop panel then
 * scrolls along to keep the start where it was tapped. The page does not, as its lists fill the screen and scrolling
 * against one that folds makes everything shake: there, what was tapped slides up to where that list was.
 */
export function reveal(element: HTMLElement, spanOf: () => Span = (): Span => element.getBoundingClientRect()): void {
    const scroller = scrollerOf(element);
    if (!scroller) return;

    const { bottomInset } = scroller === page ? PAGE : PANEL;
    const folds = scroller === page ? foldingAbove(element) : 0;
    const scrolled = scroller.scrollTop;
    const tappedAt = spanOf().top - viewOf(scroller).top;
    const restsAt = tappedAt - folds;
    const clearance = clearanceOf(scroller, restsAt);

    glide(scroller, GLIDE_MS, () => {
        const view = viewOf(scroller);
        const { top, bottom } = spanOf();
        const folded = folds > 0 ? scrolled + tappedAt - (scroller.scrollTop + top - view.top) : 0;
        const toFold = folds - folded;
        // As scroll positions once all has folded, which stay the same while the page moves
        const startAtTop = scroller.scrollTop + top - view.top - toFold;
        const endAtBottom = scroller.scrollTop + bottom - view.bottom - toFold;
        const from = startAtTop - restsAt;
        return {
            from,
            to: Math.min(Math.max(from, endAtBottom + bottomInset), startAtTop - clearance),
            // In step with the folding, so what was tapped moves one way only
            progress: folds > 0 ? Math.max(0, Math.min(1, folded / folds)) : undefined
        };
    });
}

export function glideToTop(scroller: HTMLElement): void {
    const from = scroller.scrollTop;
    if (from <= 0) return;
    glide(scroller, Math.min(1100, 450 + from / 6), () => ({ from, to: 0 }));
}

/** One of these is always in view. In reading order they all move alike when something above folds. */
const LANDMARKS = '.left-panel > *, .right-header, .app-card, .mobile-footer';

/** Makes a change that is out of sight in its scroller, without what is in sight moving. */
function keepInPlace(scroller: HTMLElement, change: () => void): void {
    const view = viewOf(scroller);
    const landmark =
        qsa(LANDMARKS, scroller).find(el => {
            const { top, bottom } = el.getBoundingClientRect();
            return bottom > top && bottom > view.top && top < view.bottom;
        }) ?? scroller;

    const before = landmark.getBoundingClientRect().top;
    change();
    const moved = landmark.getBoundingClientRect().top - before;
    if (moved !== 0) scroller.scrollBy({ top: moved, behavior: 'instant' });
}

/** Lays out the sections the stylesheet skipped to start fast, so none changes height in the middle of a scroll. */
export function settleLayout(): void {
    keepInPlace(page, () => {
        page.classList.add('is-settled');
    });
}

interface Watched {
    element: HTMLElement;
    /** Null while closed. */
    openSpan: () => Span | null;
    close: () => void;
    /** Also closes at the very end of the scroll, where it can still be partly in view. */
    alsoAtEnd: boolean;
}

const watched: Watched[] = [];

/** What was at its very end the last time `hasReachedEnd` looked. */
const atEnd = new Set<HTMLElement>();

/** True the first time a scroller is found at its very end, until it has been elsewhere again. */
function hasReachedEnd(scroller: HTMLElement): boolean {
    const { top, bottom } = viewOf(scroller);
    if (scroller.scrollTop <= 0 || scroller.scrollTop + bottom - top < scroller.scrollHeight - 2) {
        atEnd.delete(scroller);
        return false;
    }
    const isNew = !atEnd.has(scroller);
    atEnd.add(scroller);
    return isNew;
}

/** No scrolling for this long means everything is at rest, also after a flick. */
const REST_MS = 150;
/** Phones let the page show through behind their own bars, a little beyond the window. */
const BEHIND_BARS = 100;

/** Set from the first scroll until everything is at rest. */
let restTimer: ReturnType<typeof setTimeout> | undefined;
/** A finger or mouse button is down, so the visitor may still be dragging the page or a scrollbar. */
let isHeld = false;

function closePassed(): void {
    restTimer = undefined;
    if (isHeld || glides.size > 0) return;

    const scrollers = new Set(watched.map(({ element }) => scrollerOf(element) ?? page));
    const ended = new Set([...scrollers].filter(hasReachedEnd));

    watched.forEach(({ element, openSpan, close, alsoAtEnd }) => {
        const span = openSpan();
        const scroller = scrollerOf(element);
        if (!span || !scroller) return;

        const { top, bottom } = span;
        const view = viewOf(scroller);
        const margin = scroller === page ? BEHIND_BARS : 0;
        // Without a height it is filtered out
        const isPassed = top === bottom || bottom < view.top - margin || top > view.bottom + margin;
        if (!isPassed) {
            // With its usual transition. At the end of a scroll, everything below what folds stays where it is
            if (alsoAtEnd && ended.has(scroller)) close();
            return;
        }

        element.classList.add('is-instant');
        keepInPlace(scroller, close);
        element.classList.remove('is-instant');
    });
}

function watchForRest(): void {
    const wait = (): void => {
        clearTimeout(restTimer);
        restTimer = setTimeout(closePassed, REST_MS);
    };
    const setHeld = (held: boolean): void => {
        if (held === isHeld) return;
        isHeld = held;
        if (!held) wait();
    };
    const trackTouch = (e: TouchEvent): void => {
        setHeld(e.touches.length > 0);
    };
    const trackMouse = (e: MouseEvent): void => {
        setHeld(e.buttons !== 0);
    };

    // Captured, as the desktop panels' own scrolling does not bubble
    on(window, 'scroll', wait, { capture: true, passive: true });
    on(window, 'touchstart', trackTouch, { passive: true });
    on(window, 'touchend', trackTouch, { passive: true });
    on(window, 'touchcancel', trackTouch, { passive: true });
    on(window, 'mousedown', trackMouse, { passive: true });
    on(window, 'mouseup', trackMouse, { passive: true });
    // Letting go of a scrollbar does not always send a mouseup
    on(window, 'mousemove', trackMouse, { passive: true });
}

/**
 * Closes something the visitor has scrolled past. Only once it is entirely out of sight and everything is at rest, and
 * then at once: nothing is seen closing, and nothing moves during a scroll.
 */
export function closeOncePassed(
    element: HTMLElement,
    openSpan: () => Span | null,
    close: () => void,
    alsoAtEnd = false
): void {
    if (watched.length === 0) watchForRest();
    watched.push({ element, openSpan, close, alsoAtEnd });
}

/** The same for an element that folds as a whole. */
export function foldOncePassed(element: HTMLElement, isOpen: () => boolean, fold: () => void, alsoAtEnd = false): void {
    closeOncePassed(element, () => (isOpen() ? element.getBoundingClientRect() : null), fold, alsoAtEnd);
}

/** True when something in view can fold by itself: no scroll is under way, and its start is not scrolled past. */
export function canFoldInView(element: HTMLElement): boolean {
    const scroller = scrollerOf(element);
    if (!scroller || restTimer !== undefined || isHeld || glides.size > 0) return false;
    return element.getBoundingClientRect().top >= viewOf(scroller).top;
}

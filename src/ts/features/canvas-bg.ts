import { qs, on, isTwoPanel, prefersReducedMotion, whenIdle } from '../utils/dom';
import { isModalOpen } from './modal';

interface CachedRect {
    pageLeft: number;
    pageTop: number;
    width: number;
    height: number;
    isRightPanel: boolean;
    /** Stays put while the panels scroll. */
    isFixed: boolean;
    isCircle?: boolean;
}

interface ActiveExclusion {
    left: number;
    top: number;
    right: number;
    bottom: number;
    isCircle: boolean;
    cx: number;
    cy: number;
    radius: number;
}

/** A part of the window, in whole pixels. */
interface Area {
    left: number;
    top: number;
    width: number;
    height: number;
}

interface Point {
    x: number;
    y: number;
}

type Rgb = [red: number, green: number, blue: number];

/** How the sand looks in a theme. */
interface SandLook {
    color: Rgb;
    /** The alpha of the strongest grain at rest. */
    strength: number;
    /** The other half of the pixels go the opposite way, up to this alpha. */
    speckColor: Rgb;
    specks: number;
    /** One grain in every cell of this many pixels, at a random place in it. */
    spacing: number;
    movingColor: string;
    /** The alpha of the faintest grain while it moves, and how much the brightest adds to that. */
    movingAlpha: number;
    movingShine: number;
    /** Grains brighter than this are 2 pixels wide while they move. */
    largeFrom: number;
    /** Keeps wild movements from slowing the page down. */
    maxMoving: number;
}

/** A square of sand that repeats over the window, and where in it each grain lies. */
interface Sand extends SandLook {
    pattern: CanvasPattern;
    /** Per grain, row by row: its place within its cell, and how bright it is from 0 to 1. */
    offsetX: Uint8Array;
    offsetY: Uint8Array;
    shine: Float32Array;
}

/** A grain pushed out of its place by the pointer. Speeds are in pixels per 60th of a second. */
interface MovingGrain {
    homeX: number;
    homeY: number;
    x: number;
    y: number;
    speedX: number;
    speedY: number;
    shine: number;
}

/** How the sand moves under what pushes it. */
interface Feel {
    /** How far from the pointer it is pushed, and how hard. */
    reach: number;
    power: number;
    /** Speed kept per 60th of a second. */
    drag: number;
    /** The pull back home, lower for a longer trail. Weaker near the pointer, so the trail fades slowly towards it. */
    pullNear: number;
    pullFar: number;
    /** Above this share of `maxMoving`, the oldest grains ease home and make room for new ones. 1 for never. */
    roomFrom: number;
}

/** Cells along each side of the repeated square. */
const TILE_CELLS = 128;

// Every pixel is a little lighter or darker than the page. A few strong ones on a bare ground look like dots.
// Up to about 11 of 255 towards the sand and 5 the other way
const DARK_SAND: SandLook = {
    color: [232, 214, 184],
    strength: 0.055,
    speckColor: [0, 0, 0],
    specks: 0.36,
    spacing: 3,
    movingColor: 'rgb(236, 200, 152)',
    movingAlpha: 0.25,
    movingShine: 0.7,
    largeFrom: 0.7,
    maxMoving: 6000
};
// Dark grains do not glow: it takes more of them to make as clear a trail
const LIGHT_SAND: SandLook = {
    color: [84, 68, 50],
    strength: 0.075,
    speckColor: [255, 255, 255],
    specks: 0.3,
    spacing: 2,
    movingColor: 'rgb(104, 46, 6)',
    movingAlpha: 0.4,
    movingShine: 0.6,
    largeFrom: 0.85,
    maxMoving: 12000
};

const MOUSE: Feel = { reach: 26, power: 1, drag: 0.86, pullNear: 0.0035, pullFar: 0.01, roomFrom: 1 };
// A thumb covers more than a cursor, and a scroll is one quick flick. The sand drifts out and back slowly,
// so there is still a trail to see once the thumb is gone
const THUMB: Feel = { reach: 42, power: 0.43, drag: 0.94, pullNear: 0.0004, pullFar: 0.0009, roomFrom: 0.55 };
/** The part of the way home that grains making room move per 60th of a second. A stronger pull would overshoot. */
const EASE_HOME = 0.1;
/** Movement beyond this per frame pushes no harder. */
const MAX_PUSH = 30;
/** Pixels from the pointer to where the full pull applies. */
const NEAR_ZONE = 350;
const FRAME_MS = 1000 / 60;

/** A multiple of both themes' spacing, so the sand repeats without a seam. */
const BOX_SAND_SIZE = 192;
const BOX_SAND_SHARE = 0.75;
/** The look the stylesheet last got its piece in. */
let sharedLook: SandLook | null = null;

/** Math.hypot is several times slower, which shows when it runs for every grain. */
function lengthOf(x: number, y: number): number {
    return Math.sqrt(x * x + y * y);
}

/** Popups and tooltips lie on top of the canvas, so the stylesheet gets a fainter piece of the sand for them. */
function shareSand(tile: HTMLCanvasElement): void {
    const piece = document.createElement('canvas');
    piece.width = piece.height = BOX_SAND_SIZE;
    const pieceCtx = piece.getContext('2d');
    if (!pieceCtx) return;
    pieceCtx.globalAlpha = BOX_SAND_SHARE;
    pieceCtx.drawImage(tile, 0, 0);
    document.body.style.setProperty('--sand', `url(${piece.toDataURL()})`);
}

/** Scatters new sand in the colours of the current theme. */
function scatterSand(): Sand | null {
    const look = document.body.classList.contains('light-theme') ? LIGHT_SAND : DARK_SAND;
    const { color, strength, speckColor, specks, spacing } = look;
    const tile = document.createElement('canvas');
    const size = (tile.width = tile.height = TILE_CELLS * spacing);
    const tileCtx = tile.getContext('2d');
    if (!tileCtx) return null;

    const image = tileCtx.createImageData(size, size);
    const paint = (pixel: number, [red, green, blue]: Rgb, alpha: number): void => {
        image.data[pixel * 4] = red;
        image.data[pixel * 4 + 1] = green;
        image.data[pixel * 4 + 2] = blue;
        image.data[pixel * 4 + 3] = alpha * 255;
    };

    // Half of all pixels get the sand's colour. The grain of each cell is one of them, so fewer around it do
    const cellPixels = spacing * spacing;
    const share = (cellPixels / 2 - 1) / (cellPixels - 1);
    for (let pixel = 0; pixel < size * size; pixel++) {
        if (Math.random() < share) paint(pixel, color, Math.random() * strength);
        else paint(pixel, speckColor, Math.random() * specks);
    }

    const offsetX = new Uint8Array(TILE_CELLS * TILE_CELLS);
    const offsetY = new Uint8Array(TILE_CELLS * TILE_CELLS);
    const shine = new Float32Array(TILE_CELLS * TILE_CELLS);

    for (let row = 0; row < TILE_CELLS; row++) {
        for (let column = 0; column < TILE_CELLS; column++) {
            const cell = row * TILE_CELLS + column;
            const x = Math.floor(Math.random() * spacing);
            const y = Math.floor(Math.random() * spacing);
            const brightness = Math.random();
            offsetX[cell] = x;
            offsetY[cell] = y;
            shine[cell] = brightness;
            paint((row * spacing + y) * size + column * spacing + x, color, brightness * strength);
        }
    }

    tileCtx.putImageData(image, 0, 0);
    // The stylesheet keeps its piece, so only a change of theme calls for a new one
    if (look !== sharedLook) {
        sharedLook = look;
        whenIdle(() => {
            shareSand(tile);
        });
    }
    const pattern = tileCtx.createPattern(tile, 'repeat');
    return pattern && { ...look, pattern, offsetX, offsetY, shine };
}

export function initCanvasBackground(): void {
    const canvas = qs('#bg-canvas') as HTMLCanvasElement | null;
    const contentContainer = qs('.main-container') ?? qs('.page-content');
    if (!canvas || !contentContainer) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let resizeTimeout: ReturnType<typeof setTimeout> | null = null;
    let scrollRafId: number | null = null;

    /** The line between the two panels, where their scrollbars are. Null when there is none. */
    let dividerX: number | null = null;

    let cachedExclusionRects: CachedRect[] = [];
    let activeViewportExclusions: ActiveExclusion[] = [];
    /** How far the page was scrolled when the boxes were last measured (null: they must be again), and last masked. */
    let measuredScrollY: number | null = null;
    let maskedScrollY = 0;
    const textRange = document.createRange();

    /** Null when it must be scattered again. */
    let sand: Sand | null = null;

    // Where the sand is thinned out: one pixel per cell, stretched over the window so the edges come out soft
    const mask = document.createElement('canvas');
    const maskCtx = mask.getContext('2d');
    let maskPixels: Uint8ClampedArray = new Uint8ClampedArray(0);
    let columns = 0;
    let rows = 0;

    /** Where the pointer is, and up to where its movement has pushed the sand. Null while it is away. */
    let pointer: Point | null = null;
    let pushedTo: Point | null = null;
    /** Where the trail ends. Unlike the pointer it stays when that leaves, as the sand still has to settle. */
    let trailHead: Point = { x: 0, y: 0 };
    let feel = MOUSE;
    /** By cell, so each grain is in here once. The longest since pushed come first. */
    const moving = new Map<number, MovingGrain>();
    let frameId: number | null = null;
    let lastFrame = 0;
    /** Around everything the moving grains covered when last drawn. */
    let movedArea: Area | null = null;
    /** Set when more than the moving grains has changed, so the whole canvas must be drawn again. */
    let isCanvasStale = true;

    const MASK_CELL = 8;
    /** How much sand is taken away behind text, from 0 to 1. At rest, more than this shows as bubbles around it. */
    const RESTING_THINNING = 0.15;
    const TRAIL_THINNING = 0.55;
    const TEXT_CLEARANCE = 4;
    const TEXT_FADE = 24;
    // The same beside the middle line, where the scrollbars are
    const LINE_CLEARANCE = 18;
    const LINE_FADE = 24;

    const textSelectors = [
        '.subtitle',
        'h1',
        'h2',
        'h3',
        '.edu-degree-title',
        '.edu-date-badge',
        '.edu-school-preview span',
        '.edu-course-count',
        '.course-item > .item-trigger',
        '.bio-teaser',
        '.bio-expandable-content p',
        '.skill-group-name',
        '.skill-horizontal-preview',
        '.app-content p',
        '.no-projects',
        '.breadcrumb-link',
        '.page-meta',
        '.page-card p',
        '.error-code',
        '.activity-title',
        '.activity-desc',
        '.activity-time',
        '.activity-skeleton',
        '.footer-links a',
        '.meta-row-bottom > span',
        '.mobile-footer p'
    ];

    const visualSelectors = [
        '.profile-img',
        '.profile-links a svg',
        '.profile-links button svg',
        '.cv-action-wrapper',
        '.bio-hint',
        '.filter-trigger',
        '.search-input-wrapper',
        '.header-btn',
        '.sub-skill-item > .item-trigger',
        '.app-img-container',
        '.btn-primary',
        '.btn-secondary',
        '.stat-pill',
        '.activity-node',
        '.header-cli-repo-link',
        '.return-to-top'
    ];

    function isElementVisible(el: HTMLElement): boolean {
        if (el.offsetWidth === 0 || el.offsetHeight === 0) return false;

        const eduDrawer = el.closest('.edu-vertical-drawer');
        if (eduDrawer) {
            const eduGroup = el.closest('.edu-group');
            if (!eduGroup || !eduGroup.classList.contains('is-expanded')) return false;
        }

        const skillDrawer = el.closest('.skill-vertical-drawer');
        if (skillDrawer) {
            const skillGroup = el.closest('.skill-group');
            if (!skillGroup || !skillGroup.classList.contains('is-expanded')) return false;
        }

        const modal = el.closest('#cv-modal');
        if (modal && !modal.classList.contains('is-open')) return false;

        return true;
    }

    function cacheDocumentExclusions(): void {
        cachedExclusionRects = [];
        measuredScrollY = window.scrollY;

        const rightPanelEl = document.querySelector<HTMLElement>('#projects-view');
        const leftPanelEl = document.querySelector<HTMLElement>('.left-panel');
        const isDesktop = isTwoPanel() && leftPanelEl !== null;

        /** Sections far down a single column, which the browser has not laid out. Measuring would force it to. */
        const isSkipped = (el: Element): boolean =>
            !isTwoPanel() && 'checkVisibility' in el && !el.checkVisibility({ contentVisibilityAuto: true });

        /** The scroll offset to add so a measured box survives later scrolling. */
        const scrollContext = (el: Element): { inRightPanel: boolean; scrollY: number } => {
            const inRightPanel = isDesktop && !!el.closest('#projects-view');
            if (inRightPanel) return { inRightPanel, scrollY: rightPanelEl?.scrollTop ?? 0 };
            const inLeftPanel = isDesktop && !!el.closest('.left-panel');
            return { inRightPanel, scrollY: inLeftPanel ? leftPanelEl.scrollTop : window.scrollY };
        };

        /** Text cut off by the bio or a project's description must not thin out sand. */
        const isClipped = (el: Element, box: DOMRect): boolean => {
            const clip = el.closest('.bio-expandable, .desc-clamp')?.getBoundingClientRect();
            return !!clip && (box.bottom < clip.top || box.top > clip.bottom);
        };

        const add = (box: DOMRect, el: Element, isCircle: boolean): void => {
            // The privacy page's box is solid and hides its own sand.
            // Clearing around its contents only emptied the gaps
            if (el.closest('.scroll-frame')) return;
            if (box.width <= 0 || box.height <= 0 || isClipped(el, box)) return;
            const { inRightPanel, scrollY } = scrollContext(el);
            const isFixed = isDesktop && !inRightPanel && !el.closest('.left-panel');
            cachedExclusionRects.push({
                pageLeft: box.left,
                pageTop: box.top + scrollY,
                width: box.width,
                height: box.height,
                isRightPanel: inRightPanel,
                isFixed,
                isCircle
            });
        };

        document.querySelectorAll<HTMLElement>(textSelectors.join(', ')).forEach(el => {
            if (isSkipped(el) || !isElementVisible(el)) return;
            const { right } = el.getBoundingClientRect();
            textRange.selectNodeContents(el);
            for (const r of textRange.getClientRects()) {
                // A line cut short with an ellipsis still measures its full length
                add(new DOMRect(r.left, r.top, Math.min(r.width, right - r.left), r.height), el, false);
            }
        });

        document.querySelectorAll(visualSelectors.join(', ')).forEach(el => {
            // SVG elements have no offset size, so the box check in `add` covers them
            if (isSkipped(el) || (el instanceof HTMLElement && !isElementVisible(el))) return;
            add(el.getBoundingClientRect(), el, !!el.closest('.profile-card-inner'));
        });

        updateViewportExclusionsMath();
    }

    function updateViewportExclusionsMath(): void {
        const rightPanelEl = document.querySelector<HTMLElement>('#projects-view');
        const leftPanelEl = document.querySelector<HTMLElement>('.left-panel');
        const isDesktop = isTwoPanel() && leftPanelEl !== null;

        const windowScrollY = window.scrollY;
        maskedScrollY = windowScrollY;
        const leftScrollY = isDesktop ? leftPanelEl.scrollTop : 0;
        const rightScrollY = isDesktop && rightPanelEl ? rightPanelEl.scrollTop : 0;

        // Projects scrolled up behind the header must not thin out sand there
        const rightTop = isDesktop && rightPanelEl ? rightPanelEl.getBoundingClientRect().top : 0;

        activeViewportExclusions = [];
        for (const item of cachedExclusionRects) {
            const panelScrollY = item.isRightPanel ? rightScrollY : leftScrollY;
            const scrollOffset = isDesktop && !item.isFixed ? panelScrollY : windowScrollY;

            const fullTop = item.pageTop - scrollOffset;
            const bottom = fullTop + item.height;

            // Nor text that has faded out just below it
            if (item.isRightPanel && bottom < rightTop + Math.min(rightScrollY, 40)) continue;
            // An image can be partly behind it
            const top = item.isRightPanel ? Math.max(fullTop, rightTop) : fullTop;

            if (bottom >= -15 && top <= height + 15) {
                const left = item.pageLeft;
                const right = left + item.width;
                activeViewportExclusions.push({
                    left,
                    top,
                    right,
                    bottom,
                    isCircle: !!item.isCircle,
                    cx: left + item.width / 2,
                    cy: top + item.height / 2,
                    radius: item.width / 2
                });
            }
        }

        thinSandNearText();
    }

    /** Looks only at the cells around each box, so the cost follows the text on screen, not the window size. */
    function thinSandNearText(): void {
        if (!maskCtx || columns === 0 || rows === 0) return;
        // On one column it only dims moving sand
        if (isTwoPanel(width)) isCanvasStale = true;

        // Only the alpha counts: 0 leaves the sand, 255 would take it all away
        const image = maskCtx.createImageData(columns, rows);
        const pixels = image.data;
        const thinning = (distance: number, clearance: number, fade: number): number =>
            255 * TRAIL_THINNING * Math.min(1, 1 - (distance - clearance) / fade);

        if (dividerX !== null) {
            for (let column = 0; column < columns; column++) {
                const distance = Math.abs((column + 0.5) * MASK_CELL - dividerX);
                const taken = thinning(distance, LINE_CLEARANCE, LINE_FADE);
                if (taken <= 0) continue;
                for (let row = 0; row < rows; row++) pixels[(row * columns + column) * 4 + 3] = taken;
            }
        }

        const reach = TEXT_CLEARANCE + TEXT_FADE;
        for (const r of activeViewportExclusions) {
            const firstColumn = Math.max(0, Math.floor((r.left - reach) / MASK_CELL));
            const endColumn = Math.min(columns, Math.ceil((r.right + reach) / MASK_CELL));
            const firstRow = Math.max(0, Math.floor((r.top - reach) / MASK_CELL));
            const endRow = Math.min(rows, Math.ceil((r.bottom + reach) / MASK_CELL));

            for (let row = firstRow; row < endRow; row++) {
                const y = (row + 0.5) * MASK_CELL;
                const dy = r.isCircle ? y - r.cy : Math.max(0, r.top - y, y - r.bottom);

                for (let column = firstColumn; column < endColumn; column++) {
                    const x = (column + 0.5) * MASK_CELL;
                    const dx = r.isCircle ? x - r.cx : Math.max(0, r.left - x, x - r.right);
                    const distance = Math.sqrt(dx * dx + dy * dy) - (r.isCircle ? r.radius : 0);
                    const taken = thinning(distance, TEXT_CLEARANCE, TEXT_FADE);

                    // The closest box decides
                    const index = (row * columns + column) * 4 + 3;
                    if (taken > (pixels[index] ?? 0)) pixels[index] = taken;
                }
            }
        }

        maskCtx.putImageData(image, 0, 0);
        maskPixels = pixels;
    }

    let hasMeasuredExclusions = false;

    function updateBounds(): void {
        if (!canvas) return;
        // Not innerHeight: that follows a phone's address bar, and redrawing the sand for it shows during a scroll
        const { innerWidth } = window;
        const { clientHeight } = canvas;
        if (innerWidth === width && clientHeight === height) return;

        width = canvas.width = innerWidth;
        height = canvas.height = clientHeight;
        columns = mask.width = Math.ceil(width / MASK_CELL);
        rows = mask.height = Math.ceil(height / MASK_CELL);

        // On mobile, bypass getBoundingClientRect() to avoid forced layout during bootup
        const divider = isTwoPanel() ? qs('.panel-divider')?.getBoundingClientRect() : undefined;
        dividerX = divider ? divider.left + divider.width / 2 : null;

        isCanvasStale = true;
        if (followsContent()) {
            cacheDocumentExclusions();
        } else {
            measuredScrollY = null;
            thinSandNearText();
        }
        draw();
    }

    on(
        window,
        'resize',
        () => {
            if (resizeTimeout) clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                updateBounds();
            }, 100);
        },
        { passive: true }
    );

    updateBounds();

    function runDeferredExclusionUpdate(): void {
        if (hasMeasuredExclusions) return;
        hasMeasuredExclusions = true;
        if (!isTwoPanel()) return;
        cacheDocumentExclusions();
        draw();
    }

    if ('requestIdleCallback' in window) {
        window.requestIdleCallback(
            () => {
                setTimeout(runDeferredExclusionUpdate, 600);
            },
            { timeout: 2500 }
        );
    } else {
        setTimeout(runDeferredExclusionUpdate, 1500);
    }

    window.addEventListener('mousemove', runDeferredExclusionUpdate, { once: true, passive: true });
    window.addEventListener('touchstart', runDeferredExclusionUpdate, { once: true, passive: true });
    window.addEventListener('scroll', runDeferredExclusionUpdate, { once: true, passive: true });

    /** Only the two panel layout thins out resting sand around text. On one column see `dimTrailNearText`. */
    function followsContent(): boolean {
        return hasMeasuredExclusions && isTwoPanel();
    }

    /** Text runs all over a single column, so there it is only kept track of while sand moves. */
    function dimTrailNearText(): void {
        if (isTwoPanel(width)) return;
        // Until the page has settled, sections further down were not laid out when measured. See settleLayout
        const hasAll = document.documentElement.classList.contains('is-settled');
        if (measuredScrollY === null || (!hasAll && Math.abs(window.scrollY - measuredScrollY) > height / 2)) {
            cacheDocumentExclusions();
        } else if (window.scrollY !== maskedScrollY) {
            updateViewportExclusionsMath();
        }
    }

    function handleSmoothScroll(): void {
        if (!followsContent()) return;
        if (scrollRafId === null) {
            scrollRafId = requestAnimationFrame(() => {
                scrollRafId = null;
                updateViewportExclusionsMath();
                draw();
            });
        }
    }

    on(window, 'scroll', handleSmoothScroll, { passive: true });

    const leftPanel = document.querySelector<HTMLElement>('.left-panel');
    if (leftPanel) on(leftPanel, 'scroll', handleSmoothScroll, { passive: true });

    const rightPanel = document.querySelector<HTMLElement>('#projects-view');
    if (rightPanel) on(rightPanel, 'scroll', handleSmoothScroll, { passive: true });

    // Re-measure when content moves: drawers, popups, filtering, language, font, loaded activity
    let measureTimeout: ReturnType<typeof setTimeout> | null = null;
    function scheduleMeasure(): void {
        if (!hasMeasuredExclusions) return;
        if (measureTimeout) clearTimeout(measureTimeout);
        measureTimeout = setTimeout(() => {
            measuredScrollY = null;
            if (!isTwoPanel()) return;
            cacheDocumentExclusions();
            draw();
        }, 150);
    }

    new MutationObserver(records => {
        // The panels' own style and class only drive the fade and scrollbar, and the portrait's its flip and tilt
        const movesNothing = ({ attributeName, target }: MutationRecord): boolean => {
            const el = target as Element;
            if (attributeName !== 'style' && attributeName !== 'class') return false;
            if (el.matches('.left-panel, #projects-view, .profile-card-container')) return true;
            return attributeName === 'style' && el.matches('.profile-card-inner, .spotlight');
        };
        if (!records.every(movesNothing)) scheduleMeasure();
    }).observe(contentContainer, {
        subtree: true,
        childList: true,
        attributeFilter: ['class', 'style', 'hidden']
    });
    new MutationObserver(scheduleMeasure).observe(document.documentElement, {
        attributeFilter: ['class', 'lang', 'style']
    });
    contentContainer.addEventListener('transitionend', e => {
        // Hover fades repaint without moving anything, and transforms never move the page's text
        if (!/color$|^(box-shadow|opacity|filter|transform)$/.test(e.propertyName)) scheduleMeasure();
    });

    window.addEventListener('site:themechange', () => {
        sand = null;
        isCanvasStale = true;
        draw();
    });

    on(document, 'visibilitychange', () => {
        if (document.hidden) return;
        // The browser may have dropped the pictures while the tab was hidden
        sand = null;
        isCanvasStale = true;
        thinSandNearText();
        draw();
    });

    /** Drags the sand along the pointer's latest movement with it, and a little to the sides. */
    function pushSand(): void {
        if (!pointer || !sand) return;
        const from = pushedTo;
        if (!from) {
            pushedTo = pointer;
            return;
        }

        const moveX = pointer.x - from.x;
        const moveY = pointer.y - from.y;
        const length = Math.hypot(moveX, moveY);
        // Tiny movements add up until there is a direction to push in
        if (length < 2) return;
        pushedTo = pointer;

        const { spacing, maxMoving } = sand;
        const { reach, power, roomFrom } = feel;
        const oldest = moving.keys();
        const push = Math.min(length, MAX_PUSH) * power;
        const firstColumn = Math.max(0, Math.floor((Math.min(from.x, pointer.x) - reach) / spacing));
        const endColumn = Math.ceil(Math.min(width, Math.max(from.x, pointer.x) + reach) / spacing);
        const firstRow = Math.max(0, Math.floor((Math.min(from.y, pointer.y) - reach) / spacing));
        const endRow = Math.ceil(Math.min(height, Math.max(from.y, pointer.y) + reach) / spacing);

        for (let row = firstRow; row < endRow; row++) {
            for (let column = firstColumn; column < endColumn; column++) {
                const tileCell = (row % TILE_CELLS) * TILE_CELLS + (column % TILE_CELLS);
                const homeX = column * spacing + (sand.offsetX[tileCell] ?? 0);
                const homeY = row * spacing + (sand.offsetY[tileCell] ?? 0);

                // From the closest point of the movement to the grain
                const along = ((homeX - from.x) * moveX + (homeY - from.y) * moveY) / (length * length);
                const passed = Math.min(1, Math.max(0, along));
                const sideX = homeX - from.x - passed * moveX;
                const sideY = homeY - from.y - passed * moveY;
                // Most grains in the box around a fast, slanted movement are out of reach
                if (sideX * sideX + sideY * sideY >= reach * reach) continue;
                const distance = lengthOf(sideX, sideY);
                const force = 1 - distance / reach;
                // By chance, so the trail gets loose edges
                if (Math.random() > force) continue;

                const cell = row * 65536 + column;
                let grain = moving.get(cell);
                if (grain) {
                    moving.delete(cell);
                } else {
                    if (moving.size >= maxMoving) {
                        if (roomFrom === 1) continue;
                        moving.delete(oldest.next().value ?? -1);
                    }
                    const shine = sand.shine[tileCell] ?? 0;
                    grain = { homeX, homeY, x: homeX, y: homeY, speedX: 0, speedY: 0, shine };
                }
                moving.set(cell, grain);
                const carried = (push * force * (0.02 + 0.13 * Math.random())) / length;
                const spread = (push * 0.05 * Math.random()) / Math.max(distance, 1);
                grain.speedX += moveX * carried + sideX * spread;
                grain.speedY += moveY * carried + sideY * spread;
            }
        }
    }

    /** Slows the moving grains down and draws them back to where they lay, the far end of the trail first. */
    function settleSand(frames: number): void {
        const { pullNear, pullFar, roomFrom } = feel;
        const drag = feel.drag ** frames;
        let surplus = moving.size - (sand?.maxMoving ?? 0) * roomFrom;
        for (const [cell, grain] of moving) {
            const distance = lengthOf(grain.x - trailHead.x, grain.y - trailHead.y);
            const pull = (pullNear + (pullFar - pullNear) * Math.min(1, distance / NEAR_ZONE)) * frames;
            grain.speedX = grain.speedX * drag + (grain.homeX - grain.x) * pull;
            grain.speedY = grain.speedY * drag + (grain.homeY - grain.y) * pull;
            grain.x += grain.speedX * frames;
            grain.y += grain.speedY * frames;
            if (surplus-- > 0) {
                grain.x += (grain.homeX - grain.x) * EASE_HOME * frames;
                grain.y += (grain.homeY - grain.y) * EASE_HOME * frames;
            }

            const isHome = lengthOf(grain.x - grain.homeX, grain.y - grain.homeY) < 0.6;
            if (isHome && lengthOf(grain.speedX, grain.speedY) < 0.1) moving.delete(cell);
        }
    }

    /** Runs while sand is moving, and stops by itself once it has settled. */
    function animate(now: number): void {
        frameId = null;
        settleSand(Math.min(3, (now - lastFrame) / FRAME_MS));
        lastFrame = now;
        pushSand();
        if (moving.size > 0) dimTrailNearText();
        draw();
        if (moving.size > 0) requestFrame();
    }

    function requestFrame(): void {
        frameId ??= requestAnimationFrame(animate);
    }

    /** Fainter on one column, where the sand runs behind the text everywhere. */
    function sandStrength(): number {
        return isTwoPanel(width) ? 1 : 0.5;
    }

    function drawResting(target: CanvasRenderingContext2D, { pattern }: Sand, area: Area): void {
        target.save();
        target.beginPath();
        target.rect(area.left, area.top, area.width, area.height);
        target.clip();
        target.clearRect(area.left, area.top, area.width, area.height);
        target.globalAlpha = sandStrength();
        target.fillStyle = pattern;
        target.fillRect(area.left, area.top, area.width, area.height);
        if (isTwoPanel(width)) {
            // The mask holds the thinning of the trail
            target.globalAlpha = RESTING_THINNING / TRAIL_THINNING;
            target.globalCompositeOperation = 'destination-out';
            target.drawImage(mask, 0, 0, columns * MASK_CELL, rows * MASK_CELL);
        }
        target.restore();
    }

    function drawMoving(target: CanvasRenderingContext2D, look: SandLook): void {
        if (moving.size === 0) return;
        const { strength, movingAlpha, movingShine, largeFrom } = look;

        // All the empty places first: switching between clearing and painting for every grain is slow
        for (const { homeX, homeY } of moving.values()) target.clearRect(homeX, homeY, 1, 1);

        let left = width;
        let top = height;
        let right = 0;
        let bottom = 0;
        const overall = sandStrength();
        target.fillStyle = look.movingColor;

        for (const { homeX, homeY, x: exactX, y: exactY, shine } of moving.values()) {
            const x = Math.round(exactX);
            const y = Math.round(exactY);
            const maskCell = Math.floor(y / MASK_CELL) * columns + Math.floor(x / MASK_CELL);
            const taken = (maskPixels[maskCell * 4 + 3] ?? 0) / 255;

            // From its look at rest to full light as it leaves its place, and back
            const lift = Math.min(1, lengthOf(exactX - homeX, exactY - homeY) / 14);
            const alpha = shine * strength * (1 - lift) + (movingAlpha + movingShine * shine) * lift;
            // Squared: bright grains disturb reading more than resting ones
            target.globalAlpha = alpha * overall * (1 - taken) ** 2;
            const size = shine > largeFrom && lift > 0.4 ? 2 : 1;
            target.fillRect(x, y, size, size);

            left = Math.min(left, x, homeX);
            top = Math.min(top, y, homeY);
            right = Math.max(right, x + size, homeX + 1);
            bottom = Math.max(bottom, y + size, homeY + 1);
        }

        target.globalAlpha = 1;
        movedArea = { left, top, width: right - left, height: bottom - top };
    }

    function draw(): void {
        if (!ctx || width === 0 || height === 0) return;
        if (!sand) {
            // The moving grains belong to the old sand
            moving.clear();
            sand = scatterSand();
        }
        if (!sand) return;

        // Between scrolls only what the moving grains covered has to be drawn again
        const area = isCanvasStale ? { left: 0, top: 0, width, height } : movedArea;
        if (area) drawResting(ctx, sand, area);
        isCanvasStale = false;
        movedArea = null;
        drawMoving(ctx, sand);
    }

    const movePointer = ({ clientX, clientY }: MouseEvent | Touch, by: Feel): void => {
        // Behind the open CV, every frame would also redraw the blur over the whole window
        if (prefersReducedMotion() || isModalOpen()) {
            liftPointer();
            return;
        }
        pointer = trailHead = { x: clientX, y: clientY };
        feel = by;
        requestFrame();
    };
    on(
        window,
        'pointermove',
        (e: PointerEvent) => {
            // Not mousemove: a tap sends one too, which would end the slow trail of the thumb
            if (e.pointerType !== 'touch') movePointer(e, MOUSE);
        },
        { passive: true }
    );
    on(
        window,
        'touchmove',
        (e: TouchEvent) => {
            const touch = e.touches[0];
            if (touch) movePointer(touch, THUMB);
        },
        { passive: true }
    );

    // The next movement starts somewhere else
    const liftPointer = (): void => {
        pointer = null;
        pushedTo = null;
    };
    // Not on window: mouseleave does not bubble, so it would never fire there
    on(document.documentElement, 'mouseleave', liftPointer);
    on(
        window,
        'touchstart',
        (e: TouchEvent) => {
            liftPointer();
            // The first move only comes once the thumb has gone some way
            const touch = e.touches[0];
            if (touch) pushedTo = { x: touch.clientX, y: touch.clientY };
            // Late images and fonts can have moved the text since the last one
            measuredScrollY = null;
        },
        { passive: true }
    );
    // A flick is fastest at its end, and its last move is still waiting for the next frame
    const endTouch = (): void => {
        pushSand();
        liftPointer();
    };
    on(window, 'touchend', endTouch, { passive: true });
    on(window, 'touchcancel', endTouch, { passive: true });

    // Turned off: the trail is gone at once instead of settling
    window.addEventListener('site:motionchange', () => {
        liftPointer();
        moving.clear();
        draw();
    });
}

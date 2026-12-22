import { qs, on, isTwoPanel } from '../utils/dom';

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

/** A block of grid cells, each with a dot in its middle. The right and bottom ends are not included. */
interface Cells {
    left: number;
    top: number;
    right: number;
    bottom: number;
}

export function initCanvasBackground(): void {
    const canvas = qs('#bg-canvas') as HTMLCanvasElement | null;
    const contentContainer = qs('.main-container') ?? qs('.page-content');
    if (!canvas || !contentContainer) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let mouseX = -1000;
    let mouseY = -1000;
    let drawRafId: number | null = null;
    let resizeTimeout: ReturnType<typeof setTimeout> | null = null;
    let scrollRafId: number | null = null;

    let wrapperLeft = 0;
    let wrapperRight = 0;

    /** The line between the two panels, where their scrollbars are. Null when there is none. */
    let dividerX: number | null = null;

    let cachedExclusionRects: CachedRect[] = [];
    let activeViewportExclusions: ActiveExclusion[] = [];
    const textRange = document.createRange();

    let columns = 0;
    let rows = 0;
    /** How visible each column is, by where it stands beside the panels and the middle line. */
    let columnFades = new Float32Array(0);
    /** Per dot, column by column: 1 in the open, lower close to text (the glow stays small there), 0 when hidden. */
    let textFades = new Float32Array(0);

    // Every resting dot as one picture: scrolling copies it and wipes the dots under text
    const grid = document.createElement('canvas');
    const gridCtx = grid.getContext('2d');
    /** The colour the picture was drawn in. Empty when it must be drawn again. */
    let gridColor = '';
    /** Set when more than the glow has changed, so the whole canvas needs a new copy. */
    let isCanvasStale = true;
    let glowCells: Cells = { left: 0, top: 0, right: 0, bottom: 0 };

    // One resting dot, copied into the picture: far cheaper than a path of thousands
    const stamp = document.createElement('canvas');
    stamp.width = stamp.height = 4;
    const stampCtx = stamp.getContext('2d');

    const DARK_BASE_ALPHA = 0.075;
    const DARK_GLOW_ALPHA = 0.9;
    const LIGHT_BASE_ALPHA = 0.12;
    const LIGHT_GLOW_ALPHA = 0.95;
    const DOT_SPACING = 28;
    const FADE_MARGIN = 100;
    // Dots keep away from the middle line, so the scrollbars beside it stand alone
    const LINE_CLEARANCE = 18;
    const LINE_FADE = 24;

    // Dots vanish under text and images, and dim close by, so they still show between lines
    const TEXT_CLEARANCE = 6;
    const FADE_ZONE = 10;
    const NEAR_TEXT_FADE = 0.3;
    // Extra room where that is too tight: solid buttons need more than letters do
    const BUTTON_PADDING = 8;
    const LIST_PADDING = 3;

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
        '.no-projects',
        '.breadcrumb-link',
        '.page-meta',
        '.page-card p',
        '.error-code',
        '.activity-title',
        '.activity-desc',
        '.activity-time',
        '.footer-links a',
        '.meta-row-bottom > span'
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
        '.btn-primary',
        '.btn-secondary',
        '.stat-pill',
        '.activity-icon',
        '.header-cli-repo-link',
        '.desktop-metacard .return-to-top'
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
        // Single column layouts skip text clearance: measuring costs more than it shows
        if (!isTwoPanel()) {
            updateViewportExclusionsMath();
            return;
        }

        const rightPanelEl = document.querySelector<HTMLElement>('#projects-view');
        const leftPanelEl = document.querySelector<HTMLElement>('.left-panel');
        const isDesktop = leftPanelEl !== null;

        /** The scroll offset to add so a measured box survives later scrolling. */
        const scrollContext = (el: Element): { inRightPanel: boolean; scrollY: number } => {
            const inRightPanel = isDesktop && !!el.closest('#projects-view');
            if (inRightPanel) return { inRightPanel, scrollY: rightPanelEl?.scrollTop ?? 0 };
            const inLeftPanel = !!leftPanelEl && !!el.closest('.left-panel');
            return { inRightPanel, scrollY: inLeftPanel ? leftPanelEl.scrollTop : window.scrollY };
        };

        /** Text cut off by the bio must not clear dots. */
        const isClipped = (el: Element, box: DOMRect): boolean => {
            const clip = el.closest('.bio-expandable')?.getBoundingClientRect();
            return !!clip && (box.bottom < clip.top || box.top > clip.bottom);
        };

        const paddingFor = (el: Element): number => {
            if (el.closest('.header-btn')) return BUTTON_PADDING;
            return el.closest('.section-edu, .section-skills') ? LIST_PADDING : 0;
        };

        const add = (box: DOMRect, el: Element, isCircle: boolean): void => {
            // Project cards and the privacy page's box are solid and hide their own dots.
            // Clearing around their contents only emptied the gaps
            if (el.closest('.app-card, .scroll-frame')) return;
            if (box.width <= 0 || box.height <= 0 || isClipped(el, box)) return;
            const { inRightPanel, scrollY } = scrollContext(el);
            const isFixed = isDesktop && !inRightPanel && !el.closest('.left-panel');
            const padding = paddingFor(el);
            cachedExclusionRects.push({
                pageLeft: box.left - padding,
                pageTop: box.top + scrollY - padding,
                width: box.width + padding * 2,
                height: box.height + padding * 2,
                isRightPanel: inRightPanel,
                isFixed,
                isCircle
            });
        };

        document.querySelectorAll<HTMLElement>(textSelectors.join(', ')).forEach(el => {
            if (!isElementVisible(el)) return;
            textRange.selectNodeContents(el);
            for (const r of textRange.getClientRects()) add(r, el, false);
        });

        document.querySelectorAll(visualSelectors.join(', ')).forEach(el => {
            // SVG elements have no offset size, so the box check in `add` covers them
            if (el instanceof HTMLElement && !isElementVisible(el)) return;
            add(el.getBoundingClientRect(), el, !!el.closest('.profile-card-inner'));
        });

        updateViewportExclusionsMath();
    }

    function updateViewportExclusionsMath(): void {
        const rightPanelEl = document.querySelector<HTMLElement>('#projects-view');
        const leftPanelEl = document.querySelector<HTMLElement>('.left-panel');
        const isDesktop = isTwoPanel() && leftPanelEl !== null;

        const windowScrollY = window.scrollY;
        const leftScrollY = isDesktop ? leftPanelEl.scrollTop : 0;
        const rightScrollY = isDesktop && rightPanelEl ? rightPanelEl.scrollTop : 0;

        // Cards scrolled up behind the header must not clear dots there
        const rightTop = isDesktop && rightPanelEl ? rightPanelEl.getBoundingClientRect().top : 0;

        activeViewportExclusions = [];
        for (const item of cachedExclusionRects) {
            const panelScrollY = item.isRightPanel ? rightScrollY : leftScrollY;
            const scrollOffset = isDesktop && !item.isFixed ? panelScrollY : windowScrollY;

            const top = item.pageTop - scrollOffset;
            const bottom = top + item.height;

            // Nor text that has faded out just below it
            if (item.isRightPanel && bottom < rightTop + Math.min(rightScrollY, 40)) continue;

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

        fadeDotsNearText();
    }

    /** The middle of a cell, across or down. */
    function dotPosition(cell: number): number {
        return (cell + 0.5) * DOT_SPACING;
    }

    /** The cells an area touches, cut off at the edges of the grid. */
    function cellsWithin(left: number, top: number, right: number, bottom: number): Cells {
        const cellAt = (position: number, count: number): number =>
            Math.min(count, Math.max(0, Math.floor(position / DOT_SPACING)));
        return {
            left: cellAt(left, columns),
            top: cellAt(top, rows),
            right: cellAt(right + DOT_SPACING, columns),
            bottom: cellAt(bottom + DOT_SPACING, rows)
        };
    }

    /** Everything that depends on the window alone, so scrolling can leave it be. */
    function layOutGrid(): void {
        columns = Math.max(0, Math.ceil(width / DOT_SPACING - 0.5));
        rows = Math.max(0, Math.ceil(height / DOT_SPACING - 0.5));
        const isMobile = !isTwoPanel(width);

        columnFades = new Float32Array(columns).map((_, column) => {
            // Dots directly above/below wrapper and panels remain visible
            if (isMobile) return 0.65;
            const x = dotPosition(column);
            const lineFade =
                dividerX === null ? 1 : Math.min(1, Math.max(0, (Math.abs(x - dividerX) - LINE_CLEARANCE) / LINE_FADE));
            if (x < wrapperLeft) return Math.min(1, (wrapperLeft - x) / FADE_MARGIN) * lineFade;
            if (x > wrapperRight) return Math.min(1, (x - wrapperRight) / FADE_MARGIN) * lineFade;
            return 0.65 * lineFade;
        });
        textFades = new Float32Array(columns * rows).fill(1);
        gridColor = '';
    }

    /** Looks only at the dots around each box, so the cost follows the text on screen, not the window size. */
    function fadeDotsNearText(): void {
        textFades.fill(1);
        isCanvasStale = true;
        const reach = TEXT_CLEARANCE + FADE_ZONE;

        for (const r of activeViewportExclusions) {
            const near = cellsWithin(r.left - reach, r.top - reach, r.right + reach, r.bottom + reach);

            for (let column = near.left; column < near.right; column++) {
                const x = dotPosition(column);
                const columnFade = columnFades[column] ?? 0;

                for (let row = near.top; row < near.bottom; row++) {
                    const y = dotPosition(row);
                    const dx = r.isCircle ? x - r.cx : Math.max(0, r.left - x, x - r.right);
                    const dy = r.isCircle ? y - r.cy : Math.max(0, r.top - y, y - r.bottom);
                    const distance = Math.max(0, Math.sqrt(dx * dx + dy * dy) - (r.isCircle ? r.radius : 0));
                    if (distance >= reach) continue;

                    let fade = 0;
                    if (distance > TEXT_CLEARANCE) {
                        fade = NEAR_TEXT_FADE + ((1 - NEAR_TEXT_FADE) * (distance - TEXT_CLEARANCE)) / FADE_ZONE;
                        if (columnFade * fade <= 0.02) fade = 0;
                    }

                    // The closest box decides
                    const index = column * rows + row;
                    if (fade < (textFades[index] ?? 0)) textFades[index] = fade;
                }
            }
        }
    }

    let hasMeasuredExclusions = false;

    function updateBounds(): void {
        if (!canvas || !contentContainer) return;
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;

        const rect = contentContainer.getBoundingClientRect();
        wrapperLeft = rect.left;
        wrapperRight = rect.right;

        const divider = isTwoPanel() ? qs('.panel-divider')?.getBoundingClientRect() : undefined;
        dividerX = divider ? divider.left + divider.width / 2 : null;

        layOutGrid();
        if (hasMeasuredExclusions) cacheDocumentExclusions();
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

    function initCanvasDimensions(): void {
        if (!canvas) return;
        // On mobile, bypass getBoundingClientRect() to avoid forced layout during bootup
        if (!isTwoPanel()) {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            wrapperLeft = 0;
            wrapperRight = width;
            layOutGrid();
            draw();
            return;
        }

        updateBounds();
    }

    initCanvasDimensions();

    function runDeferredExclusionUpdate(): void {
        if (hasMeasuredExclusions) return;
        hasMeasuredExclusions = true;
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

    /** Only the two panel layout clears dots around text, so elsewhere scrolling and edits change nothing. */
    function followsContent(): boolean {
        return hasMeasuredExclusions && isTwoPanel();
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
        if (!followsContent()) return;
        if (measureTimeout) clearTimeout(measureTimeout);
        measureTimeout = setTimeout(() => {
            cacheDocumentExclusions();
            draw();
        }, 150);
    }

    new MutationObserver(records => {
        // The panels' own style and class only drive the fade and scrollbar, and the portrait's style its tilt
        const movesNothing = ({ attributeName, target }: MutationRecord): boolean => {
            const el = target as Element;
            if (attributeName !== 'style' && attributeName !== 'class') return false;
            if (el.matches('.left-panel, #projects-view')) return true;
            return attributeName === 'style' && el.matches('.profile-card-inner, .spotlight');
        };
        if (!records.every(movesNothing)) scheduleMeasure();
    }).observe(contentContainer, {
        subtree: true,
        childList: true,
        attributeFilter: ['class', 'style', 'hidden']
    });
    new MutationObserver(scheduleMeasure).observe(document.documentElement, { attributeFilter: ['lang', 'style'] });
    contentContainer.addEventListener('transitionend', e => {
        // Hover fades repaint without moving anything
        if (!/color$|^(box-shadow|opacity|filter)$/.test(e.propertyName)) scheduleMeasure();
    });

    window.addEventListener('site:themechange', () => {
        draw();
    });

    /** At most one redraw per frame: nothing changes between pointer events. */
    function requestDraw(): void {
        drawRafId ??= requestAnimationFrame(() => {
            drawRafId = null;
            draw();
        });
    }

    on(document, 'visibilitychange', () => {
        if (document.hidden) return;
        // The browser may have dropped the picture while the tab was hidden
        gridColor = '';
        draw();
    });

    on(
        window,
        'mousemove',
        (e: MouseEvent) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            requestDraw();
        },
        { passive: true }
    );

    // Not on window: mouseleave does not bubble, so it would never fire there
    on(document.documentElement, 'mouseleave', () => {
        mouseX = -1000;
        mouseY = -1000;
        requestDraw();
    });

    on(
        window,
        'touchmove',
        (e: TouchEvent) => {
            const touch = e.touches[0];
            if (touch) {
                mouseX = touch.clientX;
                mouseY = touch.clientY;
                requestDraw();
            }
        },
        { passive: true }
    );

    const endTouch = (): void => {
        setTimeout(() => {
            mouseX = -1000;
            mouseY = -1000;
            requestDraw();
        }, 200);
    };
    on(window, 'touchend', endTouch, { passive: true });
    on(window, 'touchcancel', endTouch, { passive: true });

    function renderStamp(color: string): void {
        if (!stampCtx) return;
        stampCtx.clearRect(0, 0, 4, 4);
        stampCtx.fillStyle = color;
        stampCtx.beginPath();
        stampCtx.arc(2, 2, 1.3, 0, Math.PI * 2);
        stampCtx.fill();
    }

    function renderGrid(target: CanvasRenderingContext2D, color: string): void {
        if (grid.width !== width || grid.height !== height) {
            // Assigning a size also clears the picture, but allocates it anew
            grid.width = width;
            grid.height = height;
        } else {
            target.clearRect(0, 0, width, height);
        }
        renderStamp(color);
        for (let column = 0; column < columns; column++) {
            if ((columnFades[column] ?? 0) <= 0) continue;
            const x = dotPosition(column) - 2;
            for (let row = 0; row < rows; row++) target.drawImage(stamp, x, dotPosition(row) - 2);
        }
        gridColor = color;
        isCanvasStale = true;
    }

    /** Puts the resting dots back in these cells, without those under text. */
    function restoreCells(target: CanvasRenderingContext2D, { left, top, right, bottom }: Cells): void {
        if (right <= left || bottom <= top) return;
        const x = left * DOT_SPACING;
        const y = top * DOT_SPACING;
        // The last cells can reach past the edge of the window
        const w = Math.min(right * DOT_SPACING, width) - x;
        const h = Math.min(bottom * DOT_SPACING, height) - y;
        target.clearRect(x, y, w, h);
        target.drawImage(grid, x, y, w, h, x, y, w, h);

        for (let column = left; column < right; column++) {
            for (let row = top; row < bottom; row++) {
                if (textFades[column * rows + row] === 0) {
                    target.clearRect(dotPosition(column) - 2, dotPosition(row) - 2, 4, 4);
                }
            }
        }
    }

    function draw(): void {
        if (!ctx || !gridCtx || width === 0 || height === 0) return;

        const isLight = document.body.classList.contains('light-theme');
        const touchRadius = isTwoPanel(width) ? 140 : 100;
        const touchRadiusSq = touchRadius * touchRadius;
        const defaultAlpha = (isLight ? LIGHT_BASE_ALPHA : DARK_BASE_ALPHA) * 0.7;
        const baseColor = `rgba(${isLight ? '0, 0, 0' : '255, 255, 255'}, ${defaultAlpha.toString()})`;

        if (gridColor !== baseColor) renderGrid(gridCtx, baseColor);

        // Between scrolls only the previous glow has to go
        restoreCells(ctx, isCanvasStale ? { left: 0, top: 0, right: columns, bottom: rows } : glowCells);
        isCanvasStale = false;
        glowCells = cellsWithin(mouseX - touchRadius, mouseY - touchRadius, mouseX + touchRadius, mouseY + touchRadius);

        const glowAlphaMax = isLight ? LIGHT_GLOW_ALPHA : DARK_GLOW_ALPHA;

        for (let column = glowCells.left; column < glowCells.right; column++) {
            const columnFade = columnFades[column] ?? 0;
            if (columnFade <= 0) continue;
            const x = dotPosition(column);

            for (let row = glowCells.top; row < glowCells.bottom; row++) {
                const textFade = textFades[column * rows + row] ?? 0;
                if (textFade === 0) continue;
                const y = dotPosition(row);
                const dx = mouseX - x;
                const dy = mouseY - y;
                const distSq = dx * dx + dy * dy;
                if (distSq >= touchRadiusSq) continue;

                const influence = 1 - Math.sqrt(distSq) / touchRadius;
                const radius = 1.3 + influence * 2.2 * textFade;
                const alpha = (defaultAlpha + influence * (glowAlphaMax - defaultAlpha)) * columnFade * textFade;

                // Lift the resting dot out of the picture before drawing its glow
                ctx.clearRect(x - 2, y - 2, 4, 4);
                ctx.beginPath();
                ctx.arc(x, y, radius, 0, Math.PI * 2);
                // A deeper blue on light: the bright one washes out against grey
                ctx.fillStyle = `rgba(${isLight ? '29, 78, 216' : '59, 130, 246'}, ${alpha.toString()})`;
                ctx.fill();
            }
        }
    }
}

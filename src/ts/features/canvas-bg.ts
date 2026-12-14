import { qs, on } from '../utils/dom';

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

interface PrecomputedDot {
    x: number;
    y: number;
    flankFade: number;
    /** 1 in the open, lower close to text, which also keeps the glow small there. */
    textFade: number;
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
    let wrapperTop = 0;
    let wrapperBottom = 0;

    let leftPanelRight = 0;
    let rightPanelLeft = 0;
    let hasCenterGutter = false;

    let cachedExclusionRects: CachedRect[] = [];
    let activeViewportExclusions: ActiveExclusion[] = [];
    let cachedGridDots: PrecomputedDot[] = [];
    const textRange = document.createRange();

    // The resting dots as one picture, so pointer movement only repaints the dots that glow
    const layer = document.createElement('canvas');
    const layerCtx = layer.getContext('2d');
    let layerColor = '';
    let isLayerStale = true;

    const DARK_BASE_ALPHA = 0.075;
    const DARK_GLOW_ALPHA = 0.9;
    const LIGHT_BASE_ALPHA = 0.12;
    const LIGHT_GLOW_ALPHA = 0.95;
    const DOT_SPACING = 28;
    const FADE_MARGIN = 100;

    // Dots vanish under text and images, and dim close by, so they still show between lines
    const TEXT_CLEARANCE = 6;
    const FADE_ZONE = 10;
    const NEAR_TEXT_FADE = 0.3;
    // Extra room where that is too tight: solid buttons need more than letters do
    const BUTTON_PADDING = 8;
    const LIST_PADDING = 3;

    const textSelectors = [
        '.name-title',
        '.subtitle',
        '#view-title',
        '.section-edu h2',
        '.section-skills h2',
        '.right-header h2',
        '.section-activity h2',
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
        '.page-section li',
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
        '.activity-item',
        '.header-cli-repo-link',
        '.hotkey-pill',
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
        if (window.innerWidth <= 1250) {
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

        /** Text cut off by the privacy page's box, or the bio must not clear dots. */
        const isClipped = (el: Element, box: DOMRect): boolean => {
            const clip = el.closest('.scroll-box, .bio-expandable')?.getBoundingClientRect();
            return !!clip && (box.bottom < clip.top || box.top > clip.bottom);
        };

        const paddingFor = (el: Element): number => {
            if (el.closest('.header-btn')) return BUTTON_PADDING;
            return el.closest('.section-edu, .section-skills') ? LIST_PADDING : 0;
        };

        const add = (box: DOMRect, el: Element, isCircle: boolean): void => {
            // Project cards are solid and hide their own dots. Clearing around their contents only emptied the gaps
            if (el.closest('.app-card')) return;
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
        const isDesktop = window.innerWidth > 1250 && leftPanelEl !== null;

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

        rebuildDotGridCache();
    }

    function rebuildDotGridCache(): void {
        cachedGridDots = [];
        isLayerStale = true;
        const isMobile = width <= 1250;
        const maxZone = TEXT_CLEARANCE + FADE_ZONE;
        const maxZoneSq = maxZone * maxZone;
        const clearSq = TEXT_CLEARANCE * TEXT_CLEARANCE;

        for (let x = DOT_SPACING / 2; x < width; x += DOT_SPACING) {
            const isLeftFlank = x < wrapperLeft;
            const isRightFlank = x > wrapperRight;
            const isInCenterGutter = hasCenterGutter && x > leftPanelRight && x < rightPanelLeft;

            for (let y = DOT_SPACING / 2; y < height; y += DOT_SPACING) {
                let dotFade: number;

                if (!isMobile) {
                    if (isInCenterGutter && y >= wrapperTop && y <= wrapperBottom) {
                        const gutterWidth = rightPanelLeft - leftPanelRight;
                        const normalized = (x - leftPanelRight) / gutterWidth;
                        dotFade = Math.sin(normalized * Math.PI) * 0.85;
                    } else if (isLeftFlank) {
                        dotFade = Math.min(1, Math.max(0, (wrapperLeft - x) / FADE_MARGIN));
                    } else if (isRightFlank) {
                        dotFade = Math.min(1, Math.max(0, (x - wrapperRight) / FADE_MARGIN));
                    } else {
                        // Dots directly above/below wrapper and panels remain visible
                        dotFade = 0.65;
                    }
                } else {
                    dotFade = 0.65;
                }

                if (dotFade <= 0) continue;
                let textFade = 1;

                if (activeViewportExclusions.length > 0) {
                    let minTextDistSq = 999999;

                    for (const r of activeViewportExclusions) {
                        // Fast early rejection: skip if dot is further than maxZone
                        if (x < r.left - maxZone || x > r.right + maxZone) continue;
                        if (y < r.top - maxZone || y > r.bottom + maxZone) continue;

                        let dSq: number;
                        if (r.isCircle) {
                            const dx = x - r.cx;
                            const dy = y - r.cy;
                            const distFromCenter = Math.sqrt(dx * dx + dy * dy);
                            const distToEdge = Math.max(0, distFromCenter - r.radius);
                            dSq = distToEdge * distToEdge;
                        } else {
                            const dx = Math.max(0, r.left - x, x - r.right);
                            const dy = Math.max(0, r.top - y, y - r.bottom);
                            dSq = dx * dx + dy * dy;
                        }

                        if (dSq < minTextDistSq) {
                            minTextDistSq = dSq;
                            if (minTextDistSq <= clearSq) break; // Exit immediately once inside exclusion
                        }
                    }

                    if (minTextDistSq <= clearSq) continue;

                    if (minTextDistSq < maxZoneSq) {
                        const dist = Math.sqrt(minTextDistSq);
                        textFade = NEAR_TEXT_FADE + ((1 - NEAR_TEXT_FADE) * (dist - TEXT_CLEARANCE)) / FADE_ZONE;
                        dotFade *= textFade;
                        if (dotFade <= 0.02) continue;
                    }
                }

                cachedGridDots.push({ x, y, flankFade: dotFade, textFade });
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
        wrapperTop = rect.top;
        wrapperBottom = rect.bottom;

        const leftPanel = document.querySelector<HTMLElement>('.left-panel');
        const rightPanel = document.querySelector<HTMLElement>('.right-panel');

        if (leftPanel && rightPanel && window.innerWidth > 1250) {
            const lpRect = leftPanel.getBoundingClientRect();
            const rpRect = rightPanel.getBoundingClientRect();
            // Both reach into the gap to hold their scrollbars, which the dots ignore
            leftPanelRight = lpRect.right + parseFloat(getComputedStyle(leftPanel).marginRight);
            rightPanelLeft = rpRect.left - parseFloat(getComputedStyle(rightPanel).marginLeft);
            hasCenterGutter = rightPanelLeft - leftPanelRight > 30;
        } else {
            hasCenterGutter = false;
        }

        if (hasMeasuredExclusions) {
            cacheDocumentExclusions();
        } else {
            rebuildDotGridCache();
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

    function initCanvasDimensions(): void {
        if (!canvas) return;
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;

        // On mobile (<= 1250px), bypass getBoundingClientRect() to avoid forced layout during bootup
        if (window.innerWidth <= 1250) {
            wrapperLeft = 0;
            wrapperRight = width;
            wrapperTop = 0;
            wrapperBottom = height;
            rebuildDotGridCache();
            draw();
            return;
        }

        if (contentContainer) {
            const rect = contentContainer.getBoundingClientRect();
            wrapperLeft = rect.left;
            wrapperRight = rect.right;
            wrapperTop = rect.top;
            wrapperBottom = rect.bottom;
        }

        rebuildDotGridCache();
        draw();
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

    function handleSmoothScroll(): void {
        if (!hasMeasuredExclusions) return;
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
            cacheDocumentExclusions();
            draw();
        }, 150);
    }

    new MutationObserver(records => {
        // The fade writes a style on every panel scroll, which moves nothing that needs measuring again
        const isFade = ({ attributeName, target }: MutationRecord): boolean =>
            attributeName === 'style' && (target as Element).matches('.left-panel, #projects-view');
        if (!records.every(isFade)) scheduleMeasure();
    }).observe(contentContainer, {
        subtree: true,
        childList: true,
        attributeFilter: ['class', 'style', 'hidden']
    });
    new MutationObserver(scheduleMeasure).observe(document.documentElement, { attributeFilter: ['lang', 'style'] });
    contentContainer.addEventListener('transitionend', scheduleMeasure);

    // The privacy page scrolls inside its own box
    const scrollBox = qs('.scroll-box');
    on(
        scrollBox,
        'scroll',
        () => {
            if (!hasMeasuredExclusions || scrollRafId !== null) return;
            scrollRafId = requestAnimationFrame(() => {
                scrollRafId = null;
                cacheDocumentExclusions();
                draw();
            });
        },
        { passive: true }
    );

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
        if (!document.hidden) draw();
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

    on(window, 'mouseleave', () => {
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

    on(
        window,
        'touchend',
        () => {
            setTimeout(() => {
                mouseX = -1000;
                mouseY = -1000;
                requestDraw();
            }, 200);
        },
        { passive: true }
    );

    function renderLayer(target: CanvasRenderingContext2D, color: string): void {
        // Assigning a size also clears the layer
        layer.width = width;
        layer.height = height;
        target.fillStyle = color;
        target.beginPath();
        for (const dot of cachedGridDots) {
            target.moveTo(dot.x + 1.3, dot.y);
            target.arc(dot.x, dot.y, 1.3, 0, Math.PI * 2);
        }
        target.fill();
        layerColor = color;
        isLayerStale = false;
    }

    function draw(): void {
        if (!ctx || !layerCtx || width === 0 || height === 0) return;

        const isLight = document.body.classList.contains('light-theme');
        const touchRadius = width <= 1250 ? 100 : 140;
        const touchRadiusSq = touchRadius * touchRadius;
        const defaultAlpha = (isLight ? LIGHT_BASE_ALPHA : DARK_BASE_ALPHA) * 0.7;
        const baseColor = `rgba(${isLight ? '0, 0, 0' : '255, 255, 255'}, ${defaultAlpha.toString()})`;

        if (isLayerStale || layerColor !== baseColor) renderLayer(layerCtx, baseColor);

        ctx.clearRect(0, 0, width, height);
        ctx.drawImage(layer, 0, 0);

        const glowAlphaMax = isLight ? LIGHT_GLOW_ALPHA : DARK_GLOW_ALPHA;

        for (const dot of cachedGridDots) {
            const dx = mouseX - dot.x;
            const dy = mouseY - dot.y;
            const distSq = dx * dx + dy * dy;
            if (distSq >= touchRadiusSq) continue;

            const influence = 1 - Math.sqrt(distSq) / touchRadius;
            const radius = 1.3 + influence * 2.2 * dot.textFade;
            const alpha = (defaultAlpha + influence * (glowAlphaMax - defaultAlpha)) * dot.flankFade;

            // Lift the resting dot out of the picture before drawing its glow
            ctx.clearRect(dot.x - 2, dot.y - 2, 4, 4);
            ctx.beginPath();
            ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
            // A deeper blue on light: the bright one washes out against grey
            ctx.fillStyle = `rgba(${isLight ? '29, 78, 216' : '59, 130, 246'}, ${alpha.toString()})`;
            ctx.fill();
        }
    }
}

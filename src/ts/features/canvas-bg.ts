import { qs, on } from '../utils/dom';

interface CachedRect {
    pageLeft: number;
    pageTop: number;
    width: number;
    height: number;
    isRightPanel: boolean;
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
    let isAnimating = false;
    let stopTimeout: ReturnType<typeof setTimeout> | null = null;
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

    const DARK_BASE_ALPHA = 0.12;
    const DARK_GLOW_ALPHA = 0.9;
    const LIGHT_BASE_ALPHA = 0.12;
    const LIGHT_GLOW_ALPHA = 0.95;
    const DOT_SPACING = 28;
    const FADE_MARGIN = 100;

    const TEXT_CLEARANCE = 4;
    const FADE_ZONE = 6;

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
        '.sub-skill-item > .item-trigger',
        '.app-content h3',
        '.app-content p',
        '.activity-title',
        '.activity-desc',
        '.activity-time',
        '.m-inspector-desc'
    ];

    const visualSelectors = [
        '.profile-img',
        '.profile-links a svg',
        '.profile-links button svg',
        '.cv-action-wrapper',
        '.bio-hint',
        '.filter-trigger',
        '.app-img-container img',
        '.app-img-container svg',
        '.app-status-badge',
        '.btn-primary',
        '.btn-secondary',
        '.m-pill',
        '.stat-pill',
        '.activity-item'
    ];

    function isElementVisible(el: HTMLElement): boolean {
        if (el.offsetWidth === 0 || el.offsetHeight === 0) return false;

        const eduDrawer = el.closest('.edu-vertical-drawer');
        if (eduDrawer) {
            const eduGroup = el.closest('.edu-group');
            if (!eduGroup || !eduGroup.classList.contains('is-expanded')) return false;
        }

        const bioExpandable = el.closest('.bio-expandable');
        if (bioExpandable) {
            const bioCard = el.closest('.bio-card');
            if (!bioCard || !bioCard.classList.contains('is-expanded')) return false;
        }

        const skillDrawer = el.closest('.skill-vertical-drawer');
        if (skillDrawer) {
            const skillGroup = el.closest('.skill-group');
            if (!skillGroup || !skillGroup.classList.contains('is-expanded')) return false;
        }

        const inspector = el.closest('.m-inspector-card');
        if (inspector && !inspector.classList.contains('is-open')) return false;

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

        const rightPanelEl = document.querySelector<HTMLElement>('.right-panel');
        const leftPanelEl = document.querySelector<HTMLElement>('.left-panel');
        const isDesktop = leftPanelEl !== null;

        /** The scroll offset to add so a measured box survives later scrolling. */
        const scrollContext = (el: Element): { inRightPanel: boolean; scrollY: number } => {
            const inRightPanel = isDesktop && !!el.closest('.right-panel');
            if (inRightPanel) return { inRightPanel, scrollY: rightPanelEl?.scrollTop ?? 0 };
            const inLeftPanel = !!leftPanelEl && !!el.closest('.left-panel');
            return { inRightPanel, scrollY: inLeftPanel ? leftPanelEl.scrollTop : window.scrollY };
        };

        /** Text scrolled out of the privacy page's box must not clear dots outside it. */
        const isClipped = (el: Element, box: DOMRect): boolean => {
            const clip = el.closest('.scroll-box')?.getBoundingClientRect();
            return !!clip && (box.bottom < clip.top || box.top > clip.bottom);
        };

        const add = (box: DOMRect, el: Element, isCircle: boolean): void => {
            if (box.width <= 0 || box.height <= 0 || isClipped(el, box)) return;
            const { inRightPanel, scrollY } = scrollContext(el);
            cachedExclusionRects.push({
                pageLeft: box.left,
                pageTop: box.top + scrollY,
                width: box.width,
                height: box.height,
                isRightPanel: inRightPanel,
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
        const rightPanelEl = document.querySelector<HTMLElement>('.right-panel');
        const leftPanelEl = document.querySelector<HTMLElement>('.left-panel');
        const isDesktop = window.innerWidth > 1250 && leftPanelEl !== null;

        const windowScrollY = window.scrollY;
        const leftScrollY = isDesktop && leftPanelEl ? leftPanelEl.scrollTop : 0;
        const rightScrollY = isDesktop && rightPanelEl ? rightPanelEl.scrollTop : 0;

        activeViewportExclusions = [];
        for (const item of cachedExclusionRects) {
            const scrollOffset = isDesktop ? (item.isRightPanel ? rightScrollY : leftScrollY) : windowScrollY;

            const top = item.pageTop - scrollOffset;
            const bottom = top + item.height;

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
                        dotFade *= (dist - TEXT_CLEARANCE) / FADE_ZONE;
                        if (dotFade <= 0.02) continue;
                    }
                }

                cachedGridDots.push({ x, y, flankFade: dotFade });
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
            leftPanelRight = lpRect.right;
            rightPanelLeft = rpRect.left;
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

    const rightPanel = document.querySelector<HTMLElement>('.right-panel');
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

    new MutationObserver(scheduleMeasure).observe(contentContainer, {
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

    function renderLoop(): void {
        if (!isAnimating) return;
        draw();
        requestAnimationFrame(renderLoop);
    }

    function wakeAnimation(): void {
        if (!isAnimating) {
            isAnimating = true;
            requestAnimationFrame(renderLoop);
        }
        if (stopTimeout) clearTimeout(stopTimeout);
        stopTimeout = setTimeout(() => {
            isAnimating = false;
            draw();
        }, 400);
    }

    on(document, 'visibilitychange', () => {
        if (document.hidden) {
            isAnimating = false;
            if (stopTimeout) clearTimeout(stopTimeout);
        } else {
            draw();
        }
    });

    on(
        window,
        'mousemove',
        (e: MouseEvent) => {
            mouseX = e.clientX;
            mouseY = e.clientY;
            wakeAnimation();
        },
        { passive: true }
    );

    on(window, 'mouseleave', () => {
        mouseX = -1000;
        mouseY = -1000;
        wakeAnimation();
    });

    on(
        window,
        'touchmove',
        (e: TouchEvent) => {
            const touch = e.touches[0];
            if (touch) {
                mouseX = touch.clientX;
                mouseY = touch.clientY;
                wakeAnimation();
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
                wakeAnimation();
            }, 200);
        },
        { passive: true }
    );

    interface ActiveDot {
        x: number;
        y: number;
        distSq: number;
        flankFade: number;
    }

    function draw(): void {
        if (!ctx) return;
        ctx.clearRect(0, 0, width, height);

        const isLight = document.body.classList.contains('light-theme');
        const isMobile = width <= 1250;
        const baseColor = isLight ? 'rgba(0, 0, 0, ' : 'rgba(255, 255, 255, ';
        const touchRadius = isMobile ? 100 : 140;
        const touchRadiusSq = touchRadius * touchRadius;
        const defaultAlpha = (isLight ? LIGHT_BASE_ALPHA : DARK_BASE_ALPHA) * 0.7;

        ctx.beginPath();
        ctx.fillStyle = `${baseColor}${defaultAlpha.toString()})`;

        const activeDots: ActiveDot[] = [];

        for (const dot of cachedGridDots) {
            const dx = mouseX - dot.x;
            const dy = mouseY - dot.y;
            const distSq = dx * dx + dy * dy;

            if (distSq < touchRadiusSq) {
                activeDots.push({ x: dot.x, y: dot.y, distSq, flankFade: dot.flankFade });
            } else {
                ctx.moveTo(dot.x + 1.3, dot.y);
                ctx.arc(dot.x, dot.y, 1.3, 0, Math.PI * 2);
            }
        }
        ctx.fill();

        const glowAlphaMax = isLight ? LIGHT_GLOW_ALPHA : DARK_GLOW_ALPHA;

        for (const dot of activeDots) {
            const dist = Math.sqrt(dot.distSq);
            const influence = 1 - dist / touchRadius;
            const radius = 1.3 + influence * 2.2;
            const alpha = (defaultAlpha + influence * (glowAlphaMax - defaultAlpha)) * dot.flankFade;

            ctx.beginPath();
            ctx.arc(dot.x, dot.y, radius, 0, Math.PI * 2);
            // A deeper blue on light: the bright one washes out against grey
            ctx.fillStyle = `rgba(${isLight ? '29, 78, 216' : '59, 130, 246'}, ${alpha.toString()})`;
            ctx.fill();
        }
    }
}

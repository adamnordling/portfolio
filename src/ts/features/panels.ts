import { isTwoPanel } from '../utils/dom';

export function initPanels(): void {
    trackScrolling();
    initZoneScrolling();
}

/** The fade is full size here. At least `--top-fade` in layout.css. */
const MAX_FADE_PX = 120;

/** Tells the top-edge fade and the scrollbar how far each panel has scrolled. */
function trackScrolling(): void {
    document.querySelectorAll<HTMLElement>('.left-panel, #projects-view').forEach(panel => {
        let lastScrolled = 0;
        const update = (): void => {
            const { scrollTop, scrollHeight, clientHeight } = panel;
            const range = scrollHeight - clientHeight;
            // Only the scrollbar uses this one, so it does not repaint the panel
            if (range > 0) panel.style.setProperty('--progress', `${String((scrollTop / range) * 100)}%`);

            // Every write repaints the panel, so stop once the fade no longer changes
            const scrolled = Math.min(scrollTop, MAX_FADE_PX);
            if (scrolled === lastScrolled) return;
            lastScrolled = scrolled;
            panel.style.setProperty('--scrolled', `${String(scrolled)}px`);
        };
        panel.addEventListener('scroll', update, { passive: true });

        // Without a scroll, the bar also moves when something unfolds or the window changes
        const observer = new ResizeObserver(update);
        observer.observe(panel);
        for (const child of panel.children) observer.observe(child);
    });
}

/**
 * The wheel over the margins scrolls the nearest panel. A panel's scrollbar shows only
 * while the pointer is between its side of the frame and the middle line.
 */
function initZoneScrolling(): void {
    const leftPanel = document.querySelector<HTMLElement>('.left-panel');
    const rightPanel = document.querySelector<HTMLElement>('.right-panel');
    const divider = document.querySelector<HTMLElement>('.panel-divider');
    const projects = document.querySelector<HTMLElement>('#projects-view');
    if (!leftPanel || !rightPanel || !projects) return;

    let cachedDividerX = 0;
    let frameLeft = 0;
    let frameRight = 0;
    const updateDividerX = (): void => {
        // One column has no divider, and measuring would force a layout while the page starts
        if (!isTwoPanel()) return;
        cachedDividerX = divider
            ? divider.getBoundingClientRect().left + divider.offsetWidth / 2
            : window.innerWidth / 2;
        frameLeft = leftPanel.getBoundingClientRect().left;
        frameRight = rightPanel.getBoundingClientRect().right;
    };
    updateDividerX();
    window.addEventListener('resize', updateDividerX, { passive: true });

    const aim = (panel: HTMLElement | null): void => {
        leftPanel.classList.toggle('is-aimed', panel === leftPanel);
        projects.classList.toggle('is-aimed', panel === projects);
    };
    window.addEventListener(
        'pointermove',
        (e: PointerEvent) => {
            const inFrame = e.clientX >= frameLeft && e.clientX <= frameRight;
            aim(inFrame ? (e.clientX < cachedDividerX ? leftPanel : projects) : null);
        },
        { passive: true }
    );
    document.documentElement.addEventListener('pointerleave', () => {
        aim(null);
    });

    window.addEventListener(
        'wheel',
        (e: WheelEvent) => {
            // Ctrl+wheel and trackpad pinches zoom the page
            if (!isTwoPanel() || e.ctrlKey) return;

            // 1. Ignore horizontal swipes or micro-jitter on trackpads
            if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || Math.abs(e.deltaY) < 1) return;

            const target = e.target as HTMLElement | null;
            const isInsideLeft = !!target?.closest('.left-panel');
            const isInsideRight = !!target?.closest('#projects-view');

            // 2. Only forward wheel events if cursor is outside both panels (gutter / margins)
            if (!isInsideLeft && !isInsideRight) {
                const targetPanel = e.clientX < cachedDividerX ? leftPanel : projects;
                targetPanel.scrollBy({ top: e.deltaY, behavior: 'auto' });
            }
        },
        { passive: true }
    );
}

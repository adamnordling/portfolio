import { isModalOpen } from './modal';

export function initPanels(): void {
    initTopEdgeMask();
    initZoneScrolling();
}

/** Toggles the top-edge gradient mask once a panel has scrolled down. */
function initTopEdgeMask(): void {
    document.querySelectorAll<HTMLElement>('.left-panel, .right-panel').forEach(panel => {
        panel.addEventListener(
            'scroll',
            () => {
                panel.classList.toggle('is-scrolled-top', panel.scrollTop > 8);
            },
            { passive: true }
        );
    });
}

/** Wheel events over the margins scroll the nearest panel. */
function initZoneScrolling(): void {
    const leftPanel = document.querySelector<HTMLElement>('.left-panel');
    const rightPanel = document.querySelector<HTMLElement>('.right-panel');
    const divider = document.querySelector<HTMLElement>('.panel-divider');
    if (!leftPanel || !rightPanel) return;

    let cachedDividerX = 0;
    const updateDividerX = (): void => {
        cachedDividerX = divider
            ? divider.getBoundingClientRect().left + divider.offsetWidth / 2
            : window.innerWidth / 2;
    };
    updateDividerX();
    window.addEventListener('resize', updateDividerX, { passive: true });

    window.addEventListener(
        'wheel',
        (e: WheelEvent) => {
            if (window.innerWidth <= 1250) return;

            // 1. Never scroll background if CV Modal is open
            if (isModalOpen()) return;

            // 2. Ignore horizontal swipes or micro-jitter on trackpads
            if (Math.abs(e.deltaY) <= Math.abs(e.deltaX) || Math.abs(e.deltaY) < 1) return;

            const target = e.target as HTMLElement | null;
            const isInsideLeft = !!target?.closest('.left-panel');
            const isInsideRight = !!target?.closest('.right-panel');

            // 3. Only forward wheel events if cursor is outside both panels (gutter / margins)
            if (!isInsideLeft && !isInsideRight) {
                const targetPanel = e.clientX < cachedDividerX ? leftPanel : rightPanel;
                targetPanel.scrollBy({ top: e.deltaY, behavior: 'auto' });
            }
        },
        { passive: true }
    );
}

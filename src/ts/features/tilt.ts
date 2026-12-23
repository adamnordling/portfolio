import { qs, on, prefersReducedMotion, restingRect } from '../utils/dom';

/** Tilts the portrait towards a hovering mouse or a pressing finger. */
export function initCardTilt(): void {
    const container = qs('.profile-card-container');
    const card = qs('.profile-card-inner');
    const spotlight = qs('.spotlight');

    if (!container || !card) return;

    // Explicit non-null bindings preserve narrowing across hoisted function closures
    const cardContainer: HTMLElement = container;
    const cardElement: HTMLElement = card;

    let mouseX = 0;
    let mouseY = 0;
    let isHovering = false;
    let rafId: number | null = null;

    // For touch, enter and leave come with the press and the release, or when a scroll takes over
    on(cardContainer, 'pointerenter', () => {
        isHovering = true;
        cardElement.style.transition = 'transform 120ms ease-out, box-shadow 200ms ease-out';
    });

    function updateTilt(): void {
        if (!isHovering) return;

        // Measured every time, as the page can move under a pointer that stays on the portrait
        const { left, top, width, height } = restingRect(cardContainer);
        const x = mouseX - left;
        const y = mouseY - top;
        const centerX = width / 2;
        const centerY = height / 2;

        const rotateX = -((y - centerY) / centerY) * 10;
        const rotateY = ((x - centerX) / centerX) * 10;

        cardElement.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.02)`;

        // A glow in the accent colour of either theme
        cardElement.style.boxShadow =
            '0 0 0 2px var(--accent), 0 14px 34px -2px color-mix(in srgb, var(--accent) 38%, transparent)';

        if (spotlight) {
            spotlight.style.opacity = '1';
            spotlight.style.background = `radial-gradient(circle at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(255, 255, 255, 0.18), transparent 55%)`;
        }

        rafId = null;
    }

    const track = (e: PointerEvent): void => {
        if (prefersReducedMotion()) return;
        mouseX = e.clientX;
        mouseY = e.clientY;

        if (rafId === null) {
            rafId = requestAnimationFrame(updateTilt);
        }
    };

    // A finger that holds still sends no move
    on(cardContainer, 'pointerdown', track, { passive: true });
    on(cardContainer, 'pointermove', track, { passive: true });

    on(cardContainer, 'pointerleave', () => {
        isHovering = false;
        if (rafId !== null) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        cardElement.style.transition =
            'transform 1000ms cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 1000ms cubic-bezier(0.34, 1.56, 0.64, 1)';
        cardElement.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
        cardElement.style.boxShadow = '';
        if (spotlight) spotlight.style.opacity = '0';
    });
}

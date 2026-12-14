import { qs, on, prefersReducedMotion } from '../utils/dom';

/** Tilts the portrait towards a hovering mouse or a pressing finger. */
export function initCardTilt(): void {
    if (prefersReducedMotion()) return;

    const container = qs('.profile-card-container');
    const card = qs('.profile-card-inner');
    const spotlight = qs('.spotlight');

    if (!container || !card) return;

    // Explicit non-null bindings preserve narrowing across hoisted function closures
    const cardContainer: HTMLElement = container;
    const cardElement: HTMLElement = card;

    let containerRect: DOMRect | null = null;
    let mouseX = 0;
    let mouseY = 0;
    let isHovering = false;
    let rafId: number | null = null;

    // For touch, enter and leave come with the press and the release, or when a scroll takes over
    on(cardContainer, 'pointerenter', () => {
        containerRect = cardContainer.getBoundingClientRect();
        isHovering = true;
        cardElement.style.transition = 'transform 120ms ease-out, box-shadow 200ms ease-out';
    });

    on(
        window,
        'resize',
        () => {
            if (isHovering) {
                containerRect = cardContainer.getBoundingClientRect();
            }
        },
        { passive: true }
    );

    function updateTilt(): void {
        if (!isHovering) return;

        if (!containerRect) {
            containerRect = cardContainer.getBoundingClientRect();
        }

        const x = mouseX - containerRect.left;
        const y = mouseY - containerRect.top;
        const centerX = containerRect.width / 2;
        const centerY = containerRect.height / 2;

        const rotateX = -((y - centerY) / centerY) * 10;
        const rotateY = ((x - centerX) / centerX) * 10;

        cardElement.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) scale(1.02)`;

        // Apply dynamic blue glow on hover in BOTH dark and light mode
        const isLight = document.body.classList.contains('light-theme');
        const glowColor = isLight ? 'rgba(29, 78, 216, 0.35)' : 'rgba(59, 130, 246, 0.4)';
        cardElement.style.boxShadow = `0 0 0 2px var(--accent), 0 14px 34px -2px ${glowColor}`;

        if (spotlight) {
            spotlight.style.opacity = '1';
            spotlight.style.background = `radial-gradient(circle at ${x.toFixed(0)}px ${y.toFixed(0)}px, rgba(255, 255, 255, 0.18), transparent 55%)`;
        }

        rafId = null;
    }

    const track = (e: PointerEvent): void => {
        // Tapping the menu below the portrait must not swing it away under the finger
        if (e.pointerType !== 'mouse' && (e.target as Element).closest('.profile-img-menu')) return;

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
        containerRect = null;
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

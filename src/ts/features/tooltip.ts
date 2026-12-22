import { on } from '../utils/dom';

const DELAY_MS = 350;
const GAP = 8;
/** Below these the tooltip would cover the name, so theirs goes above. */
const PLACED_ABOVE = '.profile-links';

/** Draws `title` texts in the site's style. The attribute stays the source, so translations still work. */
export function initTooltips(): void {
    // Touch screens have no hover, and never showed the native ones
    if (!window.matchMedia('(hover: hover)').matches) return;

    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    // The title or aria-label already tells screen readers
    tooltip.setAttribute('aria-hidden', 'true');
    tooltip.hidden = true;
    document.body.append(tooltip);

    let owner: HTMLElement | null = null;
    /** Held while hovering, so the browser does not draw its own on top. */
    let heldTitle: string | null = null;
    let timer: ReturnType<typeof setTimeout> | undefined;

    /** Hides the tooltip but keeps the native title held, as the pointer may still be over the element. */
    const dismiss = (): void => {
        clearTimeout(timer);
        tooltip.hidden = true;
    };

    /** Done with the element: puts its native title back. */
    const hide = (): void => {
        dismiss();
        // A language switch may have written a new title in the meantime
        if (owner && heldTitle !== null && !owner.hasAttribute('title')) owner.setAttribute('title', heldTitle);
        owner = null;
        heldTitle = null;
    };

    const place = (target: HTMLElement): void => {
        const box = target.getBoundingClientRect();
        const { offsetWidth: width, offsetHeight: height } = tooltip;
        const left = Math.min(Math.max(box.left + (box.width - width) / 2, GAP), window.innerWidth - width - GAP);
        const above = box.top - height - GAP;
        const below = box.bottom + GAP;
        const prefersAbove = target.closest(PLACED_ABOVE) !== null && above >= 0;
        const top = prefersAbove || below + height > window.innerHeight ? above : below;
        tooltip.style.left = `${left.toString()}px`;
        tooltip.style.top = `${top.toString()}px`;
    };

    const show = (target: HTMLElement, holdTitle: boolean): void => {
        const text = target.getAttribute('title');
        if (!text) return;

        owner = target;
        if (holdTitle) {
            heldTitle = text;
            target.removeAttribute('title');
        }
        timer = setTimeout(() => {
            tooltip.textContent = text;
            tooltip.hidden = false;
            place(target);
        }, DELAY_MS);
    };

    const enter = (node: EventTarget | null, holdTitle: boolean): void => {
        if (!(node instanceof Element) || owner?.contains(node)) return;
        hide();
        // The title of a frame is only its name for screen readers
        const target = node.closest<HTMLElement>('[title]:not(iframe)');
        if (target) show(target, holdTitle);
    };

    on(document, 'pointerover', e => {
        enter(e.target, true);
    });
    on(document, 'focusin', e => {
        if (e.target instanceof Element && e.target.matches(':focus-visible')) enter(e.target, false);
    });
    on(document, 'focusout', hide);
    // Restoring the title here would let the browser draw its own tooltip over a still hovered element
    on(document, 'pointerdown', dismiss);
    on(document, 'keydown', e => {
        if (e.key === 'Escape') dismiss();
    });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('scroll', dismiss, { capture: true, passive: true });
    window.addEventListener('site:languagechange', hide);
}

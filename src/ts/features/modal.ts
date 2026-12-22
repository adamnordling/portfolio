import { qs, qsa, on } from '../utils/dom';

let previousActiveElement: HTMLElement | null = null;

/** Everything the open CV covers. */
const BEHIND_MODAL = '.portfolio-wrapper, .site-header, .mobile-footer, .skip-link';

function getFocusableElements(element: HTMLElement): HTMLElement[] {
    return qsa('button, [href], iframe, input, select, textarea, [tabindex]:not([tabindex="-1"])', element).filter(
        // The viewer and its phone version are both in the page, and only one of them is displayed
        el =>
            !el.hasAttribute('disabled') &&
            el.getAttribute('aria-hidden') !== 'true' &&
            el.getClientRects().length > 0
    );
}

function openModal(): void {
    const cvModal = qs('#cv-modal');
    if (!cvModal) return;

    // Read before `inert` takes focus away from it
    previousActiveElement = document.activeElement as HTMLElement | null;
    qsa(BEHIND_MODAL).forEach(el => {
        el.setAttribute('inert', '');
    });

    cvModal.classList.add('is-open');
    cvModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    // Only where it is displayed: a phone would download the file instead
    const cvIframe = cvModal.querySelector('iframe');
    if (cvIframe && cvIframe.getClientRects().length > 0) {
        // Differs on the first opening, and after a language switch
        const dataSrc = cvIframe.getAttribute('data-src');
        if (dataSrc && dataSrc !== cvIframe.getAttribute('src')) cvIframe.setAttribute('src', dataSrc);
    }

    const focusables = getFocusableElements(cvModal);
    focusables[0]?.focus();
}

export function closeModal(): void {
    const cvModal = qs('#cv-modal');
    if (!cvModal) return;

    qsa(BEHIND_MODAL).forEach(el => {
        el.removeAttribute('inert');
    });

    cvModal.classList.remove('is-open');
    cvModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    // Smoothly restore focus to the button that triggered the modal
    if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
        requestAnimationFrame(() => {
            previousActiveElement?.focus();
        });
    }
}

export function isModalOpen(): boolean {
    const cvModal = qs('#cv-modal');
    return cvModal?.classList.contains('is-open') ?? false;
}

export function initModal(): void {
    const openCvBtn = qs('#open-cv-modal');
    const closeCvBtn = qs('#close-cv-modal');
    const cvModal = qs('#cv-modal');

    on(openCvBtn, 'click', openModal);
    on(closeCvBtn, 'click', closeModal);

    if (cvModal) {
        on(cvModal, 'click', (e: MouseEvent) => {
            if (e.target === cvModal) closeModal();
        });

        on(cvModal, 'keydown', (e: KeyboardEvent) => {
            if (!cvModal.classList.contains('is-open')) return;

            if (e.key === 'Escape') {
                e.preventDefault();
                closeModal();
                return;
            }

            if (e.key === 'Tab') {
                const focusables = getFocusableElements(cvModal);
                const first = focusables[0];
                const last = focusables.at(-1);
                if (!first || !last) return;

                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault();
                    last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault();
                    first.focus();
                }
            }
        });
    }
}

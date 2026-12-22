import { qs, on } from '../utils/dom';

export function initClipboard(): void {
    const emailCopyBtn = qs('#email-copy-btn');
    const emailToast = qs('#email-toast');
    let toastTimeout: ReturnType<typeof setTimeout> | null = null;

    if (!emailCopyBtn || !emailToast) return;

    // Stored as character codes so the address never appears as plain text
    const EMAIL_BYTES = [
        97, 100, 97, 109, 110, 111, 114, 100, 108, 105, 110, 103, 64, 108, 105, 118, 101, 46, 115, 101
    ];

    function handleCopy(): void {
        // Built in memory only at the moment of the click
        const email = String.fromCharCode(...EMAIL_BYTES);

        // Only confirm a copy that actually happened
        void navigator.clipboard
            .writeText(email)
            .then(() => {
                if (!emailToast) return;
                // Written here and not in index.html, where search engines took it for page text
                emailToast.innerHTML = `
                    <span class="toast-checkmark" aria-hidden="true">✓</span>
                    <span lang="en">Copied to clipboard</span>
                    <span lang="sv">Kopierat till urklipp</span>
                `;
                emailToast.classList.add('is-visible');

                if (toastTimeout) clearTimeout(toastTimeout);
                toastTimeout = setTimeout(() => {
                    emailToast.classList.remove('is-visible');
                }, 2200);
            })
            .catch((err: unknown) => {
                console.warn('Clipboard write failed:', err);
            });
    }

    on(emailCopyBtn, 'click', e => {
        e.preventDefault();
        handleCopy();
    });
}

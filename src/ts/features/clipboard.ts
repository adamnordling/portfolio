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

    // The texts are here and not in index.html, where search engines took them for page text
    const showToast = (html: string, visibleMs: number): void => {
        emailToast.innerHTML = html;
        emailToast.classList.add('is-visible');
        emailCopyBtn.classList.remove('is-copied');

        if (toastTimeout) clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            emailToast.classList.remove('is-visible');
            emailCopyBtn.classList.remove('is-copied');
        }, visibleMs);
    };

    const handleCopy = async (): Promise<void> => {
        // Built in memory only at the moment of the click
        const email = String.fromCharCode(...EMAIL_BYTES);

        try {
            await navigator.clipboard.writeText(email);
        } catch (err: unknown) {
            // Refused, or no clipboard at all. The address itself is never shown
            console.warn('Clipboard write failed:', err);
            showToast(
                `
                    <span lang="en">Could not copy, message me on LinkedIn</span>
                    <span lang="sv">Kunde inte kopiera, skriv till mig på LinkedIn</span>
                `,
                5000
            );
            return;
        }

        // Only confirm a copy that actually happened
        showToast(
            `
                <span class="toast-checkmark" aria-hidden="true">✓</span>
                <span lang="en">Copied to clipboard</span>
                <span lang="sv">Kopierat till urklipp</span>
            `,
            2200
        );
        // The envelope is a checkmark for as long as the text shows
        emailCopyBtn.classList.add('is-copied');
    };

    on(emailCopyBtn, 'click', e => {
        e.preventDefault();
        void handleCopy();
    });
}

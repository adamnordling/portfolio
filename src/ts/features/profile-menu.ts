export function initProfileMenu(): void {
    const card = document.getElementById('profile-card');
    const trigger = document.getElementById('profile-card-trigger');
    const copyBtn = document.getElementById('copy-img-link-btn');
    const idleText = document.getElementById('copy-img-idle');
    const doneText = document.getElementById('copy-img-done');
    if (!card || !trigger) return;

    const toggleMenu = (open?: boolean): void => {
        const isOpen = open !== undefined ? open : !card.classList.contains('profile-menu-open');
        card.classList.toggle('profile-menu-open', isOpen);
        trigger.setAttribute('aria-expanded', String(isOpen));

        if (isOpen) {
            const firstItem = card.querySelector<HTMLElement>('.profile-menu-item');
            firstItem?.focus();
        }
    };

    // Right-click on PC
    card.addEventListener('contextmenu', (e: MouseEvent) => {
        e.preventDefault();
        toggleMenu(true);
    });

    // A hidden extra: three quick clicks flip the portrait like a coin
    const coin = card.parentElement;
    let clickStreak = 0;
    let lastClick = 0;
    coin?.addEventListener('animationend', () => {
        coin.classList.remove('is-spinning');
    });

    // Click, tap, Enter or Space (the trigger button fires click for both keys)
    card.addEventListener('click', (e: MouseEvent) => {
        // If clicking an action item inside the menu, let the action run (do not close prematurely)
        if ((e.target as HTMLElement).closest('.profile-menu-item')) return;
        // `detail` is 0 for Enter and Space, which should only ever open the menu
        clickStreak = e.detail > 0 && e.timeStamp - lastClick < 500 ? clickStreak + 1 : 1;
        lastClick = e.timeStamp;
        if (clickStreak === 3) {
            clickStreak = 0;
            toggleMenu(false);
            coin?.classList.add('is-spinning');
            return;
        }
        toggleMenu();
    });

    // Click outside to dismiss
    document.addEventListener('click', (e: MouseEvent) => {
        if (!card.contains(e.target as Node)) {
            toggleMenu(false);
        }
    });

    // Dismiss menu ONLY when Tab navigates away to another element on the page
    card.addEventListener('focusout', (e: FocusEvent) => {
        // e.relatedTarget is only present when moving to another element on the page.
        // If you switch browser tabs or open in a new tab, relatedTarget is null, so it does NOT close or trap focus!
        if (e.relatedTarget && !card.contains(e.relatedTarget as Node)) {
            toggleMenu(false);
        }
    });

    // Copy High-Res Link Action (profile-600.webp)
    if (copyBtn && idleText && doneText) {
        let resetTimer: ReturnType<typeof setTimeout> | undefined;
        copyBtn.addEventListener('click', e => {
            e.stopPropagation();
            const imgUrl = `${window.location.origin}/assets/profile-600.webp`;
            navigator.clipboard
                .writeText(imgUrl)
                .then(() => {
                    idleText.hidden = true;
                    doneText.hidden = false;
                    // A second copy restarts the confirmation rather than cutting it short
                    clearTimeout(resetTimer);
                    resetTimer = setTimeout(() => {
                        idleText.hidden = false;
                        doneText.hidden = true;
                    }, 1200);
                })
                .catch((err: unknown) => {
                    console.warn('Clipboard write failed:', err);
                });
        });
    }
}

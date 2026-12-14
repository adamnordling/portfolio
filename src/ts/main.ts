import { initTheme } from './core/theme';
import { initI18n } from './core/i18n';
import { initShortcuts } from './core/shortcuts';
import { initBio } from './features/bio';
import { initCanvasBackground } from './features/canvas-bg';
import { initClipboard } from './features/clipboard';
import { initEducation } from './features/education';
import { initProjectFilter } from './features/filter';
import { initModal } from './features/modal';
import { initPanels } from './features/panels';
import { initProfileMenu } from './features/profile-menu';
import { initSkills } from './features/skills';
import { initTelemetry } from './features/telemetry';
import { initCardTilt } from './features/tilt';
import { loadGitHubActivity } from './services/github';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Critical visual setup
    initTheme();
    initI18n();
    initBio();
    initEducation();
    initSkills();
    initProjectFilter();
    initModal();
    initProfileMenu();
    initPanels();

    // 2. Schedule secondary background widgets in an idle slice to prevent long-task TBT
    const scheduleSecondary = (cb: () => void): void => {
        if ('requestIdleCallback' in window) {
            window.requestIdleCallback(cb, { timeout: 1500 });
        } else {
            setTimeout(cb, 100);
        }
    };

    scheduleSecondary(() => {
        document.querySelectorAll('.footer-year').forEach(el => {
            el.textContent = String(new Date().getFullYear());
        });
        initCanvasBackground();
        initCardTilt();
        initClipboard();
        initShortcuts();
        initTelemetry();
    });

    initLazyGitHubActivity();

    if ('serviceWorker' in navigator) {
        navigator.serviceWorker
            .getRegistrations()
            .then(regs => {
                for (const r of regs) {
                    void r.unregister();
                }
            })
            .catch(() => {});
    }
});

function initLazyGitHubActivity(): void {
    const activityFeed = document.getElementById('activity-feed');
    if (!activityFeed) return;

    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(
            entries => {
                if (entries[0]?.isIntersecting) {
                    observer.disconnect();
                    void loadGitHubActivity();
                }
            },
            { rootMargin: '300px' }
        );
        observer.observe(activityFeed);
    } else {
        setTimeout(() => {
            void loadGitHubActivity();
        }, 3000);
    }
}

import { initTheme } from './core/theme';
import { initI18n } from './core/i18n';
import { initKeyboard } from './core/keyboard';
import { initBio } from './features/bio';
import { initBackToTop } from './features/back-to-top';
import { initCanvasBackground } from './features/canvas-bg';
import { initClipboard } from './features/clipboard';
import { initEducation } from './features/education';
import { initProjectFilter } from './features/filter';
import { initProjectText } from './features/project-text';
import { initModal } from './features/modal';
import { initPanels } from './features/panels';
import { initProfileMenu } from './features/profile-menu';
import { initSkills } from './features/skills';
import { initCardTilt } from './features/tilt';
import { initTooltips } from './features/tooltip';
import { loadGitHubActivity } from './services/github';
import { whenIdle } from './utils/dom';

document.addEventListener('DOMContentLoaded', () => {
    // 1. Critical visual setup
    initTheme();
    initI18n();
    initBio();
    initEducation();
    initSkills();
    initProjectFilter();
    initProjectText();
    initModal();
    initProfileMenu();
    initPanels();

    // 2. Schedule secondary background widgets in an idle slice to prevent long-task TBT
    whenIdle(() => {
        document.querySelectorAll('.footer-year').forEach(el => {
            el.textContent = String(new Date().getFullYear());
        });
        initCanvasBackground();
        initCardTilt();
        initClipboard();
        initBackToTop();
        initKeyboard();
        initTooltips();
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
        // rootMargin covers the page on one column, scrollMargin the desktop panel that scrolls by itself
        const margins = { rootMargin: '300px', scrollMargin: '300px' };
        const observer = new IntersectionObserver(entries => {
            if (entries[0]?.isIntersecting) {
                observer.disconnect();
                void loadGitHubActivity();
            }
        }, margins);
        // The section, as content-visibility can hide the feed inside it from the observer
        observer.observe(activityFeed.closest('.section-activity') ?? activityFeed);
    } else {
        setTimeout(() => {
            void loadGitHubActivity();
        }, 3000);
    }
}

/**
 * Markup every page shares. The two scripts run before first paint, and public/_headers
 * allows them by hash: changing either one means updating that hash.
 */
import { THEME_COLOR } from '../ts/core/theme.ts';

export const LANG_SCRIPT = `<script>
            (function () {
                const p = new URLSearchParams(window.location.search).get('lang');
                let s = p === 'sv' || p === 'en' ? p : null;
                // Storage throws when site data is blocked
                try {
                    if (s) localStorage.setItem('site_lang', s);
                    else s = localStorage.getItem('site_lang');
                } catch {}
                const b =
                    navigator.languages && navigator.languages.length
                        ? navigator.languages
                        : [navigator.language || ''];
                // Without a saved choice: whichever of the two the browser ranks first
                const l = s || b.find(l => /^(sv|en)(-|$)/i.test(l)) || 'en';
                if (/^sv/i.test(l)) document.documentElement.lang = 'sv';
            })();
        </script>`;

export const THEME_SCRIPT = `<script>
            (function () {
                let t = null;
                let a = null;
                try {
                    t = localStorage.getItem('site_theme');
                    a = localStorage.getItem('site_motion');
                    const f = localStorage.getItem('site_font');
                    const v = f === 'serif' ? '--font-serif' : f === 'monospace' ? '--font-mono' : '';
                    if (v) document.documentElement.style.setProperty('--font-stack', 'var(' + v + ')');
                } catch {}
                // Without a saved choice: the system's theme
                const dark = t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
                if (dark) document.body.classList.remove('light-theme');
                // The browser's own bar follows the site's theme, not the system's
                const c = dark ? '${THEME_COLOR.dark}' : '${THEME_COLOR.light}';
                document.querySelectorAll('meta[name="theme-color"]').forEach(m => m.setAttribute('content', c));
                // Animations, without a saved choice: the system's setting
                const on = a ? a === 'on' : !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                document.documentElement.dataset.motion = on ? 'on' : 'off';
            })();
        </script>`;

export const HEADER = `<header class="site-header" role="banner" aria-label="Site header" data-sv-aria-label="Sidhuvud">
            <div class="header-controls">
                <button
                    class="header-btn theme-toggle"
                    aria-label="Toggle Light/Dark Theme"
                    data-sv-aria-label="Byt mellan ljust och mörkt tema"
                    title="Theme"
                    data-sv-title="Tema"
                    type="button"
                >
                    <svg
                        class="sun-icon"
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >
                        <circle cx="12" cy="12" r="4"></circle>
                        <path
                            d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M22 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"
                        ></path>
                    </svg>
                    <svg
                        class="moon-icon"
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >
                        <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path>
                    </svg>
                </button>
                <button
                    class="header-btn motion-toggle"
                    type="button"
                    aria-label="Animations"
                    data-sv-aria-label="Animationer"
                    aria-pressed="false"
                    title="Animations"
                    data-sv-title="Animationer"
                >
                    <svg
                        class="pause-icon"
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >
                        <path d="M8 5v14M16 5v14"></path>
                    </svg>
                    <svg
                        class="play-icon"
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        stroke-width="2.2"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    >
                        <path d="M7 4l13 8-13 8z"></path>
                    </svg>
                </button>
                <button
                    class="header-btn lang-toggle"
                    type="button"
                    aria-label="SV, switch to Swedish"
                    data-sv-aria-label="EN, byt till engelska"
                    title="Svenska"
                    data-sv-title="English"
                >
                    <span lang="en">SV</span>
                    <span lang="sv">EN</span>
                </button>
                <button
                    class="header-btn font-toggle"
                    type="button"
                    aria-label="Aa, change font"
                    data-sv-aria-label="Aa, byt typsnitt"
                    title="Font"
                    data-sv-title="Typsnitt"
                >
                    Aa
                </button>
            </div>
        </header>`;

/**
 * Markup every page shares. The two scripts run before first paint, and public/_headers
 * allows them by hash: changing either one means updating that hash.
 */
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
                const sv = s ? s === 'sv' : b.some(l => l.toLowerCase().startsWith('sv'));
                if (sv) document.documentElement.lang = 'sv';
            })();
        </script>`;

export const THEME_SCRIPT = `<script>
            (function () {
                try {
                    if (localStorage.getItem('site_theme') === 'dark') document.body.classList.remove('light-theme');
                    const f = localStorage.getItem('site_font');
                    const v = f === 'serif' ? '--font-serif' : f === 'monospace' ? '--font-mono' : '';
                    if (v) document.documentElement.style.setProperty('--font-stack', 'var(' + v + ')');
                } catch {}
            })();
        </script>`;

export const HEADER = `<header class="site-header" role="banner" aria-label="Site header" data-sv-aria-label="Sidhuvud">
            <div class="header-cluster-left">
                <button
                    class="theme-toggle"
                    aria-label="Toggle Light/Dark Theme"
                    data-sv-aria-label="Byt mellan ljust och mörkt tema"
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

                <div class="lang-dropdown" id="lang-dropdown-wrapper">
                    <button
                        class="lang-trigger"
                        id="lang-trigger-btn"
                        type="button"
                        aria-label="Select Language"
                        data-sv-aria-label="Välj språk"
                        aria-expanded="false"
                    >
                        <span lang="en">EN</span>
                        <span lang="sv">SV</span>
                        <svg
                            class="chevron"
                            width="12"
                            height="12"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            stroke-width="2"
                        >
                            <path d="m6 9 6 6 6-6" />
                        </svg>
                    </button>
                    <div class="lang-menu" id="lang-dropdown-menu">
                        <button class="lang-btn active" data-lang="en" type="button">
                            <strong>English</strong> <small>EN</small>
                        </button>
                        <button class="lang-btn" data-lang="sv" type="button">
                            <strong>Svenska</strong> <small>SV</small>
                        </button>
                    </div>
                </div>

                <div
                    class="font-switcher"
                    role="group"
                    aria-label="Font configuration"
                    data-sv-aria-label="Val av typsnitt"
                >
                    <button
                        class="font-btn active"
                        data-font="default"
                        data-tooltip-en="System Sans-Serif font"
                        data-tooltip-sv="Systemtypsnitt Sans-Serif"
                        aria-label="Default System Font"
                        data-sv-aria-label="Systemtypsnitt"
                        type="button"
                    >
                        A
                    </button>
                    <button
                        class="font-btn"
                        data-font="serif"
                        data-tooltip-en="Charter Serif font"
                        data-tooltip-sv="Seriftypsnitt (Charter)"
                        aria-label="Serif Font"
                        data-sv-aria-label="Seriftypsnitt"
                        type="button"
                    >
                        A
                    </button>
                    <button
                        class="font-btn"
                        data-font="monospace"
                        data-tooltip-en="Monospace Code font"
                        data-tooltip-sv="Monospace (Kodtypsnitt)"
                        aria-label="Monospace Font"
                        data-sv-aria-label="Monospace-typsnitt"
                        type="button"
                    >
                        A
                    </button>
                </div>
            </div>
        </header>`;

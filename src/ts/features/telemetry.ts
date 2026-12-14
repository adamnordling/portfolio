import { qs, qsa, on } from '../utils/dom';

interface MetricInfo {
    title: { en: string; sv: string };
    desc: { en: string; sv: string };
}

const METRICS: Record<string, MetricInfo> = {
    lh: {
        title: { en: 'Lighthouse 4×100', sv: 'Lighthouse 4×100' },
        desc: {
            en: 'Verified perfect 100/100/100/100 score across Performance, Accessibility, Best Practices, and SEO.',
            sv: 'Verifierade perfekta 100/100/100/100 poäng inom Prestanda, Tillgänglighet, Bästa praxis och SEO.'
        }
    },
    lcp: {
        title: { en: 'Largest Contentful Paint', sv: 'Largest Contentful Paint' },
        desc: {
            en: 'Measures perceived page load speed in real-time via PerformanceObserver API. Sub-200ms target.',
            sv: 'Mäter faktisk laddningshastighet i realtid via PerformanceObserver API. Målvärde under 200ms.'
        }
    },
    cls: {
        title: { en: 'Cumulative Layout Shift', sv: 'Cumulative Layout Shift' },
        desc: {
            en: 'Real-time visual stability score. 0.000 means no layout shift. Shown in browsers that can measure it.',
            sv: 'Visuell layoutstabilitet i realtid. 0.000 innebär inga layout-ryck. Visas i webbläsare som kan mäta det.'
        }
    },
    runtime: {
        title: { en: 'Vite 8 · ESNext', sv: 'Vite 8 · ESNext' },
        desc: {
            en: 'Compiled directly to native ECMAScript modules with zero client framework overhead (no React/Vue weight).',
            sv: 'Kompilerat direkt till webbläsarens native ES-moduler helt utan tunga ramverk som React eller Vue.'
        }
    },
    ts: {
        title: { en: 'TypeScript Strict', sv: 'TypeScript Strict' },
        desc: {
            en: 'Built with strictNullChecks, noImplicitAny, and zero type bypasses for strict runtime reliability.',
            sv: 'Utvecklat med strictNullChecks, noImplicitAny och noll typfusk för maximal kodstabilitet.'
        }
    },
    layer: {
        title: { en: 'CSS @layer Architecture', sv: 'CSS @layer Arkitektur' },
        desc: {
            en: 'Architectural cascade layer organization (reset, base, components, utilities, responsive) eliminating specificity clashes.',
            sv: 'Kaskad-lager (reset, base, components, utilities, responsive) som eliminerar CSS-konflikter och minimerar filstorlek.'
        }
    }
};

/** The explanation card under the marquee. */
interface Inspector {
    open: (key: string) => void;
    close: () => void;
    isOpen: () => boolean;
}

function createInspector(card: HTMLElement, title: HTMLElement, desc: HTMLElement): Inspector {
    let activeKey: string | null = null;

    const render = (): void => {
        const data = activeKey ? METRICS[activeKey] : undefined;
        if (!data) return;
        const lang = document.documentElement.lang === 'sv' ? 'sv' : 'en';
        title.textContent = data.title[lang];
        desc.textContent = data.desc[lang];
    };

    window.addEventListener('site:languagechange', render);

    return {
        open: key => {
            activeKey = key;
            render();
            card.classList.add('is-open');
        },
        close: () => {
            activeKey = null;
            card.classList.remove('is-open');
        },
        isOpen: () => activeKey !== null
    };
}

function setActivePill(pills: HTMLElement[], key: string | null): void {
    pills.forEach(pill => {
        pill.classList.toggle('is-active', pill.getAttribute('data-metric') === key);
    });
}

export function initTelemetry(): void {
    initDesktopMarquee();
    initVitals();
}

function initDesktopMarquee(): void {
    const track = qs('#d-telemetry-track');
    const card = qs('#d-inspector-card');
    const title = qs('#d-inspector-title');
    const desc = qs('#d-inspector-desc');
    if (!track || !card || !title || !desc) return;

    const inspector = createInspector(card, title, desc);
    const pills = qsa('.m-pill', track);
    const leftPanel = qs('.left-panel');

    const close = (): void => {
        inspector.close();
        track.classList.remove('is-paused');
        setActivePill(pills, null);
    };

    pills.forEach(pill => {
        on(pill, 'click', e => {
            e.stopPropagation();
            // Keep focus out of the aria-hidden copy
            if (pill.tabIndex < 0) pill.blur();
            const key = pill.getAttribute('data-metric');
            if (!key || !METRICS[key]) return;

            if (pill.classList.contains('is-active')) {
                close();
                return;
            }

            track.classList.add('is-paused');
            setActivePill(pills, key);
            inspector.open(key);

            // Keeps the left panel from jumping when the card expands
            requestAnimationFrame(() => {
                leftPanel?.scrollTo({ top: leftPanel.scrollHeight, behavior: 'smooth' });
            });
        });
    });

    const dismiss = (e: MouseEvent): void => {
        e.stopPropagation();
        close();
    };
    on(qs('#d-inspector-close'), 'click', dismiss);
    on(card, 'click', dismiss);

    on(document, 'click', (e: MouseEvent) => {
        const inside = (e.target as HTMLElement).closest('#d-telemetry-track .m-pill, .desktop-inspector-card');
        if (!inside && inspector.isOpen()) close();
    });
}

/** Live Core Web Vitals. A value stays "--" in browsers that cannot measure it. */
function initVitals(): void {
    if (typeof PerformanceObserver === 'undefined') return;
    const supported = PerformanceObserver.supportedEntryTypes;

    const show = (selector: string, text: string): void => {
        qsa(selector).forEach(el => {
            el.textContent = text;
        });
    };

    if (supported.includes('largest-contentful-paint')) {
        new PerformanceObserver(list => {
            const last = list.getEntries().at(-1);
            if (last) show('.telemetry-live-lcp', `${Math.round(last.startTime).toString()}ms`);
        }).observe({ type: 'largest-contentful-paint', buffered: true });
    }

    if (supported.includes('layout-shift')) {
        let score = 0;
        // No shifts means the observer never fires, so show the real zero up front
        show('.telemetry-live-cls', score.toFixed(3));
        new PerformanceObserver(list => {
            const entries = list.getEntries() as (PerformanceEntry & { value: number; hadRecentInput: boolean })[];
            for (const entry of entries) {
                if (!entry.hadRecentInput) score += entry.value;
            }
            show('.telemetry-live-cls', score.toFixed(3));
        }).observe({ type: 'layout-shift', buffered: true });
    }
}

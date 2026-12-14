/**
 * Build-time HTML for the repeated parts of index.html. Runs in Node through the Vite plugin,
 * so the page ships as static markup and nothing here reaches the client bundle.
 */
import { escapeHTML } from '../ts/utils/security';
import { DEGREES, SKILL_COLUMNS, type Degree, type Label, type SkillGroup } from './outline';

/** Both languages are in the page; CSS hides the inactive one. */
function text(label: Label): string {
    if (typeof label === 'string') return `<span>${escapeHTML(label)}</span>`;
    return `<span lang="en">${escapeHTML(label.en)}</span><span lang="sv">${escapeHTML(label.sv)}</span>`;
}

/** Like `text`, but always a single element. */
function wrapped(label: Label): string {
    return typeof label === 'string' ? text(label) : `<span>${text(label)}</span>`;
}

function renderDegree({ title, credits, years, columns }: Degree): string {
    const titled = (lang: 'en' | 'sv'): string => {
        const pick = (label: Label): string => escapeHTML(typeof label === 'string' ? label : label[lang]);
        return `<span lang="${lang}">${pick(title)} <span class="edu-credits">${pick(credits)}</span></span>`;
    };
    const count = columns.flat().length.toString();
    const courses = columns
        .map(column => {
            const items = column
                .map(
                    ({ id, label, thesis }) =>
                        `<div class="course-item${thesis ? ' is-thesis' : ''}" data-course-id="${id}">
                            <button type="button" class="item-trigger" aria-expanded="false">${wrapped(label)}</button>
                        </div>`
                )
                .join('\n');
            return `<div class="edu-course-col">${items}</div>`;
        })
        .join('\n');

    return `<div class="edu-group">
        <button type="button" class="edu-group-header" aria-expanded="false">
            <span class="edu-header-top">
                <span class="edu-degree-title">${titled('en')}${titled('sv')}</span>
                <span class="edu-date-badge">${escapeHTML(years)}</span>
            </span>
            <span class="edu-school-preview">
                ${text({ en: 'Linnaeus University — ', sv: 'Linnéuniversitetet — ' })}
                <span class="edu-course-count">${text({ en: `${count} courses`, sv: `${count} kurser` })}</span>
            </span>
        </button>
        <div class="edu-vertical-drawer">
            <div class="edu-courses-container">
                <div class="edu-courses-grid">${courses}</div>
            </div>
        </div>
    </div>`;
}

function renderSkillGroup({ name, preview, skills }: SkillGroup): string {
    const items = skills
        .map(
            ({ key, label }) =>
                `<div class="sub-skill-item" data-skill-key="${key}">
                    <button type="button" class="item-trigger" aria-expanded="false">${wrapped(label)}</button>
                </div>`
        )
        .join('\n');

    return `<div class="skill-group">
        <button type="button" class="item-trigger skill-group-header" aria-expanded="false">
            <span class="skill-group-name">${text(name)}</span>
            <span class="skill-horizontal-preview">${text(preview)}</span>
        </button>
        <div class="skill-vertical-drawer">
            <div class="skill-vertical-list">${items}</div>
        </div>
    </div>`;
}

// ---- Telemetry marquees ----

const ICON = {
    gauge: '<path d="M12 2v4M4.93 4.93l2.83 2.83M2 12h4M4.93 19.07l2.83-2.83M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12z"/><path d="M12 12l3-2"/>',
    pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
    layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    check: '<polyline points="20 6 9 17 4 12"/>'
};

function icon(
    paths: string,
    { className = 'dock-svg-icon', stroke = 'currentColor', width = 2.2, size = 12 } = {}
): string {
    return `<svg class="${className}" width="${size.toString()}" height="${size.toString()}" viewBox="0 0 24 24" fill="none" stroke="${stroke}" stroke-width="${width.toString()}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

const LH_SCORES = ['PERF', 'A11Y', 'BP', 'SEO']
    .map(name => `<span class="lh-item"><span class="lh-val">100</span><small>${name}</small></span>`)
    .join('');

const LIGHTHOUSE = `${icon(ICON.gauge, { className: 'dock-svg-icon lh-icon' })}
    <span class="lh-title">LIGHTHOUSE</span>
    <span class="lh-scores">${LH_SCORES}</span>`;

const STACK = [
    { metric: 'runtime', label: 'Vite 8 · ESNext', icon: icon(ICON.bolt, { stroke: '#eab308' }) },
    { metric: 'ts', label: 'TS Strict', icon: icon(ICON.code, { stroke: '#38bdf8' }) },
    { metric: 'layer', label: 'CSS @layer', icon: icon(ICON.layers, { stroke: '#a855f7' }) }
];

interface Pill {
    metric: string;
    className: string;
    content: string;
}

const DESKTOP_PILLS: Pill[] = [
    { metric: 'lh', className: 'dock-lh-group m-pill', content: LIGHTHOUSE },
    {
        metric: 'lcp',
        className: 'telemetry-pill live-vitals-pill m-pill',
        content: `${icon(ICON.pulse)}<span class="vitals-metric">LCP: <span class="telemetry-live-val telemetry-live-lcp">--</span></span>`
    },
    {
        metric: 'cls',
        className: 'telemetry-pill live-vitals-pill m-pill',
        content:
            '<span class="vitals-metric">CLS: <span class="telemetry-live-val telemetry-live-cls">0.000</span></span>'
    },
    ...STACK.map(item => ({
        metric: item.metric,
        className: 'telemetry-pill m-pill',
        content: `${item.icon}<span>${item.label}</span>`
    }))
];

const MOBILE_PILLS: Pill[] = [
    {
        metric: 'lh',
        className: 'm-pill m-pill-lh',
        content: `<span class="m-pill-mobile-only">
                <span class="m-pill-dot green"></span><span class="m-pill-label">LH: 4×100</span>
            </span>
            <span class="m-pill-tablet-only">${LIGHTHOUSE}</span>`
    },
    {
        metric: 'lcp',
        className: 'm-pill',
        content: `${icon(ICON.pulse, { className: 'm-pill-icon' })}<span class="m-pill-label">LCP: <span class="telemetry-live-lcp">--</span></span>`
    },
    {
        metric: 'cls',
        className: 'm-pill',
        content: '<span class="m-pill-label">CLS: <span class="telemetry-live-cls">0.000</span></span>'
    },
    ...STACK.map(item => ({
        metric: item.metric,
        className: 'm-pill',
        content: `${item.icon}<span class="m-pill-label">${item.label}</span>`
    })),
    {
        metric: 'privacy',
        className: 'm-pill',
        content: `${icon(ICON.shield, { className: 'm-pill-icon', size: 11 })}<span class="m-pill-label">0 Trackers</span>`
    }
];

const COMPLIANCE_LINKS = [
    {
        hash: '#gdpr',
        label: { en: 'GDPR Compliant', sv: 'Följer GDPR' },
        icon: icon(ICON.check, { stroke: '#10b981', width: 2.5, size: 11 }),
        attributes:
            ' title="Zero cookies, Article 13 disclosures verified" data-sv-title="Inga kakor, information enligt artikel 13"'
    },
    {
        hash: '',
        label: { en: 'Privacy Policy', sv: 'Integritetspolicy' },
        icon: icon(ICON.shield),
        extra: ' privacy-pill'
    },
    { hash: '#terms', label: { en: 'Terms of Service', sv: 'Användarvillkor' } },
    { hash: '#cookies', label: { en: 'Cookie Policy', sv: 'Kakpolicy' } },
    { hash: '#accessibility', label: { en: 'Accessibility', sv: 'Tillgänglighet' } },
    { hash: '#acceptable-use', label: { en: 'Acceptable Use', sv: 'Tillåten användning' } },
    { hash: '#copyright', label: { en: 'Copyright Notice', sv: 'Upphovsrätt' } },
    { hash: '#refunds', label: { en: 'Refund Policy', sv: 'Återbetalning' } }
];

/**
 * A seamless marquee needs two identical halves. The second is hidden from assistive
 * technology and the tab order, but stays clickable.
 */
function marquee(groupClass: string, items: (attributes: string) => string): string {
    return `<div class="${groupClass}">${items('')}</div>
        <div class="${groupClass}" aria-hidden="true">${items(' tabindex="-1"')}</div>`;
}

function pills(list: Pill[]): (attributes: string) => string {
    return attributes =>
        list
            .map(
                ({ metric, className, content }) =>
                    `<button type="button" class="${className}" data-metric="${metric}"${attributes}>${content}</button>`
            )
            .join('\n');
}

function complianceLinks(attributes: string): string {
    return COMPLIANCE_LINKS.map(
        link =>
            `<a href="./privacy.html${link.hash}" class="telemetry-pill${link.extra ?? ''}"${link.attributes ?? ''}${attributes}>${link.icon ?? ''}${wrapped(link.label)}</a>`
    ).join('\n');
}

const SECTIONS: Record<string, () => string> = {
    education: () => DEGREES.map(renderDegree).join('\n'),
    skills: () =>
        SKILL_COLUMNS.map(column => `<div class="skills-column">${column.map(renderSkillGroup).join('\n')}</div>`).join(
            '\n'
        ),
    'desktop-telemetry': () => marquee('meta-marquee-group', pills(DESKTOP_PILLS)),
    'mobile-telemetry': () => marquee('m-marquee-group', pills(MOBILE_PILLS)),
    compliance: () => marquee('meta-marquee-group', complianceLinks)
};

/** Replaces every `<!-- build:name -->` marker, failing the build on an unknown or missing one. */
export function renderSections(html: string): string {
    const used = new Set<string>();
    const result = html.replace(/<!-- build:([\w-]+) -->/g, (_marker, name: string) => {
        const render = SECTIONS[name];
        if (!render) throw new Error(`Unknown build marker: ${name}`);
        used.add(name);
        return render();
    });

    const missing = Object.keys(SECTIONS).filter(name => !used.has(name));
    if (missing.length > 0) throw new Error(`Missing build markers: ${missing.join(', ')}`);
    return result;
}

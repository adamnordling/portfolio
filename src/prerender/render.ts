/**
 * Build-time HTML for the shared and repeated parts of the pages. Runs in Node through the Vite plugin,
 * so the page ships as static markup and nothing here reaches the client bundle.
 */
import { escapeHTML } from '../ts/utils/security.ts';
import { HEADER, LANG_SCRIPT, THEME_SCRIPT } from './chrome.ts';
import { DEGREES, SKILL_COLUMNS, type Degree, type Label, type SkillGroup } from '../data/outline.ts';
import { PROJECTS, type Project } from '../data/projects-data.ts';

/** Both languages are in the page; CSS hides the inactive one. */
function text(label: Label): string {
    if (typeof label === 'string') return `<span>${escapeHTML(label)}</span>`;
    return `<span lang="en">${escapeHTML(label.en)}</span><span lang="sv">${escapeHTML(label.sv)}</span>`;
}

/** Like `text`, but always a single element. */
function wrapped(label: Label): string {
    return typeof label === 'string' ? text(label) : `<span>${text(label)}</span>`;
}

/** Points down, and up once what it belongs to is open. */
const CHEVRON = `<svg class="bio-chevron" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>`;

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
                            <button type="button" class="item-trigger" aria-expanded="false">${wrapped(label)}<span class="course-code"> (${id})</span></button>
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
                ${CHEVRON}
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
            <span class="skill-group-name">${text(name)}${CHEVRON}</span>
            <span class="skill-horizontal-preview">${text(preview)}</span>
        </button>
        <div class="skill-vertical-drawer">
            <div class="skill-vertical-list">${items}</div>
        </div>
    </div>`;
}

const NEW_TAB = `<span class="sr-only">${text({ en: ' (opens in new tab)', sv: ' (öppnas i ny flik)' })}</span>`;

const SCREENSHOT_WIDTHS = [400, 800, 1200];
/**
 * How wide a card is drawn, so the browser picks the file closest to its real pixel size. Above 956px
 * the grid never draws a card much wider than 400px. A far larger file would be shrunk several times
 * over on the GPU (the cards are composited layers), which makes thin lines and text jagged.
 */
const SCREENSHOT_SIZES = '(max-width: 640px) calc(100vw - 30px), (max-width: 956px) calc(50vw - 30px), 400px';

/** One image, or a light and a dark one of which CSS shows the one matching the theme. */
function renderImages({ image, themeSuffixes }: Project, attributes: string): string {
    const screenshot = (name: string, className: string): string => {
        const file = (width: number): string => `${name}-${width.toString()}.webp`;
        const srcset = SCREENSHOT_WIDTHS.map(width => `${file(width)} ${width.toString()}w`).join(', ');
        return `<img class="${className}" src="${file(800)}" srcset="${srcset}" sizes="${SCREENSHOT_SIZES}" ${attributes} width="400" height="213" loading="lazy" decoding="async" />`;
    };

    // A lazy image that is not displayed is not downloaded, so only the shown theme costs anything
    return themeSuffixes
        ? screenshot(`${image}-${themeSuffixes[0]}`, 'is-screenshot for-light') +
              screenshot(`${image}-${themeSuffixes[1]}`, 'is-screenshot for-dark')
        : screenshot(image, 'is-screenshot');
}

/** Both texts are in the page; CSS shows the one that fits. */
const READ_MORE_TEXT = `<span class="when-closed">${text({ en: 'Read more', sv: 'Läs mer' })}</span><span class="when-open">${text({ en: 'Read less', sv: 'Läs mindre' })}</span>`;
const READ_MORE = `${READ_MORE_TEXT}
    ${CHEVRON}`;

function renderProject(project: Project, index: number): string {
    const { category, name, title, badge, technologies, isInDevelopment, url, alt, description, links } = project;
    const href = (value: string): string => `href="${escapeHTML(value)}" target="_blank" rel="noopener noreferrer"`;
    const translated = (attribute: string, value: { en: string; sv: string }): string =>
        `${attribute}="${escapeHTML(value.en)}" data-sv-${attribute}="${escapeHTML(value.sv)}"`;
    const cardName = { en: `Project: ${name.en}`, sv: `Projekt: ${name.sv}` };
    const imageHint = url.startsWith('https://github.com/')
        ? { en: 'View on GitHub', sv: 'Visa på GitHub' }
        : { en: 'Open app', sv: 'Öppna appen' };
    // Starts with the visible hint, so voice control finds the link by it
    const imageLabel = {
        en: `${imageHint.en}: ${name.en} (opens in new tab)`,
        sv: `${imageHint.sv}: ${name.sv} (öppnas i ny flik)`
    };
    // "Live App" and "GitHub" repeat between cards, so screen readers also get the project's name
    const buttons = links
        .map(
            (link, index) =>
                `<a ${href(link.href)} class="${index === 0 ? 'btn-primary' : 'btn-secondary'}">${text(link.label)}<span class="sr-only">: ${text(name)}</span>${NEW_TAB}</a>`
        )
        .join('\n');

    return `<article class="app-card" data-category="${category}" tabindex="-1" ${translated('aria-label', cardName)}>
        <div class="app-img-container">
            <div class="app-status-badge${isInDevelopment ? '' : ' is-live'}">
                <span class="status-dot"></span>
                <span>${text(badge)}</span>
            </div>
            <a ${href(url)} class="app-img-link" tabindex="-1" ${translated('aria-label', imageLabel)}>
                ${renderImages(project, translated('alt', alt))}
                <span class="app-img-hint" aria-hidden="true">${text(imageHint)} ↗</span>
            </a>
        </div>
        <div class="app-content">
            <div class="app-text">
                <h3>${text(title)}</h3>
                <div class="app-tech">${escapeHTML(technologies.join(' · '))}</div>
                <div class="desc-clamp" id="project-desc-${index.toString()}">
                    <p><span lang="en">${description.en}</span><span lang="sv">${description.sv}</span></p>
                </div>
                <button type="button" class="bio-hint desc-hint" aria-expanded="false" aria-controls="project-desc-${index.toString()}">${READ_MORE}</button>
            </div>
            <div class="app-links">${buttons}</div>
        </div>
    </article>`;
}

const LEGAL_LINKS = [
    { hash: '', en: 'Privacy', sv: 'Integritet' },
    { hash: '#cookies', en: 'Cookies', sv: 'Kakor' },
    { hash: '#terms', en: 'Terms', sv: 'Villkor' }
];

/** Shared by the desktop and the phone footer. */
function legalLinks(): string {
    return LEGAL_LINKS.map(({ hash, en, sv }) => `<a href="/privacy${hash}">${text({ en, sv })}</a>`).join('\n');
}

const SECTIONS: Record<string, () => string> = {
    'lang-script': () => LANG_SCRIPT,
    'theme-script': () => THEME_SCRIPT,
    header: () => HEADER,
    'new-tab': () => NEW_TAB,
    'read-more': () => READ_MORE_TEXT,
    education: () => DEGREES.map(renderDegree).join('\n'),
    skills: () =>
        SKILL_COLUMNS.map(column => `<div class="skills-column">${column.map(renderSkillGroup).join('\n')}</div>`).join(
            '\n'
        ),
    projects: () => PROJECTS.map(renderProject).join('\n'),
    'legal-links': legalLinks
};

/** Replaces every `<!-- build:name -->` marker, failing the build on an unknown one. */
export function renderSections(html: string): string {
    return html.replace(/<!-- build:([\w-]+) -->/g, (_marker, name: string) => {
        const render = SECTIONS[name];
        if (!render) throw new Error(`Unknown build marker: ${name}`);
        return render();
    });
}

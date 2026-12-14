/**
 * Build-time HTML for the shared and repeated parts of the pages. Runs in Node through the Vite plugin,
 * so the page ships as static markup and nothing here reaches the client bundle.
 */
import { escapeHTML } from '../ts/utils/security.ts';
import { HEADER, LANG_SCRIPT, THEME_SCRIPT } from './chrome.ts';
import { DEGREES, SKILL_COLUMNS, type Degree, type Label, type SkillGroup } from '../data/outline.ts';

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

const LEGAL_LINKS = [
    { hash: '', en: 'Privacy', sv: 'Integritet' },
    { hash: '#terms', en: 'Terms', sv: 'Villkor' },
    { hash: '#cookies', en: 'Cookies', sv: 'Kakor' },
    { hash: '#accessibility', en: 'Accessibility', sv: 'Tillgänglighet' }
];

/** Shared by the desktop and the phone footer. */
function legalLinks(): string {
    return LEGAL_LINKS.map(({ hash, en, sv }) => `<a href="./privacy.html${hash}">${text({ en, sv })}</a>`).join('\n');
}

const SECTIONS: Record<string, () => string> = {
    'lang-script': () => LANG_SCRIPT,
    'theme-script': () => THEME_SCRIPT,
    header: () => HEADER,
    education: () => DEGREES.map(renderDegree).join('\n'),
    skills: () =>
        SKILL_COLUMNS.map(column => `<div class="skills-column">${column.map(renderSkillGroup).join('\n')}</div>`).join(
            '\n'
        ),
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

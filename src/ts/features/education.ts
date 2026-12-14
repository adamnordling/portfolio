import type { CourseData } from '../../data/education-data';
import type { Language } from '../core/i18n';
import { qs } from '../utils/dom';
import { initAccordion } from './accordion';
import { createPopup } from './popup';

function renderCourse(data: CourseData, lang: Language): string {
    const newTab = lang === 'sv' ? 'öppnas i ny flik' : 'opens in new tab';
    const links = (data.links ?? [])
        .map(
            l =>
                `<a href="${l.url}" target="_blank" rel="noopener noreferrer" class="course-ext-btn" aria-label="${l.label.replace(' ↗', '')} (${newTab})"><span>${l.label}</span></a>`
        )
        .join('');

    return `
        <div class="bubble-header">
            <span class="course-bubble-code">${data.code}</span>
            <button type="button" class="bubble-close-btn" aria-label="${lang === 'sv' ? 'Stäng kursrutan' : 'Close course popup'}">✕</button>
        </div>
        <div class="course-bubble-title">${data.title[lang]}</div>
        <p>${data.desc[lang]}</p>
        <div class="course-bubble-meta">${data.meta[lang]}</div>
        ${links ? `<div class="course-links-row">${links}</div>` : ''}
    `;
}

export function initEducation(): void {
    const section = qs('.section-edu');
    if (!section) return;

    initAccordion({
        section,
        groupSelector: '.edu-group',
        headerSelector: '.edu-group-header',
        itemSelector: '.course-item',
        popup: createPopup<CourseData>({
            load: async () => (await import('../../data/education-data')).EDUCATION_COURSES,
            keyAttribute: 'data-course-id',
            render: renderCourse
        })
    });
}

import type { CourseData } from '../../data/education-data';
import type { Language } from '../core/i18n';
import { qs } from '../utils/dom';
import { initAccordion } from './accordion';
import { closeButton, renderDetails } from './bubble';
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
            ${closeButton(lang, { en: 'course popup', sv: 'kursrutan' })}
        </div>
        <div class="bubble-body">
            <div class="course-bubble-title">${data.title[lang]}</div>
            <p>${data.summary[lang]}</p>
            ${renderDetails(data.points[lang], data.tags)}
            <div class="course-bubble-meta"><strong>${lang === 'sv' ? 'Examination' : 'Assessment'}:</strong> ${data.exam[lang]}</div>
            ${links ? `<div class="course-links-row">${links}</div>` : ''}
        </div>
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
        }),
        closeAtBottom: true
    });
}

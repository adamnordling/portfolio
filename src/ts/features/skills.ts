import type { SkillData } from '../../data/skills-data';
import type { Language } from '../core/i18n';
import { qs, on } from '../utils/dom';
import { initAccordion } from './accordion';
import { createPopup } from './popup';

function renderSkill(data: SkillData, lang: Language): string {
    return `
        <div class="bubble-header">
            <span class="bubble-title">${data.title[lang]}</span>
            <button type="button" class="bubble-close-btn" aria-label="${lang === 'sv' ? 'Stäng kompetensrutan' : 'Close skill popup'}">✕</button>
        </div>
        <p>${data.desc[lang]}</p>
    `;
}

export function initSkills(): void {
    const section = qs('.section-skills');
    if (!section) return;

    const popup = createPopup<SkillData>({
        load: async () => (await import('../../data/skills-data')).SKILLS_DATA,
        keyAttribute: 'data-skill-key',
        render: renderSkill,
        // Lifts the column and group so the bubble paints above its neighbours
        onToggle: (item, open) => {
            item.closest('.skills-column')?.classList.toggle('has-active-bubble', open);
            item.closest('.skill-group')?.classList.toggle('has-active-bubble', open);
        }
    });

    initAccordion({
        section,
        groupSelector: '.skill-group',
        headerSelector: '.skill-group-header',
        itemSelector: '.sub-skill-item[data-skill-key]',
        popup
    });

    on(section, 'keydown', (e: KeyboardEvent) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        const item = (e.target as HTMLElement).closest('.sub-skill-item');
        if (!item) return;

        e.preventDefault();
        const sibling = e.key === 'ArrowDown' ? item.nextElementSibling : item.previousElementSibling;
        sibling?.querySelector<HTMLElement>('.item-trigger')?.focus();
    });

    on(qs('.left-panel'), 'scroll', popup.close, { passive: true });
}

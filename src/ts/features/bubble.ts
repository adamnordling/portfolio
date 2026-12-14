import type { Language } from '../core/i18n';

/** The points and tools of a course or skill. All text is our own, so it is not escaped. */
export function renderDetails(points: string[], tags: string[]): string {
    const items = points.map(point => `<li>${point}</li>`).join('');
    const chips = tags.map(tag => `<span>${tag}</span>`).join('');

    return `<ul class="bubble-points">${items}</ul><div class="bubble-tags">${chips}</div>`;
}

export function closeButton(lang: Language, what: { en: string; sv: string }): string {
    const label = lang === 'sv' ? `Stäng ${what.sv}` : `Close ${what.en}`;
    return `<button type="button" class="bubble-close-btn" aria-label="${label}">✕</button>`;
}

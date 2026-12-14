import { qs, qsa, on } from '../utils/dom';
import { writeStorage } from '../utils/storage';

export type Language = 'en' | 'sv';

const TRANSLATED_ATTRIBUTES = ['aria-label', 'title', 'alt', 'placeholder'] as const;

/** Swaps attributes that have a `data-sv-*` twin. Text content is switched by CSS instead. */
export function translateAttributes(lang: Language, root: ParentNode = document): void {
    for (const attribute of TRANSLATED_ATTRIBUTES) {
        for (const el of qsa(`[data-sv-${attribute}]`, root)) {
            const englishKey = `data-en-${attribute}`;
            if (!el.hasAttribute(englishKey)) el.setAttribute(englishKey, el.getAttribute(attribute) ?? '');

            const value = el.getAttribute(lang === 'sv' ? `data-sv-${attribute}` : englishKey);
            if (value !== null) el.setAttribute(attribute, value);
        }
    }
}

export function initI18n(): void {
    const langDropdown = qs('#lang-dropdown-wrapper');
    const langButtons = qsa('.lang-btn');

    langButtons.forEach(btn => {
        on(btn, 'click', (e: MouseEvent) => {
            e.stopPropagation();
            const lang = btn.getAttribute('data-lang') as Language | null;
            if (lang) {
                setLanguage(lang);
                langDropdown?.classList.remove('menu-open');
                qs('#lang-trigger-btn')?.setAttribute('aria-expanded', 'false');
            }
        });
    });

    const targetLang = document.documentElement.lang === 'sv' ? 'sv' : 'en';
    setLanguage(targetLang);

    initDropdownInteractions();
}

export function setLanguage(lang: Language): void {
    document.documentElement.lang = lang;
    writeStorage('site_lang', lang);

    const langButtons = qsa('.lang-btn');
    langButtons.forEach(btn => {
        const isActive = btn.getAttribute('data-lang') === lang;
        btn.classList.toggle('active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
    });
    translateAttributes(lang);

    window.dispatchEvent(new CustomEvent('site:languagechange', { detail: { lang } }));
}

function initDropdownInteractions(): void {
    const langTrigger = qs('#lang-trigger-btn');
    const langDropdown = qs('#lang-dropdown-wrapper');

    if (langTrigger && langDropdown) {
        on(langTrigger, 'click', (e: MouseEvent) => {
            e.stopPropagation();
            const isOpen = langDropdown.classList.toggle('menu-open');
            langTrigger.setAttribute('aria-expanded', String(isOpen));
        });
    }

    const filterTrigger = qs('#active-filter-label');
    const filterDropdown = qs('#projects-filter');

    if (filterTrigger && filterDropdown) {
        on(filterTrigger, 'click', (e: MouseEvent) => {
            e.stopPropagation();
            const isOpen = filterDropdown.classList.toggle('menu-open');
            filterTrigger.setAttribute('aria-expanded', String(isOpen));
        });
    }

    on(document, 'click', () => {
        qsa('.menu-open').forEach(el => {
            el.classList.remove('menu-open');
            el.querySelector('[aria-expanded]')?.setAttribute('aria-expanded', 'false');
        });
    });
}

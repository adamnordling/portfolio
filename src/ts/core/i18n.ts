import { qs, qsa, on, closeMenus } from '../utils/dom';
import { readStorage, writeStorage } from '../utils/storage';

export type Language = 'en' | 'sv';

const TRANSLATED_ATTRIBUTES = ['aria-label', 'title', 'alt', 'placeholder', 'href', 'data-src'] as const;

export function currentLanguage(): Language {
    return document.documentElement.lang === 'sv' ? 'sv' : 'en';
}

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
    on(qs('.lang-toggle'), 'click', (e: MouseEvent) => {
        // Open popups stay open and are re-rendered in the new language
        e.stopPropagation();
        toggleLanguage();
    });

    setLanguage(currentLanguage());

    // Back and Forward can show this page as it was left, before another page changed the language
    on(window, 'pageshow', e => {
        const saved = readStorage('site_lang');
        if (e.persisted && (saved === 'en' || saved === 'sv') && saved !== currentLanguage()) setLanguage(saved);
    });

    initDropdownInteractions();
}

function setLanguage(lang: Language): void {
    document.documentElement.lang = lang;

    translateAttributes(lang);

    window.dispatchEvent(new Event('site:languagechange'));
}

function toggleLanguage(): void {
    // A ?lang= left in the address would undo this choice on reload
    const url = new URL(window.location.href);
    if (url.searchParams.has('lang')) {
        url.searchParams.delete('lang');
        window.history.replaceState(window.history.state, '', url);
    }
    const lang = currentLanguage() === 'sv' ? 'en' : 'sv';
    // Saved only when chosen: a detected language should keep following the browser
    writeStorage('site_lang', lang);
    setLanguage(lang);
}

function initDropdownInteractions(): void {
    const filterTrigger = qs('#active-filter-label');
    const filterDropdown = qs('#projects-filter');

    if (filterTrigger && filterDropdown) {
        on(filterTrigger, 'click', (e: MouseEvent) => {
            e.stopPropagation();
            const isOpen = filterDropdown.classList.toggle('menu-open');
            filterTrigger.setAttribute('aria-expanded', String(isOpen));
        });
    }

    // Tabbing out of the menu closes it
    on(filterDropdown, 'focusout', (e: FocusEvent) => {
        if (e.relatedTarget && !filterDropdown?.contains(e.relatedTarget as Node)) {
            filterDropdown?.classList.remove('menu-open');
            filterTrigger?.setAttribute('aria-expanded', 'false');
        }
    });

    on(document, 'click', () => {
        // The portrait menu handles its own outside clicks
        closeMenus('.menu-open');
    });
}

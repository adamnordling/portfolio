import type { Label } from './outline.ts';

interface Translated {
    en: string;
    sv: string;
}

/** Shown by screen width: full on desktop and tablet, medium and short on phones. */
interface Description {
    full: string;
    medium: string;
    short: string;
}

export interface Project {
    /** Matches a `data-filter` button above the cards. */
    category: 'web' | 'ai';
    /** Used in the card's accessible name. */
    name: Translated;
    title: Label;
    badge: Translated;
    /** Where the image leads. */
    url: string;
    tooltip?: Translated;
    linkLabel: Translated;
    image: string;
    /** `image` is then a path without `-<width>.webp?v=<version>`, exported at 400, 800 and 1200px wide. */
    screenshotVersion?: number;
    /** The screenshot comes in two files: `<image>-light-<width>` and `<image>-dark-<width>`. */
    hasThemes?: boolean;
    alt: Translated;
    /** Trusted HTML. */
    description: { en: Description; sv: Description };
    /** The main button, then the secondary one. */
    links: [ProjectLink, ProjectLink];
}

interface ProjectLink {
    href: string;
    label: Label;
}

export const PROJECTS: Project[] = [
    {
        category: 'web',
        name: { en: 'Everything Developer Suite', sv: 'Everything utvecklarsvit' },
        title: 'Everything',
        badge: { en: 'Live Web App', sv: 'Live applikation' },
        url: 'https://everything.adamnordling.se/',
        tooltip: { en: 'Open Everything Developer & Utility Suite (opens in new tab)', sv: 'Öppna Everything (öppnas i ny flik)' },
        linkLabel: { en: 'Open Everything Developer & Utility Suite (opens in new tab)', sv: 'Öppna Everything (öppnas i ny flik)' },
        image: './assets/projects/everything',
        screenshotVersion: 1,
        alt: { en: 'Everything Developer Suite & Dashboard', sv: 'Översikt över Everything utvecklarsvit' },
        description: {
            en: {
                full: 'A client-side developer suite and dashboard running entirely in the browser. Combines live system telemetry, speed benchmark, timezone converter, weather, and daily planners with a 9-drill Brain Lab, CS flashcards, WebAssembly image/PDF converter, streaming SHA/CSP hash studio, OG image maker, developer handbook, and Windows playbook.',
                medium: 'A developer suite that runs entirely in your browser: 30+ tools, including system telemetry, file converters, hashing, planners, flashcards and a Brain Lab.',
                short: '30+ everyday and developer tools that run entirely in your browser: converters, hashing, planners, a Brain Lab and more.'
            },
            sv: {
                full: 'En klientbaserad utvecklarplattform och dashboard som körs helt lokalt i webbläsaren. Kombinerar systemtelemetri, hastighetstest, tidszonskonverterare, väder och kalender med Brain Lab, CS-flashcards, WebAssembly-bild/PDF-konverterare, strömmande SHA/CSP-hashstudio, OG-bildskapare, utvecklarhandbok och Windows-playbook.',
                medium: 'En utvecklarplattform som körs helt i webbläsaren: 30+ verktyg, bland annat systemtelemetri, filkonverterare, hashning, planering, flashcards och Brain Lab.',
                short: '30+ vardags- och utvecklarverktyg som körs helt i webbläsaren: konverterare, hashning, planering, Brain Lab med mera.'
            }
        },
        links: [
            { href: 'https://everything.adamnordling.se/', label: { en: 'Live App ↗', sv: 'Öppna App ↗' } },
            { href: 'https://github.com/adamnordling/everything', label: { en: 'GitHub', sv: 'Källkod' } }
        ]
    },
    {
        category: 'ai',
        name: { en: 'Trajectory ML Augmentation', sv: 'Trajektorieaugmentering' },
        title: { en: 'Trajectory ML Augmentation', sv: 'Trajektorieaugmentering (ML)' },
        badge: { en: 'M.Sc. Research · Open Science', sv: 'M.Sc. Forskning · Open Science' },
        url: 'https://github.com/adamnordling/master-thesis-trajectory-data-augmentation',
        tooltip: { en: 'Trajectory ML Augmentation GitHub Repository (opens in new tab)', sv: 'Trajektorieaugmentering på GitHub (öppnas i ny flik)' },
        linkLabel: { en: 'Trajectory ML Augmentation GitHub Repository (opens in new tab)', sv: 'Trajektorieaugmentering på GitHub (öppnas i ny flik)' },
        image: './assets/projects/thesis-portfolio-cover',
        screenshotVersion: 1,
        hasThemes: true,
        alt: {
            en: 'Thesis summary with UMAP decision boundaries and a results table',
            sv: 'Sammanfattning av examensarbetet med UMAP-beslutsgränser och resultattabell'
        },
        description: {
            en: {
                full: 'Master\'s thesis research (<em>"A Systematic Approach for Selecting Trajectories for Data Augmentation"</em>) exploring when and how to augment spatio-temporal trajectories. Replaces naive random sampling with active selection strategies (Outlierness, Uncertainty, Diversity), backed by Optuna optimization, 72-D kinematic feature extraction, and UMAP topological manifold analysis.',
                medium: 'My master’s thesis on when and how to augment spatio-temporal trajectories, replacing random sampling with active selection, Optuna tuning and UMAP analysis.',
                short: 'My master’s thesis: choosing which trajectories to augment, using active selection instead of random sampling.'
            },
            sv: {
                full: 'Masterexamensforskning (<em>"A Systematic Approach for Selecting Trajectories for Data Augmentation"</em>) som undersöker när och hur geospatiala trajektorier bör augmenteras. Ersätter slumpmässig sampling med aktiva urvalsstrategier (Outlierness, Uncertainty, Diversity), understött av Optuna-optimering, 72-dimensionell kinematisk feature extraction och topologisk UMAP-analys.',
                medium: 'Mitt masterexamensarbete om när och hur trajektorier bör augmenteras, med aktivt urval i stället för slump, Optuna-optimering och UMAP-analys.',
                short: 'Mitt masterexamensarbete: att välja vilka trajektorier som ska augmenteras, med aktivt urval i stället för slumpen.'
            }
        },
        links: [
            { href: 'https://github.com/adamnordling/master-thesis-trajectory-data-augmentation', label: { en: 'GitHub Repository', sv: 'GitHub-källkod' } },
            { href: 'https://arxiv.org/abs/2606.10938', label: 'arXiv Paper ↗' }
        ]
    },
    {
        category: 'web',
        name: { en: 'Open Nutrition', sv: 'Open Nutrition' },
        title: 'Open Nutrition',
        badge: { en: 'Live Web App', sv: 'Live applikation' },
        url: 'https://opennutrition.adamnordling.se/',
        linkLabel: { en: 'Open Nutrition live web application (opens in new tab)', sv: 'Öppna webbappen Open Nutrition (öppnas i ny flik)' },
        image: './assets/projects/opennutrition',
        screenshotVersion: 1,
        alt: {
            en: 'Open Nutrition food tracker with a nutrient breakdown',
            sv: 'Open Nutritions matdagbok med näringsöversikt'
        },
        description: {
            en: {
                full: 'A free, open source nutrition tracker built to show the full picture. Tracks every nutrient and antinutrient beyond basic calories, featuring biological absorption rates, deep food profiles, and actionable preparation tips.',
                medium: 'A free, open source nutrition tracker that shows the full picture: every nutrient and antinutrient, absorption rates, food profiles and preparation tips.',
                short: 'A free, open source nutrition tracker covering nutrients, antinutrients and absorption, not just calories.'
            },
            sv: {
                full: 'En gratis och öppen källkodsbaserad näringsspårare som visar hela bilden. Kartlägger alla näringsämnen och antinäringsämnen bortom vanliga kalorier, med verkligt biologiskt upptag, livsmedelsprofiler och praktiska tillagningstips.',
                medium: 'En gratis näringsspårare med öppen källkod som visar helheten: näringsämnen, antinäringsämnen, upptag, livsmedelsprofiler och tillagningstips.',
                short: 'En gratis näringsspårare med öppen källkod som visar näringsämnen, antinäringsämnen och upptag, inte bara kalorier.'
            }
        },
        links: [
            { href: 'https://opennutrition.adamnordling.se/', label: { en: 'Live App ↗', sv: 'Öppna App ↗' } },
            { href: 'https://github.com/adamnordling/open_nutrition/', label: { en: 'GitHub', sv: 'Källkod' } }
        ]
    }
];

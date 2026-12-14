import type { Label } from './outline.ts';

interface Translated {
    en: string;
    sv: string;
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
    /** Trusted HTML. Cards show the first lines, so open with a sentence that stands on its own. */
    description: Translated;
    /** The main button, then the secondary one. */
    links: [ProjectLink, ProjectLink];
}

interface ProjectLink {
    href: string;
    label: Label;
    /** Shown on hover. */
    hint: Translated;
}

export const PROJECTS: Project[] = [
    {
        category: 'web',
        name: { en: 'Everything Developer Suite', sv: 'Everything utvecklarsvit' },
        title: 'Everything',
        badge: { en: 'Live Web App', sv: 'Live applikation' },
        url: 'https://everything.adamnordling.se/',
        tooltip: {
            en: 'Open Everything Developer & Utility Suite (opens in new tab)',
            sv: 'Öppna Everything (öppnas i ny flik)'
        },
        linkLabel: {
            en: 'Open Everything Developer & Utility Suite (opens in new tab)',
            sv: 'Öppna Everything (öppnas i ny flik)'
        },
        image: './assets/projects/everything',
        screenshotVersion: 1,
        alt: { en: 'Everything Developer Suite & Dashboard', sv: 'Översikt över Everything utvecklarsvit' },
        description: {
            en: '30+ everyday and developer tools that run entirely in your browser. A client-side suite and dashboard combining live system telemetry, speed benchmark, timezone converter, weather and daily planners with a 9-drill Brain Lab, CS flashcards, WebAssembly image/PDF converter, streaming SHA/CSP hash studio, OG image maker, developer handbook and Windows playbook.',
            sv: '30+ vardags- och utvecklarverktyg som körs helt i webbläsaren. En klientbaserad plattform och dashboard som kombinerar systemtelemetri, hastighetstest, tidszonskonverterare, väder och kalender med Brain Lab, CS-flashcards, WebAssembly-bild/PDF-konverterare, strömmande SHA/CSP-hashstudio, OG-bildskapare, utvecklarhandbok och Windows-playbook.'
        },
        links: [
            {
                href: 'https://everything.adamnordling.se/',
                label: { en: 'Live App ↗', sv: 'Öppna App ↗' },
                hint: {
                    en: 'Try all the tools in your browser, no account needed (opens in new tab)',
                    sv: 'Testa verktygen direkt i webbläsaren, utan konto (öppnas i ny flik)'
                }
            },
            {
                href: 'https://github.com/adamnordling/everything',
                label: { en: 'GitHub', sv: 'Källkod' },
                hint: {
                    en: 'Source code for Everything on GitHub (opens in new tab)',
                    sv: 'Källkoden till Everything på GitHub (öppnas i ny flik)'
                }
            }
        ]
    },
    {
        category: 'ai',
        name: { en: 'Trajectory ML Augmentation', sv: 'Trajektorieaugmentering' },
        title: { en: 'Trajectory ML Augmentation', sv: 'Trajektorieaugmentering (ML)' },
        badge: { en: 'M.Sc. Research · Open Science', sv: 'M.Sc. Forskning · Open Science' },
        url: 'https://github.com/adamnordling/master-thesis-trajectory-data-augmentation',
        tooltip: {
            en: 'Trajectory ML Augmentation GitHub Repository (opens in new tab)',
            sv: 'Trajektorieaugmentering på GitHub (öppnas i ny flik)'
        },
        linkLabel: {
            en: 'Trajectory ML Augmentation GitHub Repository (opens in new tab)',
            sv: 'Trajektorieaugmentering på GitHub (öppnas i ny flik)'
        },
        image: './assets/projects/thesis-portfolio-cover',
        screenshotVersion: 1,
        hasThemes: true,
        alt: {
            en: 'Thesis summary with UMAP decision boundaries and a results table',
            sv: 'Sammanfattning av examensarbetet med UMAP-beslutsgränser och resultattabell'
        },
        description: {
            en: 'Choosing which trajectories to augment, instead of picking them at random. My master’s thesis, <em>"A Systematic Approach for Selecting Trajectories for Data Augmentation"</em>, explores when and how to augment spatio-temporal trajectories. It replaces naive random sampling with active selection strategies (Outlierness, Uncertainty, Diversity), backed by Optuna optimization, 72-D kinematic feature extraction and UMAP topological manifold analysis.',
            sv: 'Att välja vilka trajektorier som ska augmenteras, i stället för att slumpa. Mitt masterexamensarbete, <em>"A Systematic Approach for Selecting Trajectories for Data Augmentation"</em>, undersöker när och hur geospatiala trajektorier bör augmenteras. Slumpmässig sampling ersätts med aktiva urvalsstrategier (Outlierness, Uncertainty, Diversity), understött av Optuna-optimering, 72-dimensionell kinematisk feature extraction och topologisk UMAP-analys.'
        },
        links: [
            {
                href: 'https://github.com/adamnordling/master-thesis-trajectory-data-augmentation',
                label: { en: 'GitHub Repository', sv: 'GitHub-källkod' },
                hint: {
                    en: 'Code and experiments behind the thesis (opens in new tab)',
                    sv: 'Koden och experimenten bakom arbetet (öppnas i ny flik)'
                }
            },
            {
                href: 'https://arxiv.org/abs/2606.10938',
                label: 'arXiv Paper ↗',
                hint: {
                    en: 'Read the paper on arXiv (opens in new tab)',
                    sv: 'Läs artikeln på arXiv (öppnas i ny flik)'
                }
            }
        ]
    },
    {
        category: 'web',
        name: { en: 'Open Nutrition', sv: 'Open Nutrition' },
        title: 'Open Nutrition',
        badge: { en: 'Live Web App', sv: 'Live applikation' },
        url: 'https://opennutrition.adamnordling.se/',
        tooltip: {
            en: 'Open Nutrition, the free nutrition tracker (opens in new tab)',
            sv: 'Öppna Nutrition, den fria näringsspåraren (öppnas i ny flik)'
        },
        linkLabel: {
            en: 'Open Nutrition live web application (opens in new tab)',
            sv: 'Öppna webbappen Open Nutrition (öppnas i ny flik)'
        },
        image: './assets/projects/opennutrition',
        screenshotVersion: 1,
        alt: {
            en: 'Open Nutrition food tracker with a nutrient breakdown',
            sv: 'Open Nutritions matdagbok med näringsöversikt'
        },
        description: {
            en: 'A free, open source nutrition tracker that shows the full picture. It tracks every nutrient and antinutrient beyond basic calories, with biological absorption rates, deep food profiles and actionable preparation tips.',
            sv: 'En gratis näringsspårare med öppen källkod som visar hela bilden. Den kartlägger alla näringsämnen och antinäringsämnen bortom vanliga kalorier, med verkligt biologiskt upptag, livsmedelsprofiler och praktiska tillagningstips.'
        },
        links: [
            {
                href: 'https://opennutrition.adamnordling.se/',
                label: { en: 'Live App ↗', sv: 'Öppna App ↗' },
                hint: {
                    en: 'Track a day of food, free and without an account (opens in new tab)',
                    sv: 'Logga en dags mat, gratis och utan konto (öppnas i ny flik)'
                }
            },
            {
                href: 'https://github.com/adamnordling/open_nutrition/',
                label: { en: 'GitHub', sv: 'Källkod' },
                hint: {
                    en: 'Source code for Open Nutrition on GitHub (opens in new tab)',
                    sv: 'Källkoden till Open Nutrition på GitHub (öppnas i ny flik)'
                }
            }
        ]
    }
];

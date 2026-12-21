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
    /** Shows a yellow dot in the badge instead of the green live one. */
    isInDevelopment?: boolean;
    /** Where the image leads. */
    url: string;
    tooltip?: Translated;
    linkLabel: Translated;
    image: string;
    /**
     * `image` is then a path without `-<width>.webp`, exported at 400, 800 and 1200px wide. Kept in src/assets
     * so the build names each file by its content: a replaced screenshot shows at once, no version to bump.
     */
    isScreenshot?: boolean;
    /** Set when there is one screenshot per theme, as `<image>-<suffix>-<width>`: [light theme, dark theme]. */
    themeSuffixes?: [light: string, dark: string];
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
        name: { en: 'Everything', sv: 'Everything' },
        title: 'Everything',
        badge: { en: 'Live Web App', sv: 'Live applikation' },
        url: 'https://everything.adamnordling.se/',
        tooltip: {
            en: 'Open the Everything app (opens in new tab)',
            sv: 'Öppna Everything (öppnas i ny flik)'
        },
        linkLabel: {
            en: 'Open the Everything app (opens in new tab)',
            sv: 'Öppna Everything (öppnas i ny flik)'
        },
        image: '/src/assets/projects/everything',
        isScreenshot: true,
        themeSuffixes: ['white', 'black'],
        alt: { en: 'The Everything dashboard', sv: 'Startsidan i Everything' },
        description: {
            en: 'A dashboard for the day and 32 focused tools for everyday life and development, with no accounts, analytics or ads, and files processed on your own device. The dashboard brings together a precise clock, time zone converter, live weather, network telemetry with a speed test, a calendar, tasks and tech news. Around it are brain training with ten drills, coding flashcards, a job tracker that builds CVs, a salary calculator, an image and PDF converter, a hash calculator, a social preview image maker and setup guides for Windows, Linux, phones and TVs, all in one place.',
            sv: 'En dashboard för dagen och 32 fokuserade verktyg för vardag och utveckling, utan konton, analysverktyg eller reklam, och filer behandlas på din egen enhet. Dashboarden samlar en exakt klocka, tidszonskonverterare, aktuellt väder, nätverkstelemetri med hastighetstest, en kalender, uppgifter och tekniknyheter. Runt den finns hjärnträning med tio övningar, kodflashcards, en jobbspårare som bygger CV, en lönekalkylator, en konverterare för bilder och PDF, en hashkalkylator, en skapare av förhandsbilder för delning och installationsguider för Windows, Linux, mobiler och TV, allt på ett ställe.'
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
        image: '/src/assets/projects/thesis-portfolio-cover',
        isScreenshot: true,
        themeSuffixes: ['light', 'dark'],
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
        badge: { en: 'Under development', sv: 'Under utveckling' },
        isInDevelopment: true,
        url: 'https://opennutrition.adamnordling.se/',
        tooltip: {
            en: 'Open Nutrition, the free nutrition tracker (opens in new tab)',
            sv: 'Öppna Nutrition, den fria näringsspåraren (öppnas i ny flik)'
        },
        linkLabel: {
            en: 'Open Nutrition live web application (opens in new tab)',
            sv: 'Öppna webbappen Open Nutrition (öppnas i ny flik)'
        },
        image: '/src/assets/projects/opennutrition',
        isScreenshot: true,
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

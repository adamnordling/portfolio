import type { EDUCATION_COURSES } from '../ts/data/education-data.ts';
import type { SKILLS_DATA } from '../ts/data/skills-data.ts';

/** A string is shown in both languages. */
export type Label = string | { en: string; sv: string };

export interface Degree {
    title: Label;
    credits: Label;
    years: string;
    columns: { id: keyof typeof EDUCATION_COURSES; label: Label; thesis?: true }[][];
}

export interface SkillGroup {
    name: Label;
    preview: Label;
    skills: { key: keyof typeof SKILLS_DATA; label: Label }[];
}

export const DEGREES: Degree[] = [
    {
        title: { en: 'M.Sc. Software Technology', sv: 'Masterexamen i Programvaruteknik' },
        credits: { en: '(120 Credits)', sv: '(120 HP)' },
        years: '2023 – 2026',
        columns: [
            [
                { id: '4DV650', label: { en: 'Systems Modeling (4DV650)', sv: 'Systemmodellering (4DV650)' } },
                { id: '4DV507', label: { en: 'Code Transformation (4DV507)', sv: 'Kodtransformation (4DV507)' } },
                { id: '4DV651', label: { en: 'Model-based Project (4DV651)', sv: 'Modellbaserat projekt (4DV651)' } },
                { id: '4DV701', label: { en: 'Formal Methods (4DV701)', sv: 'Formella metoder (4DV701)' } },
                {
                    id: '4DV504',
                    label: { en: 'Selected Topics in CS (4DV504)', sv: 'Valda ämnen i datavetenskap (4DV504)' }
                },
                { id: '4DV660', label: { en: 'Machine Learning (4DV660)', sv: 'Maskininlärning (4DV660)' } },
                { id: '4DV657', label: { en: 'Parallel Computing (4DV657)', sv: 'Parallella beräkningar (4DV657)' } },
                { id: '4DV652', label: { en: 'Data Intensive Systems (4DV652)', sv: 'Dataintensiva system (4DV652)' } },
                { id: '4DV661', label: { en: 'Deep Machine Learning (4DV661)', sv: 'Djup maskininlärning (4DV661)' } }
            ],
            [
                { id: '2DV614', label: { en: 'Lean Startup (2DV614)', sv: 'Lean Startup (2DV614)' } },
                {
                    id: '4DV805',
                    label: { en: 'Information Visualization (4DV805)', sv: 'Informationsvisualisering (4DV805)' }
                },
                { id: '4DV510', label: { en: 'Data Mining (4DV510)', sv: 'Data Mining (4DV510)' } },
                { id: '4DV807', label: { en: 'Visualization Project (4DV807)', sv: 'Visualiseringsprojekt (4DV807)' } },
                {
                    id: '4DV806',
                    label: { en: 'Advanced Visualization (4DV806)', sv: 'Avancerad visualisering (4DV806)' }
                },
                {
                    id: '4DV502',
                    label: { en: 'Scientific Methods in CS (4DV502)', sv: 'Vetenskapliga metoder (4DV502)' }
                },
                {
                    id: '5DV50E',
                    label: { en: "Master's Thesis (5DV50E)", sv: 'Masterexamensarbete (5DV50E)' },
                    thesis: true
                }
            ]
        ]
    },
    {
        title: { en: 'B.Sc. Network Security', sv: 'Kandidatexamen i Nätverkssäkerhet' },
        credits: { en: '(180 Credits)', sv: '(180 HP)' },
        years: '2020 – 2023',
        columns: [
            [
                { id: '1MA441', label: { en: 'Basic Mathematics (1MA441)', sv: 'Grundläggande matematik (1MA441)' } },
                {
                    id: '1DV501',
                    label: { en: 'Intro to Programming (1DV501)', sv: 'Introduktionsprogrammering (1DV501)' }
                },
                { id: '1DV700', label: { en: 'Computer Security (1DV700)', sv: 'Datorsäkerhet (1DV700)' } },
                {
                    id: '1DV510',
                    label: { en: 'Technical Communication (1DV510)', sv: 'Teknisk kommunikation (1DV510)' }
                },
                { id: '1DV503', label: { en: 'Database Technology (1DV503)', sv: 'Databasteknik (1DV503)' } },
                { id: '1DV502', label: { en: 'Object-Oriented Prog (1DV502)', sv: 'Objektorienterad prog (1DV502)' } },
                { id: '1MA462', label: { en: 'Discrete Mathematics (1MA462)', sv: 'Diskret matematik (1MA462)' } },
                { id: '1DV508', label: { en: 'Project in CS (1DV508)', sv: 'Projekt i datavetenskap (1DV508)' } },
                { id: '1DT301', label: { en: 'Computer Technology 1 (1DT301)', sv: 'Datorteknik 1 (1DT301)' } },
                { id: '1DV607', label: { en: 'OO Analysis & Design (1DV607)', sv: 'OO Analys & Design (1DV607)' } },
                { id: '1DV512', label: { en: 'Operating Systems (1DV512)', sv: 'Operativsystem (1DV512)' } }
            ],
            [
                { id: '1ME321', label: { en: 'Web Technology 1 (1ME321)', sv: 'Webbteknik 1 (1ME321)' } },
                { id: '1DV701', label: { en: 'Computer Networks (1DV701)', sv: 'Datanät (1DV701)' } },
                { id: '1MA464', label: { en: 'Cryptography (1MA464)', sv: 'Kryptografi (1MA464)' } },
                { id: '2DV702', label: { en: 'Internet Security (2DV702)', sv: 'Internetsäkerhet (2DV702)' } },
                { id: '1DV721', label: { en: 'System Administration (1DV721)', sv: 'Systemadministration (1DV721)' } },
                {
                    id: '2DV505',
                    label: { en: 'Current Topics in CS (2DV505)', sv: 'Aktuella ämnen i datavetenskap (2DV505)' }
                },
                { id: '2DV703', label: { en: 'Wireless Security (2DV703)', sv: 'Trådlös säkerhet (2DV703)' } },
                { id: '2DV704', label: { en: 'Digital Forensics (2DV704)', sv: 'Digital forensik (2DV704)' } },
                { id: '1DV528', label: { en: 'Web Programming (1DV528)', sv: 'Webbprogrammering (1DV528)' } },
                { id: '1ME322', label: { en: 'Web Technology 2 (1ME322)', sv: 'Webbteknik 2 (1ME322)' } },
                {
                    id: '2DV50E',
                    label: { en: "Bachelor's Thesis (2DV50E)", sv: 'Kandidatarbete (2DV50E)' },
                    thesis: true
                }
            ]
        ]
    }
];

export const SKILL_COLUMNS: SkillGroup[][] = [
    [
        {
            name: { en: 'Languages', sv: 'Programmeringsspråk' },
            preview: { en: 'Python, Java, TypeScript...', sv: 'Python, Java, TypeScript...' },
            skills: [
                { key: 'python', label: 'Python' },
                { key: 'java', label: 'Java' },
                { key: 'ts-js', label: 'JavaScript & TypeScript' },
                { key: 'cpp', label: 'C++' },
                { key: 'c', label: 'C' },
                { key: 'cuda', label: 'CUDA' },
                { key: 'sql', label: 'SQL' },
                { key: 'bash', label: 'Bash' }
            ]
        },
        {
            name: { en: 'AI & Machine Learning', sv: 'AI & Maskininlärning' },
            preview: { en: 'Deep Learning, Optuna, TensorFlow...', sv: 'Djupinlärning, Optuna, TensorFlow...' },
            skills: [
                {
                    key: 'deep-learning',
                    label: { en: 'Deep Learning (CNN, RNN, LSTM)', sv: 'Djupinlärning (CNN, RNN, LSTM)' }
                },
                {
                    key: 'optuna',
                    label: { en: 'Optuna & Hyperparameter Tuning', sv: 'Optuna & Hyperparameteroptimering' }
                },
                { key: 'pose', label: { en: 'Pose Estimation & MoveNet', sv: 'Rörelseanalys & MoveNet' } },
                { key: 'data-mining', label: { en: 'Data Mining Algorithms', sv: 'Data Mining-algoritmer' } },
                {
                    key: 'dim-reduction',
                    label: { en: 'Dimensionality Reduction (UMAP, PCA)', sv: 'Dimensionsreduktion (UMAP, PCA)' }
                }
            ]
        },
        {
            name: { en: 'Web & Fullstack', sv: 'Webb & Fullstack' },
            preview: { en: 'Node.js, Express, Angular...', sv: 'Node.js, Express, Angular...' },
            skills: [
                { key: 'node-express', label: 'Node.js & Express' },
                { key: 'angular', label: 'Angular' },
                { key: 'websockets', label: { en: 'WebSockets & Real-Time', sv: 'WebSockets & Realtid' } },
                { key: 'flask', label: 'Flask' },
                {
                    key: 'scraping',
                    label: { en: 'Web Scraping (Cheerio, Axios)', sv: 'Web Scraping (Cheerio, Axios)' }
                }
            ]
        },
        {
            name: { en: 'Architecture & Compilers', sv: 'Arkitektur & Kompilatorer' },
            preview: { en: 'Compilers, AST, Bytecode...', sv: 'Kompilatorer, AST, Bytekod...' },
            skills: [
                { key: 'compilers', label: { en: 'Compiler Construction & AST', sv: 'Kompilatorkonstruktion & AST' } },
                { key: 'bytecode', label: { en: 'Bytecode & Virtual Machines', sv: 'Bytekod & Virtuella maskiner' } },
                { key: 'design-patterns', label: { en: 'Design Patterns & UML', sv: 'Designmönster & UML' } },
                {
                    key: 'formal-verification',
                    label: { en: 'Formal Verification (Dafny, UPPAAL)', sv: 'Formell verifiering (Dafny, UPPAAL)' }
                }
            ]
        }
    ],
    [
        {
            name: { en: 'Security & Networks', sv: 'Säkerhet & Nätverk' },
            preview: { en: 'Wireshark, OWASP, Cryptography...', sv: 'Wireshark, OWASP, Kryptografi...' },
            skills: [
                { key: 'wireshark', label: { en: 'Wireshark & Packet Analysis', sv: 'Wireshark & Paketanalys' } },
                {
                    key: 'web-security',
                    label: { en: 'Web Security & OWASP Top 10', sv: 'Webbsäkerhet & OWASP Top 10' }
                },
                { key: 'cryptography', label: { en: 'Applied Cryptography & PKI', sv: 'Tillämpad kryptografi & PKI' } },
                { key: 'firewalls', label: { en: 'Firewalls & Network Defense', sv: 'Brandväggar & Nätverksförsvar' } },
                { key: 'wireless', label: { en: 'Wireless & Mobile Security', sv: 'Trådlös & Mobil säkerhet' } }
            ]
        },
        {
            name: { en: 'DevOps & Cloud', sv: 'DevOps & Moln' },
            preview: { en: 'Docker, CI/CD, Cloudflare...', sv: 'Docker, CI/CD, Cloudflare...' },
            skills: [
                { key: 'docker', label: { en: 'Docker & Containerization', sv: 'Docker & Containerisering' } },
                { key: 'cicd', label: 'GitLab & GitHub CI/CD' },
                { key: 'cloudflare', label: 'Cloudflare Edge & Pages' },
                { key: 'scrum', label: { en: 'Scrum Master & Agile', sv: 'Scrum Master & Agilt' } }
            ]
        },
        {
            name: { en: 'Data & Databases', sv: 'Data & Databaser' },
            preview: { en: 'MongoDB, PyArrow, Pandas...', sv: 'MongoDB, PyArrow, Pandas...' },
            skills: [
                { key: 'mongodb', label: 'MongoDB (NoSQL)' },
                { key: 'pyarrow', label: { en: 'PyArrow & Feather Storage', sv: 'PyArrow & Feather-lagring' } },
                { key: 'pandas-numpy', label: 'Pandas & NumPy' }
            ]
        },
        {
            name: { en: 'Forensics & Systems', sv: 'Forensik & System' },
            preview: { en: 'Digital Forensics, Linux, Sockets...', sv: 'Digital forensik, Linux, Sockets...' },
            skills: [
                {
                    key: 'digital-forensics',
                    label: { en: 'Digital Forensics & Artifacts', sv: 'Digital forensik & Spårsäkring' }
                },
                { key: 'linux', label: { en: 'Linux & Unix Administration', sv: 'Linux & Unix-administration' } },
                {
                    key: 'sockets',
                    label: { en: 'Network Sockets (RFC Implementation)', sv: 'Nätverkssockets (RFC-implementation)' }
                }
            ]
        }
    ]
];

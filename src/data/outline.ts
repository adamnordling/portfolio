import type { EDUCATION_COURSES } from './education-data.ts';
import type { SKILLS_DATA } from './skills-data.ts';

/** A string is shown in both languages. */
export type Label = string | { en: string; sv: string };

export interface Degree {
    title: Label;
    credits: Label;
    years: string;
    /** The `id` is the course code, shown after the name where there is room. */
    columns: { id: keyof typeof EDUCATION_COURSES; label: Label; thesis?: true }[][];
}

export interface SkillGroup {
    name: Label;
    /** The main skills, shown while folded. At most 26 characters, or small laptops cut it off. */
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
                { id: '4DV650', label: { en: 'Systems Modeling', sv: 'Systemmodellering' } },
                { id: '4DV507', label: { en: 'Code Transformation', sv: 'Kodtransformation' } },
                { id: '4DV651', label: { en: 'Model-based Project', sv: 'Modellbaserat projekt' } },
                { id: '4DV701', label: { en: 'Formal Methods', sv: 'Formella metoder' } },
                { id: '4DV504', label: { en: 'Selected Topics in CS', sv: 'Valda ämnen i datavetenskap' } },
                { id: '4DV660', label: { en: 'Machine Learning', sv: 'Maskininlärning' } },
                { id: '4DV657', label: { en: 'Parallel Computing', sv: 'Parallella beräkningar' } },
                { id: '4DV652', label: { en: 'Data Intensive Systems', sv: 'Dataintensiva system' } },
                { id: '4DV661', label: { en: 'Deep Machine Learning', sv: 'Djup maskininlärning' } }
            ],
            [
                { id: '2DV614', label: { en: 'Lean Startup', sv: 'Lean Startup' } },
                { id: '4DV805', label: { en: 'Information Visualization', sv: 'Informationsvisualisering' } },
                { id: '4DV510', label: { en: 'Data Mining', sv: 'Data Mining' } },
                { id: '4DV807', label: { en: 'Visualization Project', sv: 'Visualiseringsprojekt' } },
                { id: '4DV806', label: { en: 'Advanced Visualization', sv: 'Avancerad visualisering' } },
                { id: '4DV502', label: { en: 'Scientific Methods in CS', sv: 'Vetenskapliga metoder' } },
                { id: '5DV50E', label: { en: "Master's Thesis", sv: 'Masterexamensarbete' }, thesis: true }
            ]
        ]
    },
    {
        title: { en: 'B.Sc. Network Security', sv: 'Kandidatexamen i Nätverkssäkerhet' },
        credits: { en: '(180 Credits)', sv: '(180 HP)' },
        years: '2020 – 2023',
        columns: [
            [
                { id: '1MA441', label: { en: 'Basic Mathematics', sv: 'Grundläggande matematik' } },
                { id: '1DV501', label: { en: 'Introduction to Programming', sv: 'Introduktionsprogrammering' } },
                { id: '1DV700', label: { en: 'Computer Security', sv: 'Datorsäkerhet' } },
                { id: '1DV510', label: { en: 'Technical Communication', sv: 'Teknisk kommunikation' } },
                { id: '1DV503', label: { en: 'Database Technology', sv: 'Databasteknik' } },
                { id: '1DV502', label: { en: 'Object-Oriented Programming', sv: 'Objektorienterad programmering' } },
                { id: '1MA462', label: { en: 'Discrete Mathematics', sv: 'Diskret matematik' } },
                { id: '1DV508', label: { en: 'Project in CS', sv: 'Projekt i datavetenskap' } },
                { id: '1DT301', label: { en: 'Computer Technology 1', sv: 'Datorteknik 1' } },
                {
                    id: '1DV607',
                    label: { en: 'Object-Oriented Analysis & Design', sv: 'Objektorienterad analys & design' }
                },
                { id: '1DV512', label: { en: 'Operating Systems', sv: 'Operativsystem' } }
            ],
            [
                { id: '1ME321', label: { en: 'Web Technology 1', sv: 'Webbteknik 1' } },
                { id: '1DV701', label: { en: 'Computer Networks', sv: 'Datornät' } },
                { id: '1MA464', label: { en: 'Cryptography', sv: 'Kryptografi' } },
                { id: '2DV702', label: { en: 'Internet Security', sv: 'Internetsäkerhet' } },
                { id: '1DV721', label: { en: 'System Administration', sv: 'Systemadministration' } },
                { id: '2DV505', label: { en: 'Current Topics in CS', sv: 'Aktuella ämnen i datavetenskap' } },
                { id: '2DV703', label: { en: 'Wireless Security', sv: 'Trådlös säkerhet' } },
                { id: '2DV704', label: { en: 'Digital Forensics', sv: 'Digital forensik' } },
                { id: '1DV528', label: { en: 'Web Programming', sv: 'Webbprogrammering' } },
                { id: '1ME322', label: { en: 'Web Technology 2', sv: 'Webbteknik 2' } },
                { id: '2DV50E', label: { en: "Bachelor's Thesis", sv: 'Kandidatarbete' }, thesis: true }
            ]
        ]
    }
];

export const SKILL_COLUMNS: SkillGroup[][] = [
    [
        {
            name: { en: 'Languages', sv: 'Programmeringsspråk' },
            preview: 'Python, Java, TypeScript',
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
            preview: { en: 'Deep Learning, Data Mining', sv: 'Djupinlärning, Data Mining' },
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
            preview: 'Node.js, Express, Angular',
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
            preview: { en: 'Compilers, AST, Bytecode', sv: 'Kompilatorer, AST, Bytekod' },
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
            preview: 'Wireshark, OWASP, PKI',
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
            preview: 'Docker, CI/CD, Cloudflare',
            skills: [
                { key: 'docker', label: { en: 'Docker & Containerization', sv: 'Docker & Containerisering' } },
                { key: 'cicd', label: 'GitLab & GitHub CI/CD' },
                { key: 'cloudflare', label: 'Cloudflare Edge & Pages' },
                { key: 'scrum', label: { en: 'Scrum Master & Agile', sv: 'Scrum Master & Agilt' } }
            ]
        },
        {
            name: { en: 'Data & Databases', sv: 'Data & Databaser' },
            preview: 'MongoDB, PyArrow, Pandas',
            skills: [
                { key: 'mongodb', label: 'MongoDB (NoSQL)' },
                { key: 'pyarrow', label: { en: 'PyArrow & Feather Storage', sv: 'PyArrow & Feather-lagring' } },
                { key: 'pandas-numpy', label: 'Pandas & NumPy' }
            ]
        },
        {
            name: { en: 'Forensics & Systems', sv: 'Forensik & System' },
            preview: { en: 'Forensics, Linux, Sockets', sv: 'Forensik, Linux, Sockets' },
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

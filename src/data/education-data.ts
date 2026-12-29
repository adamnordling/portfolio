export interface CourseData {
    code: string;
    title: { en: string; sv: string };
    /** One plain sentence: what the course was about. */
    summary: { en: string; sv: string };
    /** What I did and covered, one short line each. */
    points: { en: string[]; sv: string[] };
    tags: string[];
    exam: { en: string; sv: string };
    links?: { label: string; url: string }[];
}

export const EDUCATION_COURSES = {
    '4DV650': {
        code: '4DV650 · 5 HP (A1N)',
        title: {
            en: 'Systems Modeling and Simulation',
            sv: 'Systemmodellering och simulering'
        },
        summary: {
            en: 'Modelling systems and simulating how they behave.',
            sv: 'Att modellera system och simulera hur de beter sig.'
        },
        points: {
            en: [
                'Simulated queue bottlenecks and interacting agents',
                'Worked with event-driven, continuous, deterministic and stochastic models',
                'Used Monte Carlo sampling and queueing analysis'
            ],
            sv: [
                'Simulerade flaskhalsar i köer och agenter som samverkar',
                'Arbetade med händelsestyrda, kontinuerliga, deterministiska och stokastiska modeller',
                'Använde Monte Carlo-metoder och köteori'
            ]
        },
        tags: ['Simulink', 'Modelica', 'Monte Carlo'],
        exam: { en: 'Written take-home exam', sv: 'Skriftlig hemtentamen' }
    },
    '4DV507': {
        code: '4DV507 · 5 HP (A1N)',
        title: {
            en: 'Code Transformation and Interpretation',
            sv: 'Kodtransformation och interpretatorer'
        },
        summary: {
            en: 'How a compiler works, by building one from scratch.',
            sv: 'Hur en kompilator fungerar, genom att bygga en från grunden.'
        },
        points: {
            en: [
                'Built a 4-stage compiler in Java',
                'Parsed code with ANTLR into a syntax tree, with symbol tables and type checks',
                'Generated Python code and ran Java bytecode with ASM'
            ],
            sv: [
                'Byggde en kompilator i fyra steg i Java',
                'Tolkade kod med ANTLR till ett syntaxträd med symboltabeller och typkontroll',
                'Genererade Python-kod och körde Java-bytekod med ASM'
            ]
        },
        tags: ['Java', 'ANTLR', 'ASM', 'AST'],
        exam: { en: 'Campus exam on parsing and bytecode interpreters', sv: 'Salstentamen om parsning och bytekod' }
    },
    '4DV651': {
        code: '4DV651 · 10 HP (A1N)',
        title: {
            en: 'Project in Model-based Development',
            sv: 'Projekt i modellbaserad utveckling'
        },
        summary: {
            en: 'Generating software from models instead of writing it all by hand.',
            sv: 'Att generera programvara från modeller i stället för att skriva allt för hand.'
        },
        points: {
            en: [
                'Built a complete model transformation pipeline that runs in Docker',
                'Designed domain models in EMF and UML profiles in Papyrus',
                'Transformed models with QVTo and generated code with Acceleo'
            ],
            sv: [
                'Byggde en komplett kedja för modelltransformationer som körs i Docker',
                'Designade domänmodeller i EMF och UML-profiler i Papyrus',
                'Transformerade modeller med QVTo och genererade kod med Acceleo'
            ]
        },
        tags: ['EMF', 'QVTo', 'Acceleo', 'Papyrus', 'Docker'],
        exam: { en: 'Group architecture and reflection reports', sv: 'Gruppens arkitektur- och reflektionsrapporter' }
    },
    '4DV701': {
        code: '4DV701 · 5 HP (A1N)',
        title: {
            en: 'Formal Methods',
            sv: 'Formella metoder'
        },
        summary: {
            en: 'Proving mathematically that a program does what it should.',
            sv: 'Att matematiskt bevisa att ett program gör det det ska.'
        },
        points: {
            en: [
                'Proved recursive algorithms correct in Dafny with Hoare logic',
                'Modelled concurrent, timed systems in UPPAAL',
                'Checked their behaviour with temporal logic'
            ],
            sv: [
                'Bevisade rekursiva algoritmer i Dafny med Hoare-logik',
                'Modellerade samtidiga, tidsstyrda system i UPPAAL',
                'Verifierade deras beteende med temporallogik'
            ]
        },
        tags: ['Dafny', 'UPPAAL', 'Hoare', 'LTL/CTL'],
        exam: { en: 'Practical labs and a theoretical home exam', sv: 'Laborationer och teoretisk hemtentamen' }
    },
    '4DV504': {
        code: '4DV504 · 5 HP (A1N)',
        title: {
            en: 'Selected Topics in Computer Science',
            sv: 'Valda ämnen inom datavetenskap'
        },
        summary: {
            en: 'A research seminar on where software engineering is heading.',
            sv: 'Ett forskningsseminarium om vart mjukvaruutvecklingen är på väg.'
        },
        points: {
            en: [
                'Studied self-adaptive systems, feedback loops and runtime verification',
                'Covered human-computer interaction',
                'Wrote a popular science post and presented the research on video'
            ],
            sv: [
                'Studerade självadaptiva system, återkopplingsloopar och verifiering under körning',
                'Behandlade människa-datorinteraktion',
                'Skrev en populärvetenskaplig artikel och presenterade forskningen på video'
            ]
        },
        tags: ['HCI', 'Self-adaptive'],
        exam: { en: 'Double-blind peer review and video defence', sv: 'Anonym peer review och videopresentation' }
    },
    '4DV660': {
        code: '4DV660 · 5 HP (A1N)',
        title: {
            en: 'Machine Learning',
            sv: 'Maskininlärning'
        },
        summary: {
            en: 'The core methods of machine learning, from data to evaluation.',
            sv: 'Grunderna i maskininlärning, från data till utvärdering.'
        },
        points: {
            en: [
                'Built 7 complete pipelines in Python',
                'Used regression, logistic classification, decision trees, random forests, SVM, K-Means and PCA',
                'Compared models through bias-variance trade-offs and F-statistics'
            ],
            sv: [
                'Byggde sju kompletta pipelines i Python',
                'Använde regression, logistisk klassificering, beslutsträd, random forest, SVM, K-Means och PCA',
                'Jämförde modeller utifrån bias–varians och F-statistik'
            ]
        },
        tags: ['Scikit-Learn', 'NumPy', 'Pandas', 'Jupyter'],
        exam: { en: 'Seven programming assignments', sv: 'Sju programmeringsuppgifter' }
    },
    '4DV657': {
        code: '4DV657 · 5 HP (A1N)',
        title: {
            en: 'Parallel Computing',
            sv: 'Parallella beräkningar'
        },
        summary: {
            en: 'Making programs fast by running work in parallel on CPUs and GPUs.',
            sv: 'Att göra program snabba genom att köra arbete parallellt på CPU och GPU.'
        },
        points: {
            en: [
                'Optimised parallel sorting and Pearson correlation in C++ with OpenMP',
                'Wrote CUDA reduction kernels and ran them on the university GPU cluster',
                'Covered C++11 threads, MPI, cache coherence and memory limits'
            ],
            sv: [
                'Optimerade parallell sortering och Pearson-korrelation i C++ med OpenMP',
                'Skrev CUDA-kernels för reduktioner och körde dem på universitetets GPU-kluster',
                'Behandlade C++11-trådar, MPI, cachekoherens och minnesbegränsningar'
            ]
        },
        tags: ['C++11', 'OpenMP', 'MPI', 'CUDA'],
        exam: { en: 'Live oral defence of the code', sv: 'Muntligt kodförsvar' }
    },
    '4DV652': {
        code: '4DV652 · 10 HP (A1N)',
        title: {
            en: 'Project in Data Intensive Systems',
            sv: 'Projekt i dataintensiva system'
        },
        summary: {
            en: 'A team project: a machine learning system from raw data to deployment.',
            sv: 'Ett teamprojekt: ett ML-system från rådata till driftsättning.'
        },
        points: {
            en: [
                'Cleaned and explored large datasets',
                'Trained and scaled machine learning pipelines',
                'Deployed distributed services that serve the data'
            ],
            sv: [
                'Tvättade och utforskade stora datamängder',
                'Tränade och skalade ML-pipelines',
                'Driftsatte distribuerade tjänster som levererar datan'
            ]
        },
        tags: ['Feature engineering', 'Distributed systems'],
        exam: { en: '18 agile milestones delivered', sv: '18 agila milstolpar levererade' }
    },
    '4DV661': {
        code: '4DV661 · 5 HP (A1N)',
        title: {
            en: 'Deep Machine Learning',
            sv: 'Djup maskininlärning'
        },
        summary: { en: 'Designing and training neural networks.', sv: 'Att designa och träna neurala nätverk.' },
        points: {
            en: [
                'Built image classifiers with convolutional networks',
                'Trained RNNs and LSTMs on time series',
                'Tuned with Adam, RMSProp, dropout and batch normalisation, and studied reinforcement learning'
            ],
            sv: [
                'Byggde bildklassificerare med konvolutionella nätverk',
                'Tränade RNN och LSTM på tidsserier',
                'Optimerade med Adam, RMSProp, dropout och batch-normalisering, samt studerade förstärkningsinlärning'
            ]
        },
        tags: ['TensorFlow', 'Keras', 'CNN', 'LSTM'],
        exam: { en: 'Programming assignments', sv: 'Programmeringsuppgifter' }
    },
    '2DV614': {
        code: '2DV614 · 5 HP (G2F)',
        title: {
            en: 'Lean Startup',
            sv: 'Lean Startup'
        },
        summary: {
            en: 'Testing a business idea on real users before building too much.',
            sv: 'Att testa en affärsidé på riktiga användare innan man bygger för mycket.'
        },
        points: {
            en: [
                'Mapped assumptions with Lean Canvas and design thinking',
                'Interviewed users and built a minimum viable product',
                'Iterated with build, measure, learn'
            ],
            sv: [
                'Kartlade antaganden med Lean Canvas och design thinking',
                'Intervjuade användare och byggde en MVP',
                'Itererade enligt bygg, mät, lär'
            ]
        },
        tags: ['Lean Canvas', 'MVP', 'Design thinking'],
        exam: { en: 'Pitches in seminar rounds', sv: 'Pitchar i seminarier' }
    },
    '4DV805': {
        code: '4DV805 · 5 HP (A1N)',
        title: {
            en: 'Information Visualization',
            sv: 'Informationsvisualisering'
        },
        summary: {
            en: 'Turning complex data into charts people understand.',
            sv: 'Att göra komplex data till diagram som går att förstå.'
        },
        points: {
            en: [
                'Built a dashboard analysing traffic accidents in Barcelona 2017',
                'Added filtering, zooming and multidimensional views such as parallel coordinates',
                'Applied perception and cognitive design theory'
            ],
            sv: [
                'Byggde en dashboard som analyserar trafikolyckor i Barcelona 2017',
                'La till filtrering, zoom och flerdimensionella vyer som parallella koordinater',
                'Tillämpade perceptionsteori och kognitiv design'
            ]
        },
        tags: ['Python', 'Plotly Dash', 'Pandas'],
        exam: { en: 'Individual oral theory exam', sv: 'Individuell muntlig tentamen' }
    },
    '4DV510': {
        code: '4DV510 · 5 HP (A1F)',
        title: {
            en: 'Data Mining',
            sv: 'Data Mining'
        },
        summary: {
            en: 'Finding patterns in data by writing the algorithms myself.',
            sv: 'Att hitta mönster i data genom att skriva algoritmerna själv.'
        },
        points: {
            en: [
                'Built a modular data mining framework in Python',
                'Implemented K-Means, DBSCAN, Sammon mapping, Fast Newman and LOF',
                'Covered graph modularity and document retrieval'
            ],
            sv: [
                'Byggde ett modulärt ramverk för data mining i Python',
                'Implementerade K-Means, DBSCAN, Sammon Mapping, Fast Newman och LOF',
                'Behandlade grafmodularitet och dokumentsökning'
            ]
        },
        tags: ['Python', 'Clustering', 'Anomaly detection'],
        exam: { en: 'Oral defence', sv: 'Muntlig tentamen' }
    },
    '4DV807': {
        code: '4DV807 · 10 HP (A1F)',
        title: {
            en: 'Project in Visualization and Data Analysis',
            sv: 'Projekt i visualisering och dataanalys'
        },
        summary: {
            en: 'A full visual analytics application on large datasets.',
            sv: 'En komplett applikation för visuell analys av stora datamängder.'
        },
        points: {
            en: [
                'Connected statistics and machine learning to an interactive web dashboard',
                'Worked with VAST Challenge data and packaged the app in Docker',
                'Ran a quantitative user study'
            ],
            sv: [
                'Kopplade statistik och maskininlärning till en interaktiv webbdashboard',
                'Arbetade med data från VAST Challenge och paketerade appen i Docker',
                'Genomförde en kvantitativ användarstudie'
            ]
        },
        tags: ['Visual analytics', 'Docker', 'Usability'],
        exam: { en: 'Individual technical interview', sv: 'Individuell teknisk intervju' }
    },
    '4DV806': {
        code: '4DV806 · 5 HP (A1F)',
        title: {
            en: 'Advanced Information Visualization and Applications',
            sv: 'Avancerad informationsvisualisering och tillämpningar'
        },
        summary: {
            en: 'Visualising hierarchies, high-dimensional data, time and text.',
            sv: 'Att visualisera hierarkier, högdimensionell data, tid och text.'
        },
        points: {
            en: [
                'Built 3 interactive applications combining clustering and projections',
                'Used t-SNE and UMAP to show high-dimensional data',
                'Designed tree layouts and views for time series and text'
            ],
            sv: [
                'Byggde tre interaktiva applikationer med klustring och projektioner',
                'Använde t-SNE och UMAP för att visa högdimensionell data',
                'Designade trädlayouter samt vyer för tidsserier och text'
            ]
        },
        tags: ['t-SNE', 'UMAP', 'Tree layouts'],
        exam: { en: 'Oral theory exam', sv: 'Muntlig tentamen' }
    },
    '4DV502': {
        code: '4DV502 · 5 HP (A1N)',
        title: {
            en: 'Scientific Methods in Computer Science',
            sv: 'Vetenskapliga metoder inom datavetenskap'
        },
        summary: { en: 'How to do research properly.', sv: 'Hur man forskar på riktigt.' },
        points: {
            en: [
                'Wrote and defended the research proposal for my thesis',
                'Was the official opponent on another thesis plan',
                'Covered literature reviews, experiment design and research ethics'
            ],
            sv: [
                'Skrev och försvarade forskningsplanen för examensarbetet',
                'Var opponent på en annan forskningsplan',
                'Behandlade litteraturöversikter, experimentdesign och forskningsetik'
            ]
        },
        tags: ['SLR', 'Experiment design', 'Ethics'],
        exam: { en: 'Peer-reviewed proposal and opposition', sv: 'Granskad forskningsplan och opposition' }
    },
    '5DV50E': {
        code: '5DV50E · 30 HP (A2E)',
        title: {
            en: "Master's Thesis in Computer Science",
            sv: 'Examensarbete på masternivå i datavetenskap'
        },
        summary: {
            en: 'Which trajectories are worth augmenting to train better models?',
            sv: 'Vilka trajektorier är värda att augmentera för att träna bättre modeller?'
        },
        points: {
            en: [
                'Compared 5 strategies for selecting trajectories',
                'Automated hyperparameter tuning with Optuna',
                'Analysed the results with UMAP',
                'Used 200GB+ of data: Foxes, Starkey, AIS and Car'
            ],
            sv: [
                'Jämförde fem strategier för att välja trajektorier',
                'Automatiserade hyperparameteroptimeringen med Optuna',
                'Analyserade resultaten med UMAP',
                'Använde över 200 GB data: Foxes, Starkey, AIS och Car'
            ]
        },
        tags: ['Python', 'Optuna', 'UMAP'],
        exam: { en: '39-page thesis, defence and opposition', sv: '39-sidig rapport, försvar och opposition' },
        links: [
            { label: 'DiVA Portal ↗', url: 'https://www.diva-portal.org/smash/record.jsf?pid=diva2%3A2057524' },
            { label: 'arXiv ↗', url: 'https://arxiv.org/abs/2606.10938' }
        ]
    },
    '1MA441': {
        code: '1MA441 · 7.5 HP (G1N)',
        title: {
            en: 'Basic Mathematics for Computer Scientists',
            sv: 'Grundläggande matematik för datavetare'
        },
        summary: { en: 'The mathematics everything else builds on.', sv: 'Matematiken som allt annat bygger på.' },
        points: {
            en: [
                'Logic, sets, functions and inequalities',
                'Exponentials, logarithms, complex numbers and sequences',
                'Number theory, combinatorics, linear equations and matrices'
            ],
            sv: [
                'Logik, mängder, funktioner och olikheter',
                'Exponentialfunktioner, logaritmer, komplexa tal och talföljder',
                'Talteori, kombinatorik, linjära ekvationssystem och matriser'
            ]
        },
        tags: ['Logic', 'Matrices', 'Combinatorics'],
        exam: { en: 'Written take-home exam and oral exam', sv: 'Skriftlig hemtentamen och muntlig examination' }
    },
    '1DV501': {
        code: '1DV501 · 7.5 HP (G1N)',
        title: {
            en: 'Introduction to Programming',
            sv: 'Introduktion till programmering'
        },
        summary: { en: 'My first programming course, in Python.', sv: 'Min första programmeringskurs, i Python.' },
        points: {
            en: [
                'Built a word frequency analyser for 100,000 sentences',
                'Wrote my own hash set (with rehashing) and binary search tree',
                'Learned loops, functions, recursion, files and data structures'
            ],
            sv: [
                'Byggde en textanalysator för ordfrekvens över 100 000 meningar',
                'Skrev egna hash-sets (med rehashing) och binära sökträd',
                'Lärde mig loopar, funktioner, rekursion, filer och datastrukturer'
            ]
        },
        tags: ['Python', 'Data structures', 'Recursion'],
        exam: { en: 'Timed practical programming exam', sv: 'Tidsbegränsat praktiskt programmeringsprov' }
    },
    '1DV700': {
        code: '1DV700 · 7.5 HP (G1F)',
        title: {
            en: 'Computer Security',
            sv: 'Datorsäkerhet'
        },
        summary: {
            en: 'The basics of keeping computers and information safe.',
            sv: 'Grunderna i att skydda datorer och information.'
        },
        points: {
            en: [
                'Wrote encryption scripts in Python',
                'Designed a company security policy based on ISO/IEC 27002',
                'Studied cryptography, buffer overflows, operating system security and risk'
            ],
            sv: [
                'Skrev krypteringsskript i Python',
                'Tog fram en säkerhetspolicy för företag enligt ISO/IEC 27002',
                'Studerade kryptografi, buffertspill, operativsystemsskydd och risk'
            ]
        },
        tags: ['Python', 'ISO 27002', 'Risk analysis'],
        exam: { en: 'Timed written exam with risk calculations', sv: 'Salstentamen med riskkalkyler' }
    },
    '1DV510': {
        code: '1DV510 · 7.5 HP (G1F)',
        title: {
            en: 'Technical Information and Communication',
            sv: 'Teknisk information och kommunikation'
        },
        summary: {
            en: 'Writing and presenting technical work clearly.',
            sv: 'Att skriva och presentera tekniskt arbete tydligt.'
        },
        points: {
            en: [
                'Wrote a full technical report in LaTeX',
                'Searched research databases and referenced in IEEE style',
                'Opposed another report and defended mine'
            ],
            sv: [
                'Skrev en komplett teknisk rapport i LaTeX',
                'Sökte i forskningsdatabaser och refererade enligt IEEE',
                'Opponerade på en annan rapport och försvarade min'
            ]
        },
        tags: ['LaTeX', 'IEEE', 'Presentation'],
        exam: { en: 'Oral seminar', sv: 'Muntligt seminarium' }
    },
    '1DV503': {
        code: '1DV503 · 7.5 HP (G1F)',
        title: {
            en: 'Database Technology',
            sv: 'Databasteknik'
        },
        summary: {
            en: 'Designing relational databases and querying them.',
            sv: 'Att designa relationsdatabaser och ställa frågor mot dem.'
        },
        points: {
            en: [
                'Built a MySQL database and a Python application on top of it',
                'Modelled data with E/R diagrams and relational algebra',
                'Covered SQL, transactions (ACID) and B-tree indexes'
            ],
            sv: [
                'Byggde en MySQL-databas och en Python-applikation ovanpå',
                'Modellerade data med E/R-diagram och relationsalgebra',
                'Behandlade SQL, transaktioner (ACID) och B-trädsindex'
            ]
        },
        tags: ['MySQL', 'SQL', 'Python', 'E/R'],
        exam: { en: 'Oral exam', sv: 'Muntlig tentamen' }
    },
    '1DV502': {
        code: '1DV502 · 7.5 HP (G1F)',
        title: {
            en: 'Object-Oriented Programming',
            sv: 'Objektorienterad programmering'
        },
        summary: { en: 'Object-oriented programming in Java.', sv: 'Objektorienterad programmering i Java.' },
        points: {
            en: [
                'Built a full Monopoly game engine following Google’s Java style',
                'Built a recipe inventory manager',
                'Used design patterns, UML, unit tests and CI/CD'
            ],
            sv: [
                'Byggde en komplett Monopol-spelmotor enligt Googles Java-standard',
                'Byggde ett system för receptlager',
                'Använde designmönster, UML, enhetstester och CI/CD'
            ]
        },
        tags: ['Java', 'JUnit', 'Gradle', 'GitLab CI'],
        exam: { en: 'Written exam', sv: 'Skriftlig salstentamen' }
    },
    '1MA462': {
        code: '1MA462 · 7.5 HP (G1F)',
        title: {
            en: 'Discrete Mathematics',
            sv: 'Diskret matematik'
        },
        summary: {
            en: 'The maths of counting, structures and graphs.',
            sv: 'Matematiken för att räkna, strukturera och arbeta med grafer.'
        },
        points: {
            en: [
                'Wrote a report on recurrence relations and cellular automata',
                'Worked with combinatorics and generating functions',
                'Studied relations, partial orders, graph theory and Conway’s Game of Life'
            ],
            sv: [
                'Skrev en rapport om differensekvationer och cellulära automater',
                'Arbetade med kombinatorik och genererande funktioner',
                'Studerade relationer, partialordningar, grafteori och Conway’s Game of Life'
            ]
        },
        tags: ['Graph theory', 'Combinatorics'],
        exam: { en: 'Project report and campus exam', sv: 'Projektrapport och salstentamen' }
    },
    '1DV508': {
        code: '1DV508 · 7.5 HP (G1F)',
        title: {
            en: 'Project Course in Computer Science',
            sv: 'Projektkurs i datavetenskap'
        },
        summary: {
            en: 'Building a real application in a team of 10 with Scrum.',
            sv: 'Att bygga en riktig applikation i ett team på tio med Scrum.'
        },
        points: {
            en: [
                'Built “Team Carbon”, a hotel booking desktop app',
                'Used JavaFX for the interface and MySQL for the data',
                'Planned sprints, held reviews and recorded a video demo'
            ],
            sv: [
                'Byggde “Team Carbon”, ett skrivbordsprogram för hotellbokning',
                'Använde JavaFX för gränssnittet och MySQL för datan',
                'Planerade sprintar, höll sprintdemos och spelade in en videodemo'
            ]
        },
        tags: ['Java', 'JavaFX', 'MySQL', 'Scrum', 'Git'],
        exam: { en: 'Sprint reviews and video demo', sv: 'Sprintdemos och videopresentation' }
    },
    '1DT301': {
        code: '1DT301 · 7.5 HP (G1F)',
        title: {
            en: 'Computer Technology I',
            sv: 'Datorteknik I'
        },
        summary: {
            en: 'Programming microcontrollers close to the hardware.',
            sv: 'Att programmera mikrokontrollers nära hårdvaran.'
        },
        points: {
            en: [
                'Completed 6 hardware labs on AVR chips (ATmega2560/16)',
                'Wrote C drivers for an LCD display (JHD202C)',
                'Used assembly, registers, timers, interrupts and digital I/O'
            ],
            sv: [
                'Genomförde sex hårdvarulabbar på AVR-kretsar (ATmega2560/16)',
                'Skrev C-drivrutiner för en LCD-skärm (JHD202C)',
                'Använde assembler, register, timers, avbrott och digital I/O'
            ]
        },
        tags: ['C', 'Assembly', 'AVR', 'PICSimLab', 'Atmel Studio'],
        exam: { en: 'Written exam', sv: 'Salstentamen' }
    },
    '1DV607': {
        code: '1DV607 · 7.5 HP (G1F)',
        title: {
            en: 'Object Oriented Analysis and Design using UML',
            sv: 'Objektorienterad analys och design med UML'
        },
        summary: {
            en: 'Designing software before and while coding it.',
            sv: 'Att designa mjukvara före och under kodningen.'
        },
        points: {
            en: [
                'Designed and built 3 Java applications with UML models',
                'Applied MVC, GoF design patterns and responsibility-driven design',
                'Reverse engineered code and set up GitLab CI/CD'
            ],
            sv: [
                'Designade och byggde tre Java-applikationer med UML-modeller',
                'Tillämpade MVC, GoF-designmönster och ansvarsdriven design',
                'Gjorde reverse engineering av kod och satte upp GitLab CI/CD'
            ]
        },
        tags: ['Java', 'UML', 'MVC', 'GitLab CI'],
        exam: { en: 'Design defended in code reviews', sv: 'Designen försvarades i kodgranskningar' }
    },
    '1DV512': {
        code: '1DV512 · 7.5 HP (G1F)',
        title: {
            en: 'Operating Systems',
            sv: 'Operativsystem'
        },
        summary: {
            en: 'How an operating system shares the processor and memory.',
            sv: 'Hur ett operativsystem delar på processor och minne.'
        },
        points: {
            en: [
                'Simulated CPU scheduling and synchronisation in Java, in 2 group projects',
                'Studied threads, locks and deadlocks',
                'Covered paging, virtual memory and file systems'
            ],
            sv: [
                'Simulerade processorschemaläggning och synkronisering i Java i två grupparbeten',
                'Studerade trådar, lås och dödlägen',
                'Behandlade sidindelning, virtuellt minne och filsystem'
            ]
        },
        tags: ['Java', 'Threads', 'Memory'],
        exam: { en: '3 individual theory assignments', sv: 'Tre individuella teoretiska inlämningar' }
    },
    '1ME321': {
        code: '1ME321 · 7.5 HP (G1F) · Elective',
        title: {
            en: 'Web Technology 1 (Elective Course)',
            sv: 'Webbteknik 1 (Valbar kurs)'
        },
        summary: {
            en: 'How the web works, and how to make a good website.',
            sv: 'Hur webben fungerar och hur man gör en bra webbplats.'
        },
        points: {
            en: [
                'Published a responsive website that follows the standards',
                'Wrote a usability evaluation of a website',
                'Covered HTTP, semantic HTML5, CSS layout, media and accessibility'
            ],
            sv: [
                'Publicerade en responsiv webbplats enligt standarderna',
                'Skrev en användbarhetsutvärdering av en webbplats',
                'Behandlade HTTP, semantisk HTML5, CSS-layout, media och tillgänglighet'
            ]
        },
        tags: ['HTML5', 'CSS', 'Accessibility'],
        exam: { en: 'Written exam', sv: 'Salstentamen' }
    },
    '1DV701': {
        code: '1DV701 · 7.5 HP (G1F)',
        title: {
            en: 'Computer Networks - An Introduction',
            sv: 'Datornät - en introduktion'
        },
        summary: { en: 'How data travels across the internet.', sv: 'Hur data tar sig fram över internet.' },
        points: {
            en: [
                'Wrote a multi-threaded HTTP web server in C',
                'Wrote a TFTP server over UDP that follows the RFC',
                'Analysed traffic in Wireshark and set up routing in GNS3'
            ],
            sv: [
                'Skrev en flertrådad HTTP-webbserver i C',
                'Skrev en RFC-kompatibel TFTP-server över UDP',
                'Analyserade trafik i Wireshark och satte upp routing i GNS3'
            ]
        },
        tags: ['C', 'Wireshark', 'TCP/UDP', 'GNS3'],
        exam: { en: 'Labs and written exam', sv: 'Laborationer och salstentamen' }
    },
    '1MA464': {
        code: '1MA464 · 7.5 HP (G1F)',
        title: {
            en: 'Cryptography and Coding Theory',
            sv: 'Kryptografi och kodningsteori'
        },
        summary: {
            en: 'The mathematics behind encryption and error correction.',
            sv: 'Matematiken bakom kryptering och felrättning.'
        },
        points: {
            en: [
                'Implemented and broke ciphers in Wolfram Mathematica',
                'Studied AES, DES, RSA, ElGamal, Diffie-Hellman and digital signatures',
                'Covered Hamming codes, syndrome decoding and CRC'
            ],
            sv: [
                'Implementerade och knäckte chiffer i Wolfram Mathematica',
                'Studerade AES, DES, RSA, ElGamal, Diffie-Hellman och digitala signaturer',
                'Behandlade Hammingkoder, syndromavkodning och CRC'
            ]
        },
        tags: ['Mathematica', 'AES', 'RSA'],
        exam: { en: 'Campus exam with mathematical proofs', sv: 'Salstentamen med matematiska bevis' }
    },
    '2DV702': {
        code: '2DV702 · 7.5 HP (G2F)',
        title: {
            en: 'Internet Security',
            sv: 'Internetsäkerhet'
        },
        summary: {
            en: 'Protecting networks, servers and messages from attacks.',
            sv: 'Att skydda nätverk, servrar och meddelanden mot angrepp.'
        },
        points: {
            en: [
                'Configured TLS and certificates, and encrypted email with PGP',
                'Ran web penetration tests on the university’s practice shop',
                'Built Linux firewalls with iptables and nftables, and studied IPsec'
            ],
            sv: [
                'Konfigurerade TLS och certifikat samt krypterade e-post med PGP',
                'Penetrationstestade universitetets övningsbutik',
                'Byggde Linux-brandväggar med iptables och nftables samt studerade IPsec'
            ]
        },
        tags: ['PKI', 'TLS', 'PGP', 'iptables'],
        exam: { en: '4 lab reports and written exam', sv: 'Fyra labbrapporter och salstentamen' }
    },
    '1DV721': {
        code: '1DV721 · 7.5 HP (G1F)',
        title: {
            en: 'Systems Administration',
            sv: 'Systemadministration'
        },
        summary: { en: 'Running and securing Linux servers.', sv: 'Att drifta och säkra Linux-servrar.' },
        points: {
            en: [
                'Hardened a live Linux server',
                'Automated tasks, backups and restores with Bash',
                'Analysed network flows, latency, jitter and service level agreements'
            ],
            sv: [
                'Härdade en Linux-server i drift',
                'Automatiserade rutiner, säkerhetskopiering och återställning med Bash',
                'Analyserade nätverksflöden, latens, jitter och servicenivåavtal'
            ]
        },
        tags: ['Linux', 'Bash', 'Wireshark', 'QoS'],
        exam: { en: 'Oral architecture exam', sv: 'Muntlig tentamen' }
    },
    '2DV505': {
        code: '2DV505 · 7.5 HP (G2F)',
        title: {
            en: 'Current Topics within Computer Science',
            sv: 'Aktuella ämnen inom datavetenskap'
        },
        summary: {
            en: 'Self-study of current research in human-computer interaction.',
            sv: 'Självstudier av aktuell forskning inom människa-datorinteraktion.'
        },
        points: {
            en: [
                'Wrote an accessible blog post explaining a research paper',
                'Recorded a video presentation on the state of the art',
                'Looked into VR/AR and robotics, and reviewed peers'
            ],
            sv: [
                'Skrev en lättillgänglig artikel om en forskningsrapport',
                'Spelade in en videopresentation av forskningsläget',
                'Fördjupade mig i VR/AR och robotik samt granskade andras arbeten'
            ]
        },
        tags: ['HCI', 'VR/AR', 'Robotics'],
        exam: { en: 'Blog post, video and peer review', sv: 'Artikel, video och opposition' }
    },
    '2DV703': {
        code: '2DV703 · 7.5 HP (G2F)',
        title: {
            en: 'Mobile and Wireless Data Security',
            sv: 'Mobil och trådlös datasäkerhet'
        },
        summary: { en: 'Securing Wi-Fi and mobile devices.', sv: 'Att säkra trådlösa nätverk och mobila enheter.' },
        points: {
            en: [
                'Completed 6 practical labs with technical reports',
                'Audited WEP, WPA2 and WPA3 networks',
                'Set up 802.1X/RADIUS, VPN and MFA, and tested encrypted USB drives'
            ],
            sv: [
                'Genomförde sex praktiska labbar med tekniska rapporter',
                'Granskade WEP-, WPA2- och WPA3-nätverk',
                'Satte upp 802.1X/RADIUS, VPN och MFA samt testade krypterade USB-minnen'
            ]
        },
        tags: ['WPA3', 'RADIUS', 'VPN', 'MFA'],
        exam: { en: 'Seminars and written exam report', sv: 'Seminarier och skriftlig tentamensrapport' }
    },
    '2DV704': {
        code: '2DV704 · 7.5 HP (G2F)',
        title: {
            en: 'Digital Forensics',
            sv: 'Digital forensik'
        },
        summary: {
            en: 'Finding and preserving digital evidence after an incident.',
            sv: 'Att hitta och säkra digitala bevis efter en incident.'
        },
        points: {
            en: [
                'Solved 3 investigation cases in DeterLab',
                'Read the Windows registry, Prefetch files, browser history, memory and network traces',
                'Built timelines and kept the chain of custody, under cybercrime law (Budapest Convention, ACPO)'
            ],
            sv: [
                'Löste tre utredningsfall i DeterLab',
                'Analyserade Windows-registret, Prefetch-filer, webbhistorik, minne och nätverksspår',
                'Byggde tidslinjer och bevarade beviskedjan enligt IT-brottslagstiftningen (Budapestkonventionen, ACPO)'
            ]
        },
        tags: ['Forensics', 'Windows Registry', 'DeterLab'],
        exam: { en: '3 practical investigations', sv: 'Tre praktiska utredningar' }
    },
    '1DV528': {
        code: '1DV528 · 15 HP (G1F/G2F)',
        title: {
            en: 'Web Programming',
            sv: 'Webbprogrammering'
        },
        summary: {
            en: 'Building full web applications, front and back.',
            sv: 'Att bygga hela webbapplikationer, både klient och server.'
        },
        points: {
            en: [
                'Built 6 applications, including a Windows 10-style desktop in the browser with live chat',
                'Built a web scraper, a snippet service and a GitLab webhook dashboard',
                'Used WebSockets, OAuth and MongoDB Atlas'
            ],
            sv: [
                'Byggde sex applikationer, bland annat ett Windows 10-liknande skrivbord i webbläsaren med realtidschatt',
                'Byggde en web scraper, en snippet-tjänst och en dashboard med GitLab-webhooks',
                'Använde WebSockets, OAuth och MongoDB Atlas'
            ]
        },
        tags: ['JavaScript', 'Node.js', 'Express', 'MongoDB', 'Cheerio'],
        exam: { en: 'Six graded projects', sv: 'Sex bedömda projekt' }
    },
    '1ME322': {
        code: '1ME322 · 7.5 HP (G2F)',
        title: {
            en: 'Web Technology 2',
            sv: 'Webbteknik 2'
        },
        summary: {
            en: 'Making web pages interactive with JavaScript.',
            sv: 'Att göra webbsidor interaktiva med JavaScript.'
        },
        points: {
            en: [
                'Built and published interactive web applications',
                'Changed the page through the DOM and handled events',
                'Saved state and debugged with the browser tools'
            ],
            sv: [
                'Byggde och publicerade interaktiva webbapplikationer',
                'Ändrade sidan via DOM och hanterade händelser',
                'Sparade tillstånd och felsökte i webbläsarens verktyg'
            ]
        },
        tags: ['JavaScript', 'DOM'],
        exam: { en: 'Written exam', sv: 'Salstentamen' }
    },
    '2DV50E': {
        code: '2DV50E · 15 HP (G2E)',
        title: {
            en: 'Degree Project at Bachelor Level',
            sv: 'Självständigt arbete på kandidatexamen'
        },
        summary: {
            en: 'What threatens the security of edge computing for IoT?',
            sv: 'Vad hotar säkerheten i edge computing för IoT?'
        },
        points: {
            en: [
                'Reviewed 1,667 papers and analysed 82 primary studies',
                'Classified threats to sensors, gateways and edge cloud nodes',
                'Examined firewalls, intrusion detection, cryptography, blockchain and 5G'
            ],
            sv: [
                'Granskade 1 667 artiklar och analyserade 82 primärstudier',
                'Klassificerade hot mot sensorer, gateways och edge-noder',
                'Undersökte brandväggar, IDS, kryptografi, blockkedjor och 5G'
            ]
        },
        tags: ['IoT', 'Edge', 'SLR'],
        exam: {
            en: 'IEEE-format thesis, presentation and opposition',
            sv: 'Uppsats i IEEE-format, försvar och opposition'
        },
        links: [{ label: 'DiVA Portal ↗', url: 'https://diva-portal.org/smash/record.jsf?pid=diva2%3A1764518' }]
    }
} satisfies Record<string, CourseData>;

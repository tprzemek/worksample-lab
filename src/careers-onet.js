// Worksample Lab — O*NET®-aligned Multi-Aptitude Career Catalog (48 roles)
// Uses O*NET-SOC taxonomy & BLS OEWS approximate U.S. median salary ranges for career exploration.
// O*NET® is a trademark of USDOL/ETA. Used for personal career discovery only.

export const CAREERS_CATALOG = [
  {
    soc: '15-1252',
    title: 'Software & Systems Architect',
    domain: 'Technology & Engineering',
    salary: '$132K–$195K',
    outlook: 'Much faster than avg',
    profile: { sv: 0.9, ar: 1.0, ir: 0.8, ns: 0.7, wa: -0.6, md: 0.4 },
    summary: 'Designs structural blueprints for complex software platforms, decomposing messy constraints into clean logical architectures.',
    onet: 'Software Developers, Computer Systems Analysts, Solutions Architects'
  },
  {
    soc: '15-2051',
    title: 'Data Scientist / ML Researcher',
    domain: 'Analytics & AI',
    salary: '$112K–$178K',
    outlook: 'Much faster than avg',
    profile: { ns: 1.0, ar: 0.9, ir: 0.85, gr: 0.45, wa: -0.7 },
    summary: 'Uncovers mathematical structure inside noisy datasets through statistical modeling and deep independent inquiry.',
    onet: 'Data Scientists, Operations Research Analysts, Statisticians'
  },
  {
    soc: '15-1212',
    title: 'Cybersecurity & Incident Diagnostician',
    domain: 'Technology & Security',
    salary: '$120K–$175K',
    outlook: 'Much faster than avg',
    profile: { ir: 1.0, ar: 0.9, gr: 0.7, md: 0.6, id: -0.4, wa: -0.5 },
    summary: 'Spots anomalous attack chains rapidly under pressure and enforces disciplined, structured security architectures.',
    onet: 'Information Security Analysts, Penetration Testers, Security Engineers'
  },
  {
    soc: '15-1255',
    title: 'Product Designer / UX Architect',
    domain: 'Design & Technology',
    salary: '$105K–$165K',
    outlook: 'Faster than avg',
    profile: { sv: 0.75, id: 0.9, md: 0.95, ir: 0.7, fo: 0.65 },
    summary: 'Translates human behavior and spatial layout intuition into clear, intuitive digital products and flows.',
    onet: 'Web and Digital Interface Designers, UX Designers, Product Designers'
  },
  {
    soc: '27-1021',
    title: 'Industrial / Hardware Product Designer',
    domain: 'Design & Innovation',
    salary: '$82K–$138K',
    outlook: 'Average',
    profile: { sv: 1.0, id: 0.9, md: 0.95, fo: 0.7, ir: 0.5 },
    summary: 'Bridges 3D form, tactile ergonomics, visual memory, and rapid ideation to create physical products.',
    onet: 'Commercial and Industrial Designers, Consumer Product Designers'
  },
  {
    soc: '17-1011',
    title: 'Architect / Urban Designer',
    domain: 'Spatial & Built Environment',
    salary: '$93K–$150K',
    outlook: 'Faster than avg',
    profile: { sv: 1.0, md: 0.9, fo: 0.85, ar: 0.7, id: 0.65 },
    summary: 'Combines 3D spatial thinking, long-range vision, aesthetic proportion memory, and structural logic.',
    onet: 'Architects, Landscape Architects, Urban and Regional Planners'
  },
  {
    soc: '17-2141',
    title: 'Mechanical / Robotics Engineer',
    domain: 'Engineering & Physical Sciences',
    salary: '$100K–$155K',
    outlook: 'Faster than avg',
    profile: { sv: 1.0, ar: 0.9, ns: 0.85, id: -0.5, wa: -0.65, gr: 0.4 },
    summary: 'Thrives on physical-mechanical visualization, rigorous deduction, and disciplined convergent execution.',
    onet: 'Mechanical Engineers, Robotics Engineers, Mechatronics Engineers'
  },
  {
    soc: '17-2011',
    title: 'Aerospace / Structural Engineer',
    domain: 'Engineering & Physical Sciences',
    salary: '$130K–$185K',
    outlook: 'Faster than avg',
    profile: { sv: 1.0, ns: 0.9, ar: 0.95, md: 0.6, id: -0.6, wa: -0.7 },
    summary: 'Applies 3D spatial mastery and quantitative precision to high-reliability physical structures and vehicles.',
    onet: 'Aerospace Engineers, Civil & Structural Engineers'
  },
  {
    soc: '17-2071',
    title: 'Electrical / Semiconductor Engineer',
    domain: 'Engineering & Hardware',
    salary: '$112K–$172K',
    outlook: 'Faster than avg',
    profile: { sv: 0.85, ar: 1.0, ns: 0.9, md: 0.75, wa: -0.75 },
    summary: 'Maps intricate circuit topologies and physical signal systems with high analytical rigor.',
    onet: 'Electrical Engineers, Electronics Engineers, Hardware Architects'
  },
  {
    soc: '29-1249',
    title: 'Surgeon / Interventional Physician',
    domain: 'Medicine & Life Sciences',
    salary: '$250K–$450K+',
    outlook: 'Average',
    profile: { sv: 1.0, ir: 0.9, md: 0.8, sil: 0.8, fo: 0.75, id: -0.45 },
    summary: 'Integrates 3D anatomical visualization, fast pattern diagnosis, heavy terminology memory, and focused precision.',
    onet: 'Surgeons, Orthopedic Surgeons, Interventional Specialists'
  },
  {
    soc: '29-1216',
    title: 'Diagnostic Physician / Internist',
    domain: 'Medicine & Life Sciences',
    salary: '$225K–$320K',
    outlook: 'Average',
    profile: { ir: 1.0, sil: 0.9, ar: 0.8, md: 0.65, fo: 0.7, sv: 0.5 },
    summary: 'Synthesizes complex clinical clues and deep medical vocabulary into accurate diagnoses under uncertainty.',
    onet: 'General Internal Medicine Physicians, Diagnosticians, Pediatricians'
  },
  {
    soc: '29-1021',
    title: 'Dentist / Orthodontist',
    domain: 'Medicine & Clinical Craft',
    salary: '$170K–$260K',
    outlook: 'Average',
    profile: { sv: 0.95, md: 0.85, gr: 0.5, sil: 0.65, id: -0.5, wa: -0.5 },
    summary: 'Combines fine 3D spatial craftsmanship, visual symmetry recall, and methodical clinical routines.',
    onet: 'Dentists, Orthodontists, Prosthodontists'
  },
  {
    soc: '19-1042',
    title: 'Biomedical / Experimental Scientist',
    domain: 'Science & Discovery',
    salary: '$100K–$160K',
    outlook: 'Faster than avg',
    profile: { sv: 0.85, ir: 0.9, md: 0.8, fo: 0.85, sil: 0.7, wa: -0.8 },
    summary: 'Combines physical intuition, sharp experimental observation, and long-horizon hypothesis testing.',
    onet: 'Medical Scientists, Biochemists, Materials Scientists, Physicists'
  },
  {
    soc: '15-2011',
    title: 'Actuary / Quantitative Risk Analyst',
    domain: 'Finance & Quantitative Business',
    salary: '$120K–$195K',
    outlook: 'Much faster than avg',
    profile: { ns: 1.0, gr: 0.9, ar: 0.9, sv: -0.7, id: -0.6, wa: -0.6 },
    summary: 'Operates on abstract probabilistic structures with high perceptual accuracy and calm, methodical execution.',
    onet: 'Actuaries, Financial Risk Specialists, Quantitative Analysts'
  },
  {
    soc: '13-2051',
    title: 'Investment Analyst / Portfolio Strategist',
    domain: 'Finance & Markets',
    salary: '$105K–$210K',
    outlook: 'Faster than avg',
    profile: { ns: 0.95, ir: 0.85, fo: 0.85, ar: 0.8, sv: -0.65 },
    summary: 'Synthesizes macro signals, numerical models, and multi-year theses to allocate capital intelligently.',
    onet: 'Financial and Investment Analysts, Portfolio Managers'
  },
  {
    soc: '13-2011',
    title: 'Forensic Auditor / Financial Controller',
    domain: 'Operations & Assurance',
    salary: '$85K–$145K',
    outlook: 'Average',
    profile: { gr: 1.0, ar: 0.9, ns: 0.75, md: 0.65, id: -0.75, sv: -0.5 },
    summary: 'Maintains exceptional accuracy across dense ledgers, controls, and compliance systems without distraction.',
    onet: 'Accountants and Auditors, Financial Examiners, Compliance Managers'
  },
  {
    soc: '13-1111',
    title: 'Management / Strategy Consultant',
    domain: 'Strategy & Advisory',
    salary: '$105K–$195K',
    outlook: 'Faster than avg',
    profile: { ir: 1.0, ar: 0.85, id: 0.8, fo: 0.8, sv: -0.65, wa: 0.7 },
    summary: 'Rapidly diagnoses unfamiliar business puzzles, structures executive recommendations, and aligns stakeholders.',
    onet: 'Management Analysts, Corporate Strategy Consultants'
  },
  {
    soc: '11-1011',
    title: 'Entrepreneur / Venture Founder',
    domain: 'Leadership & Ventures',
    salary: 'Variable (Equity)',
    outlook: 'Self-directed',
    profile: { id: 1.0, fo: 1.0, ir: 0.85, wa: 0.55, gr: -0.4 },
    summary: 'Sustains long-range vision while generating continuous solutions and pivoting rapidly on emerging signals.',
    onet: 'Chief Executives, Startup Founders, General Managers'
  },
  {
    soc: '11-1021',
    title: 'Executive / General Manager',
    domain: 'Leadership & Operations',
    salary: '$130K–$240K+',
    outlook: 'Average',
    profile: { fo: 0.9, ir: 0.8, wa: 1.0, sv: -0.65, ar: 0.55 },
    summary: 'Leads cross-functional teams toward multi-year objectives using consensus intuition and rapid synthesis.',
    onet: 'General and Operations Managers, Chief Operating Officers'
  },
  {
    soc: '11-2021',
    title: 'Product Manager / Growth Lead',
    domain: 'Technology & Strategy',
    salary: '$125K–$200K',
    outlook: 'Faster than avg',
    profile: { ir: 0.9, ar: 0.8, id: 0.75, fo: 0.8, wa: 0.75, ns: 0.55 },
    summary: 'Connects customer pain points, structured prioritization, quantitative metrics, and engineering teams.',
    onet: 'Product Managers, Marketing Managers, Business Operations'
  },
  {
    soc: '23-1011',
    title: 'Trial Attorney / Legal Strategist',
    domain: 'Law & Advocacy',
    salary: '$145K–$250K+',
    outlook: 'Average',
    profile: { ir: 0.95, ar: 0.9, sv: -0.85, wa: 0.7, id: 0.6, sil: 0.65 },
    summary: 'Builds airtight arguments on abstract legal principles and thinks quickly on their feet in persuasive settings.',
    onet: 'Lawyers, Litigators, Arbitrators and Mediators'
  },
  {
    soc: '23-1023',
    title: 'Appellate Counsel / Legal Scholar',
    domain: 'Law & Research',
    salary: '$130K–$215K',
    outlook: 'Average',
    profile: { ar: 1.0, sil: 0.85, gr: 0.6, sv: -0.85, wa: -0.8 },
    summary: 'Excels in deep autonomous mastery of complex doctrine, exact terminology, and structured written analysis.',
    onet: 'Judicial Law Clerks, Appellate Attorneys, Policy Counsel'
  },
  {
    soc: '19-3011',
    title: 'Economist / Public Policy Analyst',
    domain: 'Economics & Policy',
    salary: '$115K–$175K',
    outlook: 'Faster than avg',
    profile: { ns: 0.9, ar: 0.9, fo: 0.85, sv: -0.8, wa: -0.5 },
    summary: 'Models abstract socio-economic systems over long horizons using quantitative and structural reasoning.',
    onet: 'Economists, Political Scientists, Public Policy Analysts'
  },
  {
    soc: '27-3043',
    title: 'Author / Investigative Journalist',
    domain: 'Media & Communication',
    salary: '$72K–$135K',
    outlook: 'Average',
    profile: { id: 1.0, ir: 0.85, sil: 0.75, sv: -0.85, fo: 0.55 },
    summary: 'Synthesizes scattered facts into compelling narratives fueled by high idea fluency and verbal agility.',
    onet: 'Writers and Authors, Investigative Reporters, News Analysts'
  },
  {
    soc: '27-1011',
    title: 'Brand Strategist / Creative Director',
    domain: 'Marketing & Creative',
    salary: '$110K–$185K',
    outlook: 'Average',
    profile: { id: 1.0, fo: 0.8, md: 0.85, sv: -0.45, wa: 0.75 },
    summary: 'Pairs relentless creative fluency with visual taste and an instinctive pulse on audience resonance.',
    onet: 'Art Directors, Advertising and Promotions Managers, Brand Strategists'
  },
  {
    soc: '27-2012',
    title: 'Filmmaker / Cinematographer / Visual Director',
    domain: 'Visual Storytelling',
    salary: '$85K–$165K',
    outlook: 'Faster than avg',
    profile: { sv: 0.85, id: 0.9, md: 1.0, fo: 0.8, aud: 0.55 },
    summary: 'Thinks in space, framing, pacing, and visual continuity while holding a complete creative vision over time.',
    onet: 'Producers and Directors, Film Editors, Cinematographers'
  },
  {
    soc: '19-3033',
    title: 'Clinical Psychologist / Executive Coach',
    domain: 'Counseling & Human Development',
    salary: '$95K–$160K',
    outlook: 'Faster than avg',
    profile: { ir: 0.85, sv: -0.9, wa: 0.55, id: 0.5, fo: 0.65 },
    summary: 'Reads subtle relational patterns and abstract emotional dynamics to guide long-term human growth.',
    onet: 'Clinical and Counseling Psychologists, Organizational Coaches'
  },
  {
    soc: '19-3032',
    title: 'UX Researcher / Behavioral Scientist',
    domain: 'Human Factors & Social Science',
    salary: '$105K–$165K',
    outlook: 'Faster than avg',
    profile: { ir: 0.95, md: 0.7, ar: 0.75, sv: -0.6, wa: 0.45 },
    summary: 'Notices subtle behavioral patterns and translates qualitative observations into structured product insight.',
    onet: 'Human Factors Specialists, Survey Researchers, Sociologists'
  },
  {
    soc: '27-3091',
    title: 'Linguist / Translator / Technical Editor',
    domain: 'Language & Knowledge',
    salary: '$68K–$118K',
    outlook: 'Average',
    profile: { sil: 1.0, gr: 0.8, ar: 0.8, sv: -0.8, wa: -0.7, aud: 0.45 },
    summary: 'Absorbs new languages and terminologies rapidly while refining text with structural and perceptual precision.',
    onet: 'Interpreters and Translators, Technical Writers, Senior Editors'
  },
  {
    soc: '11-2022',
    title: 'Enterprise Sales / Partnerships Director',
    domain: 'Growth & Relationships',
    salary: '$125K–$230K+',
    outlook: 'Average',
    profile: { id: 0.9, wa: 1.0, fo: 0.7, ir: 0.65, sv: -0.75 },
    summary: 'Energized by outward engagement, spontaneous framing of ideas, and persistent pursuit of commercial goals.',
    onet: 'Sales Managers, Business Development Directors, Account Executives'
  },
  {
    soc: '25-1000',
    title: 'Professor / Curriculum Architect / Educator',
    domain: 'Education & Research',
    salary: '$82K–$150K',
    outlook: 'Faster than avg',
    profile: { id: 0.85, ar: 0.8, sil: 0.7, fo: 0.7, sv: -0.5, wa: 0.4 },
    summary: 'Organizes complex bodies of knowledge clearly while generating fresh analogies to unlock student insight.',
    onet: 'Postsecondary Teachers, Instructional Coordinators, Curriculum Designers'
  },
  {
    soc: '27-2041',
    title: 'Audio Engineer / Composer / Sound Designer',
    domain: 'Music & Acoustics',
    salary: '$68K–$130K',
    outlook: 'Average',
    profile: { aud: 1.0, id: 0.8, md: 0.65, wa: -0.7, sv: 0.5 },
    summary: 'Translates acute pitch and tonal perception into expressive or technically exact sonic architecture.',
    onet: 'Sound Engineering Technicians, Music Directors and Composers'
  },
  {
    soc: '53-2021',
    title: 'Air Traffic Controller / Commercial Pilot',
    domain: 'Precision Operations',
    salary: '$135K–$220K',
    outlook: 'Average',
    profile: { sv: 0.95, gr: 0.85, md: 0.85, ir: 0.85, id: -0.75, fo: -0.4 },
    summary: 'Monitors spatial and symbolic telemetry in real time with crisp diagnostic reflexes and zero mental drift.',
    onet: 'Air Traffic Controllers, Airline and Commercial Pilots'
  },
  {
    soc: '11-9021',
    title: 'Construction / Real Estate Development Lead',
    domain: 'Built Environment & Business',
    salary: '$105K–$175K',
    outlook: 'Faster than avg',
    profile: { sv: 0.85, fo: 0.85, ar: 0.75, wa: 0.75, ns: 0.6 },
    summary: 'Coordinates physical blueprints, schedules, budgets, and diverse contractor teams from concept to completion.',
    onet: 'Construction Managers, Real Estate Development Directors'
  },
  {
    soc: '13-1081',
    title: 'Supply Chain & Operations Strategist',
    domain: 'Operations & Logistics',
    salary: '$88K–$145K',
    outlook: 'Much faster than avg',
    profile: { ar: 0.95, ns: 0.8, gr: 0.75, ir: 0.75, id: -0.5 },
    summary: 'Optimizes complex multi-step logistics networks, inventory flows, and bottleneck constraints systematically.',
    onet: 'Logisticians, Supply Chain Managers, Operations Analysts'
  },
  {
    soc: '29-1123',
    title: 'Physical Therapist / Biomechanics Specialist',
    domain: 'Health & Human Movement',
    salary: '$98K–$130K',
    outlook: 'Much faster than avg',
    profile: { sv: 0.85, ir: 0.8, md: 0.7, wa: 0.65, sil: 0.65 },
    summary: 'Visualizes 3D musculoskeletal mechanics while diagnosing movement dysfunction and coaching patients hands-on.',
    onet: 'Physical Therapists, Exercise Physiologists, Orthotists'
  },
  {
    soc: '15-1299',
    title: 'Game Designer / Interactive Systems Builder',
    domain: 'Interactive Media & Tech',
    salary: '$90K–$155K',
    outlook: 'Faster than avg',
    profile: { sv: 0.85, id: 0.95, ar: 0.85, ns: 0.65, md: 0.75, fo: 0.6 },
    summary: 'Combines spatial worldbuilding, inventive mechanics, balanced math loops, and logical rulesets.',
    onet: 'Video Game Designers, Interactive Media Developers'
  },
  {
    soc: '13-1071',
    title: 'People Operations / Talent & Org Advisor',
    domain: 'Human Resources & Leadership',
    salary: '$85K–$150K',
    outlook: 'Average',
    profile: { wa: 0.95, ir: 0.75, sv: -0.85, ar: 0.65, id: 0.55 },
    summary: 'Aligns organizational design, team dynamics, and talent development through abstract social intuition.',
    onet: 'Human Resources Managers, Organizational Development Specialists'
  },
  {
    soc: '19-2041',
    title: 'Environmental / Geospatial Scientist',
    domain: 'Earth & Environmental Science',
    salary: '$80K–$128K',
    outlook: 'Faster than avg',
    profile: { sv: 0.8, md: 0.85, ir: 0.8, ar: 0.75, fo: 0.75, wa: -0.55 },
    summary: 'Interprets spatial maps, field observations, and ecological systems across multi-decade horizons.',
    onet: 'Environmental Scientists, GIS Technologists, Geoscientists'
  },
  {
    soc: '27-1024',
    title: 'Visual / Brand Identity Designer',
    domain: 'Visual Arts & Communication',
    salary: '$65K–$115K',
    outlook: 'Average',
    profile: { md: 1.0, id: 0.85, sv: 0.6, fo: 0.55, wa: -0.45 },
    summary: 'Crafts memorable visual systems, typography, and layouts grounded in acute form memory and creative fluency.',
    onet: 'Graphic Designers, Visual Brand Designers, Motion Designers'
  },
  {
    soc: '33-3021',
    title: 'Detective / Fraud & Intelligence Investigator',
    domain: 'Investigation & Analysis',
    salary: '$90K–$140K',
    outlook: 'Average',
    profile: { ir: 1.0, md: 0.9, ar: 0.8, gr: 0.65, id: -0.45 },
    summary: 'Notices minute visual or documentary anomalies and connects scattered leads into coherent timelines.',
    onet: 'Detectives and Criminal Investigators, Intelligence Analysts, Fraud Investigators'
  },
  {
    soc: '29-1051',
    title: 'Pharmacist / Clinical Pharmacology Specialist',
    domain: 'Healthcare & Chemistry',
    salary: '$136K–$165K',
    outlook: 'Average',
    profile: { sil: 0.95, gr: 0.9, ar: 0.8, ns: 0.65, id: -0.7, wa: -0.4 },
    summary: 'Retains vast compound nomenclatures while verifying complex dosages and interactions with zero error.',
    onet: 'Pharmacists, Clinical Pharmacologists, Regulatory Affairs Specialists'
  }
];

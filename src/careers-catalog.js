// Worksample Lab — Original Whole-Spectrum Multi-Aptitude Career & Salary Catalog (68 roles)
// Approximate U.S. salary ranges based on public-domain U.S. Bureau of Labor Statistics (BLS) data.
// Entry paths: 'degree' (Degree / Licensed), 'portfolio' (Skill / Portfolio), 'hands-on' (Hands-On / Trade)

export const CAREERS_CATALOG = [
  // =========================================================================
  // TECHNOLOGY, AI & INTERACTIVE SYSTEMS
  // =========================================================================
  {
    title: 'Software & Systems Architect',
    domain: 'Technology & Engineering',
    salary: '$132K–$195K',
    outlook: 'Much faster than avg',
    path: 'portfolio',
    profile: { sv: 0.9, ar: 1.0, ir: 0.8, ns: 0.7, wa: -0.6, md: 0.4 },
    summary: 'Designs structural blueprints for complex software platforms, decomposing messy constraints into clean logical architectures.',
    relatedRoles: 'Software Developers, Computer Systems Analysts, Solutions Architects'
  },
  {
    title: 'Data Scientist / ML Researcher',
    domain: 'Analytics & AI',
    salary: '$112K–$178K',
    outlook: 'Much faster than avg',
    path: 'degree',
    profile: { ns: 1.0, ar: 0.9, ir: 0.85, gr: 0.45, wa: -0.7 },
    summary: 'Uncovers mathematical structure inside noisy datasets through statistical modeling and deep independent inquiry.',
    relatedRoles: 'Data Scientists, Operations Research Analysts, Statisticians'
  },
  {
    title: 'Cybersecurity & Incident Diagnostician',
    domain: 'Technology & Security',
    salary: '$120K–$175K',
    outlook: 'Much faster than avg',
    path: 'portfolio',
    profile: { ir: 1.0, ar: 0.9, gr: 0.7, md: 0.6, id: -0.4, wa: -0.5 },
    summary: 'Spots anomalous attack chains rapidly under pressure and enforces disciplined, structured security architectures.',
    relatedRoles: 'Information Security Analysts, Penetration Testers, Security Engineers'
  },
  {
    title: 'Product Manager / Growth Lead',
    domain: 'Technology & Strategy',
    salary: '$125K–$200K',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { ir: 0.9, ar: 0.8, id: 0.75, fo: 0.8, wa: 0.75, ns: 0.55 },
    summary: 'Connects customer pain points, structured prioritization, quantitative metrics, and engineering teams.',
    relatedRoles: 'Product Managers, Marketing Managers, Business Operations'
  },
  {
    title: 'Game Designer / Interactive Systems Builder',
    domain: 'Interactive Media & Tech',
    salary: '$90K–$155K',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { sv: 0.85, id: 0.95, ar: 0.85, ns: 0.65, md: 0.75, fo: 0.6 },
    summary: 'Combines spatial worldbuilding, inventive mechanics, balanced math loops, and logical rulesets.',
    relatedRoles: 'Video Game Designers, Interactive Media Developers'
  },
  {
    title: 'Quality Assurance & Reliability Test Lead',
    domain: 'Technology & Assurance',
    salary: '$90K–$145K',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { gr: 0.9, md: 0.8, ar: 0.8, id: -0.7, sv: -0.4, wa: -0.55 },
    summary: 'Catches subtle edge-case failures, broken flows, and spec mismatches systematically before products ship.',
    relatedRoles: 'QA Engineers, Software Test Leads, Reliability Analysts'
  },

  // =========================================================================
  // DESIGN, CREATIVE, MEDIA & AUDIO
  // =========================================================================
  {
    title: 'Product Designer / UX Architect',
    domain: 'Design & Technology',
    salary: '$105K–$165K',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { sv: 0.75, id: 0.9, md: 0.95, ir: 0.7, fo: 0.65 },
    summary: 'Translates human behavior and spatial layout intuition into clear, intuitive digital products and flows.',
    relatedRoles: 'Web and Digital Interface Designers, UX Designers, Product Designers'
  },
  {
    title: 'Industrial / Hardware Product Designer',
    domain: 'Design & Innovation',
    salary: '$82K–$138K',
    outlook: 'Average',
    path: 'portfolio',
    profile: { sv: 1.0, id: 0.9, md: 0.95, fo: 0.7, ir: 0.5 },
    summary: 'Bridges 3D form, tactile ergonomics, visual memory, and rapid ideation to create physical products.',
    relatedRoles: 'Commercial and Industrial Designers, Consumer Product Designers'
  },
  {
    title: 'Author / Investigative Journalist',
    domain: 'Media & Communication',
    salary: '$72K–$135K',
    outlook: 'Average',
    path: 'portfolio',
    profile: { id: 1.0, ir: 0.85, sil: 0.75, sv: -0.85, fo: 0.55, gr: -0.4 },
    summary: 'Synthesizes scattered facts into compelling narratives fueled by high idea fluency and verbal agility.',
    relatedRoles: 'Writers and Authors, Investigative Reporters, News Analysts'
  },
  {
    title: 'Brand Strategist / Creative Director',
    domain: 'Marketing & Creative',
    salary: '$110K–$185K',
    outlook: 'Average',
    path: 'portfolio',
    profile: { id: 1.0, fo: 0.8, md: 0.85, sv: -0.45, wa: 0.75, gr: -0.45 },
    summary: 'Pairs relentless creative fluency with visual taste and an instinctive pulse on audience resonance.',
    relatedRoles: 'Art Directors, Advertising and Promotions Managers, Brand Strategists'
  },
  {
    title: 'Filmmaker / Cinematographer / Visual Director',
    domain: 'Visual Storytelling',
    salary: '$85K–$165K',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { sv: 0.85, id: 0.9, md: 1.0, fo: 0.8, aud: 0.55 },
    summary: 'Thinks in space, framing, pacing, and visual continuity while holding a complete creative vision over time.',
    relatedRoles: 'Producers and Directors, Film Editors, Cinematographers'
  },
  {
    title: 'Visual / Brand Identity Designer',
    domain: 'Visual Arts & Communication',
    salary: '$65K–$115K',
    outlook: 'Average',
    path: 'portfolio',
    profile: { md: 1.0, id: 0.85, sv: 0.6, fo: 0.55, wa: -0.45 },
    summary: 'Crafts memorable visual systems, typography, and layouts grounded in acute form memory and creative fluency.',
    relatedRoles: 'Graphic Designers, Visual Brand Designers, Motion Designers'
  },
  {
    title: 'Audio Engineer / Composer / Sound Designer',
    domain: 'Music & Acoustics',
    salary: '$68K–$130K',
    outlook: 'Average',
    path: 'portfolio',
    profile: { aud: 1.0, id: 0.8, md: 0.65, wa: -0.7, sv: 0.5, gr: -0.45 },
    summary: 'Translates acute pitch and tonal perception into expressive or technically exact sonic architecture.',
    relatedRoles: 'Sound Engineering Technicians, Music Directors and Composers'
  },
  {
    title: 'Podcast, Radio & Audio Story Producer',
    domain: 'Media & Audio Storytelling',
    salary: '$72K–$135K',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { aud: 0.9, id: 0.9, sil: 0.7, sv: -0.6, gr: -0.5, wa: 0.55 },
    summary: 'Shapes voice, pacing, interviews, and sonic atmosphere into vivid audio shows and documentary series.',
    relatedRoles: 'Podcast Producers, Broadcast Producers, Audio Editors'
  },

  // =========================================================================
  // ENGINEERING & BUILT ENVIRONMENT
  // =========================================================================
  {
    title: 'Architect / Urban Designer',
    domain: 'Spatial & Built Environment',
    salary: '$93K–$150K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { sv: 1.0, md: 0.9, fo: 0.85, ar: 0.7, id: 0.65 },
    summary: 'Combines 3D spatial thinking, long-range vision, aesthetic proportion memory, and structural logic.',
    relatedRoles: 'Architects, Landscape Architects, Urban and Regional Planners'
  },
  {
    title: 'Mechanical / Robotics Engineer',
    domain: 'Engineering & Physical Sciences',
    salary: '$100K–$155K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { sv: 1.0, ar: 0.9, ns: 0.85, id: -0.5, wa: -0.65, gr: 0.4 },
    summary: 'Thrives on physical-mechanical visualization, rigorous deduction, and disciplined convergent execution.',
    relatedRoles: 'Mechanical Engineers, Robotics Engineers, Mechatronics Engineers'
  },
  {
    title: 'Aerospace / Structural Engineer',
    domain: 'Engineering & Physical Sciences',
    salary: '$130K–$185K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { sv: 1.0, ns: 0.9, ar: 0.95, md: 0.6, id: -0.6, wa: -0.7 },
    summary: 'Applies 3D spatial mastery and quantitative precision to high-reliability physical structures and vehicles.',
    relatedRoles: 'Aerospace Engineers, Civil & Structural Engineers'
  },
  {
    title: 'Electrical / Semiconductor Engineer',
    domain: 'Engineering & Hardware',
    salary: '$112K–$172K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { sv: 0.85, ar: 1.0, ns: 0.9, md: 0.75, wa: -0.75 },
    summary: 'Maps intricate circuit topologies and physical signal systems with high analytical rigor.',
    relatedRoles: 'Electrical Engineers, Electronics Engineers, Hardware Architects'
  },
  {
    title: 'Construction / Real Estate Development Lead',
    domain: 'Built Environment & Business',
    salary: '$105K–$175K',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { sv: 0.85, fo: 0.85, ar: 0.75, wa: 0.75, ns: 0.6 },
    summary: 'Coordinates physical blueprints, schedules, budgets, and diverse contractor teams from concept to completion.',
    relatedRoles: 'Construction Managers, Real Estate Development Directors'
  },
  {
    title: 'Supply Chain & Operations Strategist',
    domain: 'Operations & Logistics',
    salary: '$88K–$145K',
    outlook: 'Much faster than avg',
    path: 'degree',
    profile: { ar: 0.95, ns: 0.8, gr: 0.75, ir: 0.75, id: -0.5 },
    summary: 'Optimizes complex multi-step logistics networks, inventory flows, and bottleneck constraints systematically.',
    relatedRoles: 'Logisticians, Supply Chain Managers, Operations Analysts'
  },

  // =========================================================================
  // TRADES, HANDS-ON CRAFT & LIVE TACTICAL OPS
  // =========================================================================
  {
    title: 'Air Traffic Controller / Commercial Pilot',
    domain: 'Precision Operations',
    salary: '$135K–$220K',
    outlook: 'Average',
    path: 'hands-on',
    profile: { sv: 0.95, gr: 0.85, md: 0.85, ir: 0.85, id: -0.75, fo: -0.55 },
    summary: 'Monitors spatial and symbolic telemetry in real time with crisp diagnostic reflexes and zero mental drift.',
    relatedRoles: 'Air Traffic Controllers, Airline and Commercial Pilots'
  },
  {
    title: 'Master Electrician / Industrial Controls Tech',
    domain: 'Trades & Precision Craft',
    salary: '$75K–$130K',
    outlook: 'Faster than avg',
    path: 'hands-on',
    profile: { sv: 0.95, md: 0.8, ir: 0.7, id: -0.5, fo: -0.55, wa: -0.5 },
    summary: 'Reads 3D wiring topologies, troubleshoots live electrical and PLC systems on-site, and builds high-reliability infrastructure.',
    relatedRoles: 'Master Electricians, Industrial Automation Technicians, Controls Specialists'
  },
  {
    title: 'Avionics & Aircraft Maintenance Technician',
    domain: 'Aviation & Precision Trades',
    salary: '$75K–$125K',
    outlook: 'Faster than avg',
    path: 'hands-on',
    profile: { sv: 0.95, md: 0.85, gr: 0.7, id: -0.7, fo: -0.45, wa: -0.55 },
    summary: 'Inspects, calibrates, and repairs complex mechanical and electronic aircraft assemblies to zero-defect safety tolerances.',
    relatedRoles: 'Aircraft Mechanics, Avionics Technicians, Aerospace Field Engineers'
  },
  {
    title: 'Executive Chef / Culinary Director',
    domain: 'Culinary & Hospitality',
    salary: '$70K–$135K',
    outlook: 'Faster than avg',
    path: 'hands-on',
    profile: { sv: 0.75, id: 0.8, md: 0.85, fo: -0.75, wa: 0.65, gr: -0.5 },
    summary: 'Orchestrates tactile craft, creative menu invention, and high-tempo live kitchen leadership in real time.',
    relatedRoles: 'Executive Chefs, Culinary Directors, Restaurant Chef-Owners'
  },
  {
    title: 'Custom Furniture Maker / Prototype Craftsperson',
    domain: 'Craft & Fabrication',
    salary: '$60K–$115K',
    outlook: 'Average',
    path: 'hands-on',
    profile: { sv: 1.0, md: 0.95, id: 0.55, fo: -0.4, gr: -0.6, wa: -0.8 },
    summary: 'Shapes wood, metal, or composites into bespoke physical artifacts and prototypes with acute visual-spatial mastery.',
    relatedRoles: 'Fine Woodworkers, Industrial Model Makers, Custom Fabricators'
  },
  {
    title: 'CNC Machinist / Additive Manufacturing Specialist',
    domain: 'Precision Manufacturing',
    salary: '$62K–$105K',
    outlook: 'Faster than avg',
    path: 'hands-on',
    profile: { sv: 0.95, md: 0.8, ns: 0.6, id: -0.65, gr: 0.5, wa: -0.7 },
    summary: 'Programs and runs multi-axis precision tooling and 3D manufacturing cells where millimeter accuracy is everything.',
    relatedRoles: 'CNC Programmers, Tool & Die Makers, Additive Manufacturing Techs'
  },
  {
    title: 'Automotive / EV Systems Master Technician',
    domain: 'Mechanical & Field Trades',
    salary: '$65K–$115K',
    outlook: 'Faster than avg',
    path: 'hands-on',
    profile: { sv: 0.9, ir: 0.85, md: 0.75, fo: -0.6, id: -0.5, wa: -0.45 },
    summary: 'Diagnoses mechanical, electrical, and high-voltage drivetrain faults rapidly with hands-on 3D intuition.',
    relatedRoles: 'EV Technicians, Master Auto Mechanics, Heavy Equipment Specialists'
  },
  {
    title: 'Fire Officer / Emergency Incident Commander',
    domain: 'Public Safety & Tactical Ops',
    salary: '$85K–$145K',
    outlook: 'Average',
    path: 'hands-on',
    profile: { sv: 0.85, ir: 0.8, fo: -0.85, wa: 0.85, id: -0.4 },
    summary: 'Reads fast-changing physical scenes, deploys crews decisively under pressure, and resolves live emergencies.',
    relatedRoles: 'Fire Captains, Emergency Management Directors, Search & Rescue Leads'
  },
  {
    title: 'Paramedic / Flight Medic',
    domain: 'Emergency Response',
    salary: '$60K–$105K',
    outlook: 'Faster than avg',
    path: 'hands-on',
    profile: { sv: 0.75, ir: 0.85, md: 0.7, fo: -0.9, wa: 0.6, id: -0.5 },
    summary: 'Stabilizes acute trauma and medical emergencies in unpredictable field environments with immediate tactical clarity.',
    relatedRoles: 'Paramedics, Flight Medics, Emergency Medical Specialists'
  },
  {
    title: 'Live Event / Festival & Broadcast Producer',
    domain: 'Live Production & Media',
    salary: '$75K–$140K',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { id: 0.8, md: 0.75, fo: -0.75, wa: 0.85, sv: 0.5, gr: -0.45 },
    summary: 'Pulls together crews, venues, staging, and live cues in real time where quick improvisation saves the show.',
    relatedRoles: 'Live Event Producers, Showrunners, Concert & Broadcast Directors'
  },
  {
    title: 'Hospitality & Hotel Operations Director',
    domain: 'Hospitality & Service Ops',
    salary: '$82K–$150K',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { wa: 0.95, md: 0.7, fo: -0.7, sv: -0.45, gr: 0.5, id: 0.45 },
    summary: 'Leads guest-facing teams, visual standards, and real-time daily service operations across high-touch venues.',
    relatedRoles: 'Hotel General Managers, Resort Operations Directors, Venue Managers'
  },

  // =========================================================================
  // HEALTH, MEDICINE & SCIENCE
  // =========================================================================
  {
    title: 'Surgeon / Interventional Physician',
    domain: 'Medicine & Life Sciences',
    salary: '$250K–$450K+',
    outlook: 'Average',
    path: 'degree',
    profile: { sv: 1.0, ir: 0.9, md: 0.8, sil: 0.8, fo: 0.75, id: -0.45 },
    summary: 'Integrates 3D anatomical visualization, fast pattern diagnosis, heavy terminology memory, and focused precision.',
    relatedRoles: 'Surgeons, Orthopedic Surgeons, Interventional Specialists'
  },
  {
    title: 'Diagnostic Physician / Internist',
    domain: 'Medicine & Life Sciences',
    salary: '$225K–$320K',
    outlook: 'Average',
    path: 'degree',
    profile: { ir: 1.0, sil: 0.9, ar: 0.8, md: 0.65, fo: 0.7, sv: 0.5 },
    summary: 'Synthesizes complex clinical clues and deep medical vocabulary into accurate diagnoses under uncertainty.',
    relatedRoles: 'General Internal Medicine Physicians, Diagnosticians, Pediatricians'
  },
  {
    title: 'ER / ICU Critical Care Nurse (RN)',
    domain: 'Emergency & Clinical Care',
    salary: '$88K–$145K',
    outlook: 'Much faster than avg',
    path: 'degree',
    profile: { ir: 0.85, md: 0.75, gr: 0.7, fo: -0.8, wa: 0.75, id: -0.45 },
    summary: 'Monitors fast-shifting patient vitals, coordinates trauma teams calmly, and acts immediately on clinical changes.',
    relatedRoles: 'Emergency Room Nurses, ICU Nurses, Nurse Practitioners'
  },
  {
    title: 'Dentist / Orthodontist',
    domain: 'Medicine & Clinical Craft',
    salary: '$170K–$260K',
    outlook: 'Average',
    path: 'degree',
    profile: { sv: 0.95, md: 0.85, gr: 0.5, sil: 0.65, id: -0.5, wa: -0.5 },
    summary: 'Combines fine 3D spatial craftsmanship, visual symmetry recall, and methodical clinical routines.',
    relatedRoles: 'Dentists, Orthodontists, Prosthodontists'
  },
  {
    title: 'Physical Therapist / Biomechanics Specialist',
    domain: 'Health & Human Movement',
    salary: '$98K–$130K',
    outlook: 'Much faster than avg',
    path: 'degree',
    profile: { sv: 0.85, ir: 0.8, md: 0.7, wa: 0.65, sil: 0.65 },
    summary: 'Visualizes 3D musculoskeletal mechanics while diagnosing movement dysfunction and coaching patients hands-on.',
    relatedRoles: 'Physical Therapists, Exercise Physiologists, Orthotists'
  },
  {
    title: 'Speech-Language Pathologist (SLP)',
    domain: 'Health & Communication',
    salary: '$86K–$128K',
    outlook: 'Much faster than avg',
    path: 'degree',
    profile: { aud: 0.95, sil: 0.85, wa: 0.75, ir: 0.7, sv: -0.65 },
    summary: 'Uses acute auditory discrimination and linguistic precision to help children and adults master speech and communication.',
    relatedRoles: 'Speech-Language Pathologists, Audiologists, Voice Clinicians'
  },
  {
    title: 'Pharmacist / Clinical Pharmacology Specialist',
    domain: 'Healthcare & Chemistry',
    salary: '$136K–$165K',
    outlook: 'Average',
    path: 'degree',
    profile: { sil: 0.95, gr: 0.9, ar: 0.8, ns: 0.65, id: -0.7, wa: -0.4 },
    summary: 'Retains vast compound nomenclatures while verifying complex dosages and interactions with zero error.',
    relatedRoles: 'Pharmacists, Clinical Pharmacologists, Regulatory Affairs Specialists'
  },
  {
    title: 'Clinical Laboratory / Pathology Technologist',
    domain: 'Healthcare & Diagnostics',
    salary: '$68K–$105K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { gr: 0.9, md: 0.85, sil: 0.75, id: -0.8, wa: -0.75, fo: -0.4 },
    summary: 'Performs high-precision microscopy, assay analysis, and diagnostic verification in calm, structured lab settings.',
    relatedRoles: 'Medical Laboratory Scientists, Cytotechnologists, Clinical Analysts'
  },
  {
    title: 'Biomedical / Experimental Scientist',
    domain: 'Science & Discovery',
    salary: '$100K–$160K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { sv: 0.85, ir: 0.9, md: 0.8, fo: 0.85, sil: 0.7, wa: -0.8 },
    summary: 'Combines physical intuition, sharp experimental observation, and long-horizon hypothesis testing.',
    relatedRoles: 'Medical Scientists, Biochemists, Materials Scientists, Physicists'
  },
  {
    title: 'Environmental / Geospatial Scientist',
    domain: 'Earth & Environmental Science',
    salary: '$80K–$128K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { sv: 0.8, md: 0.85, ir: 0.8, ar: 0.75, fo: 0.75, wa: -0.55 },
    summary: 'Interprets spatial maps, field observations, and ecological systems across multi-decade horizons.',
    relatedRoles: 'Environmental Scientists, GIS Technologists, Geoscientists'
  },

  // =========================================================================
  // BUSINESS, FINANCE, OPERATIONS & STRATEGY
  // =========================================================================
  {
    title: 'Actuary / Quantitative Risk Analyst',
    domain: 'Finance & Quantitative Business',
    salary: '$120K–$195K',
    outlook: 'Much faster than avg',
    path: 'degree',
    profile: { ns: 1.0, gr: 0.9, ar: 0.9, sv: -0.7, id: -0.6, wa: -0.6 },
    summary: 'Operates on abstract probabilistic structures with high perceptual accuracy and calm, methodical execution.',
    relatedRoles: 'Actuaries, Financial Risk Specialists, Quantitative Analysts'
  },
  {
    title: 'Investment Analyst / Portfolio Strategist',
    domain: 'Finance & Markets',
    salary: '$105K–$210K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { ns: 0.95, ir: 0.85, fo: 0.85, ar: 0.8, sv: -0.65 },
    summary: 'Synthesizes macro signals, numerical models, and multi-year theses to allocate capital intelligently.',
    relatedRoles: 'Financial and Investment Analysts, Portfolio Managers'
  },
  {
    title: 'Proprietary / Floor Trader & Market Maker',
    domain: 'Finance & Tactical Markets',
    salary: '$120K–$260K+',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { ns: 0.95, gr: 0.85, ir: 0.8, fo: -0.85, id: -0.55, sv: -0.5 },
    summary: 'Processes live order flow, numerical odds, and rapid risk adjustments in fast-moving short-horizon markets.',
    relatedRoles: 'Quantitative Traders, Securities Traders, Derivatives Desk Analysts'
  },
  {
    title: 'Forensic Auditor / Financial Controller',
    domain: 'Operations & Assurance',
    salary: '$85K–$145K',
    outlook: 'Average',
    path: 'degree',
    profile: { gr: 1.0, ar: 0.9, ns: 0.75, md: 0.65, id: -0.75, sv: -0.5 },
    summary: 'Maintains exceptional accuracy across dense ledgers, controls, and compliance systems without distraction.',
    relatedRoles: 'Accountants and Auditors, Financial Examiners, Compliance Managers'
  },
  {
    title: 'Insurance Underwriter / Claims Strategist',
    domain: 'Finance & Risk Ops',
    salary: '$82K–$138K',
    outlook: 'Average',
    path: 'degree',
    profile: { gr: 0.9, ar: 0.8, ns: 0.7, sv: -0.75, id: -0.75, wa: -0.45 },
    summary: 'Evaluates abstract policy terms, risk ratios, and complex documentation with crisp, focused consistency.',
    relatedRoles: 'Insurance Underwriters, Risk Assessors, Commercial Credit Analysts'
  },
  {
    title: 'Management / Strategy Consultant',
    domain: 'Strategy & Advisory',
    salary: '$105K–$195K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { ir: 1.0, ar: 0.85, id: 0.8, fo: 0.8, sv: -0.65, wa: 0.7 },
    summary: 'Rapidly diagnoses unfamiliar business puzzles, structures executive recommendations, and aligns stakeholders.',
    relatedRoles: 'Management Analysts, Corporate Strategy Consultants'
  },
  {
    title: 'Entrepreneur / Venture Founder',
    domain: 'Leadership & Ventures',
    salary: 'Variable (Equity)',
    outlook: 'Self-directed',
    path: 'portfolio',
    profile: { id: 1.0, fo: 1.0, ir: 0.85, wa: 0.55, gr: -0.55 },
    summary: 'Sustains long-range vision while generating continuous solutions and pivoting rapidly on emerging signals.',
    relatedRoles: 'Chief Executives, Startup Founders, General Managers'
  },
  {
    title: 'Executive / General Manager',
    domain: 'Leadership & Operations',
    salary: '$130K–$240K+',
    outlook: 'Average',
    path: 'portfolio',
    profile: { fo: 0.9, ir: 0.8, wa: 1.0, sv: -0.65, ar: 0.55 },
    summary: 'Leads cross-functional teams toward multi-year objectives using consensus intuition and rapid synthesis.',
    relatedRoles: 'General and Operations Managers, Chief Operating Officers'
  },
  {
    title: 'Enterprise Sales / Partnerships Director',
    domain: 'Growth & Relationships',
    salary: '$125K–$230K+',
    outlook: 'Average',
    path: 'portfolio',
    profile: { id: 0.9, wa: 1.0, fo: 0.7, ir: 0.65, sv: -0.75, gr: -0.45 },
    summary: 'Energized by outward engagement, spontaneous framing of ideas, and persistent pursuit of commercial goals.',
    relatedRoles: 'Sales Managers, Business Development Directors, Account Executives'
  },
  {
    title: 'Customer Success & Client Experience Lead',
    domain: 'Business & Client Relations',
    salary: '$85K–$145K',
    outlook: 'Much faster than avg',
    path: 'portfolio',
    profile: { wa: 0.95, ir: 0.7, id: 0.6, sv: -0.65, fo: -0.5, gr: 0.45 },
    summary: 'Builds lasting client trust, troubleshoots live account friction, and drives adoption through human empathy.',
    relatedRoles: 'Customer Success Managers, Account Directors, Client Onboarding Leads'
  },
  {
    title: 'Executive Operations / Project Coordinator',
    domain: 'Operations & Coordination',
    salary: '$75K–$130K',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { gr: 0.9, wa: 0.85, ar: 0.7, id: -0.6, sv: -0.65, fo: -0.5 },
    summary: 'Keeps schedules, deliverables, budgets, and cross-functional teams running cleanly on tight day-to-day timelines.',
    relatedRoles: 'Project Coordinators, Chief of Staff Associates, Operations Managers'
  },
  {
    title: 'Real Estate Broker / Commercial Leasing Advisor',
    domain: 'Real Estate & Sales',
    salary: '$80K–$185K+',
    outlook: 'Average',
    path: 'hands-on',
    profile: { wa: 0.9, sv: 0.6, id: 0.75, fo: -0.65, gr: -0.5 },
    summary: 'Matches physical spaces to human and business needs through high-energy networking, deal craft, and negotiation.',
    relatedRoles: 'Real Estate Brokers, Commercial Leasing Agents, Property Investment Advisors'
  },
  {
    title: 'People Operations / Talent & Org Advisor',
    domain: 'Human Resources & Leadership',
    salary: '$85K–$150K',
    outlook: 'Average',
    path: 'portfolio',
    profile: { wa: 0.95, ir: 0.75, sv: -0.85, ar: 0.65, id: 0.55 },
    summary: 'Aligns organizational design, team dynamics, and talent development through abstract social intuition.',
    relatedRoles: 'Human Resources Managers, Organizational Development Specialists'
  },

  // =========================================================================
  // LAW, POLICY, EDUCATION, COACHING & HUMAN SERVICES
  // =========================================================================
  {
    title: 'Trial Attorney / Legal Strategist',
    domain: 'Law & Advocacy',
    salary: '$145K–$250K+',
    outlook: 'Average',
    path: 'degree',
    profile: { ir: 0.95, ar: 0.9, sv: -0.85, wa: 0.7, id: 0.6, sil: 0.65 },
    summary: 'Builds airtight arguments on abstract legal principles and thinks quickly on their feet in persuasive settings.',
    relatedRoles: 'Lawyers, Litigators, Arbitrators and Mediators'
  },
  {
    title: 'Appellate Counsel / Legal Scholar',
    domain: 'Law & Research',
    salary: '$130K–$215K',
    outlook: 'Average',
    path: 'degree',
    profile: { ar: 1.0, sil: 0.85, gr: 0.6, sv: -0.85, wa: -0.8 },
    summary: 'Excels in deep autonomous mastery of complex doctrine, exact terminology, and structured written analysis.',
    relatedRoles: 'Judicial Law Clerks, Appellate Attorneys, Policy Counsel'
  },
  {
    title: 'Paralegal / Corporate Contracts Specialist',
    domain: 'Law & Compliance',
    salary: '$68K–$118K',
    outlook: 'Faster than avg',
    path: 'portfolio',
    profile: { gr: 0.95, ar: 0.8, sil: 0.75, sv: -0.8, id: -0.75, wa: -0.4 },
    summary: 'Reviews agreements, regulatory filings, and evidentiary records with meticulous textual precision and focus.',
    relatedRoles: 'Paralegals, Contract Administrators, Legal Operations Specialists'
  },
  {
    title: 'Economist / Public Policy Analyst',
    domain: 'Economics & Policy',
    salary: '$115K–$175K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { ns: 0.9, ar: 0.9, fo: 0.85, sv: -0.8, wa: -0.5 },
    summary: 'Models abstract socio-economic systems over long horizons using quantitative and structural reasoning.',
    relatedRoles: 'Economists, Political Scientists, Public Policy Analysts'
  },
  {
    title: 'Clinical Psychologist / Executive Coach',
    domain: 'Counseling & Human Development',
    salary: '$95K–$160K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { ir: 0.85, sv: -0.9, wa: 0.55, id: 0.5, fo: 0.65 },
    summary: 'Reads subtle relational patterns and abstract emotional dynamics to guide long-term human growth.',
    relatedRoles: 'Clinical and Counseling Psychologists, Organizational Coaches'
  },
  {
    title: 'UX Researcher / Behavioral Scientist',
    domain: 'Human Factors & Social Science',
    salary: '$105K–$165K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { ir: 0.95, md: 0.7, ar: 0.75, sv: -0.6, wa: 0.45 },
    summary: 'Notices subtle behavioral patterns and translates qualitative observations into structured product insight.',
    relatedRoles: 'Human Factors Specialists, Survey Researchers, Sociologists'
  },
  {
    title: 'Linguist / Translator / Technical Editor',
    domain: 'Language & Knowledge',
    salary: '$68K–$118K',
    outlook: 'Average',
    path: 'portfolio',
    profile: { sil: 1.0, gr: 0.8, ar: 0.8, sv: -0.8, wa: -0.7, aud: 0.45 },
    summary: 'Absorbs new languages and terminologies rapidly while refining text with structural and perceptual precision.',
    relatedRoles: 'Interpreters and Translators, Technical Writers, Senior Editors'
  },
  {
    title: 'Archivist / Research Librarian & Information Curator',
    domain: 'Knowledge & Curation',
    salary: '$64K–$108K',
    outlook: 'Average',
    path: 'degree',
    profile: { sil: 0.85, ar: 0.85, gr: 0.8, sv: -0.75, id: -0.65, wa: -0.8 },
    summary: 'Preserves, indexes, and retrieves specialized records and collections with quiet independent mastery.',
    relatedRoles: 'Archivists, Research Librarians, Knowledge Management Specialists'
  },
  {
    title: 'Professor / Curriculum Architect / Educator',
    domain: 'Education & Research',
    salary: '$82K–$150K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { id: 0.85, ar: 0.8, sil: 0.7, fo: 0.7, sv: -0.5, wa: 0.4 },
    summary: 'Organizes complex bodies of knowledge clearly while generating fresh analogies to unlock student insight.',
    relatedRoles: 'Postsecondary Teachers, Instructional Coordinators, Curriculum Designers'
  },
  {
    title: 'K–12 Teacher / Special Education Specialist',
    domain: 'Education & Youth Development',
    salary: '$58K–$98K',
    outlook: 'Average',
    path: 'degree',
    profile: { wa: 0.9, id: 0.75, sv: -0.55, fo: -0.45, sil: 0.5, gr: -0.35 },
    summary: 'Adapts explanations creatively in the moment, energizes classrooms, and champions student breakthroughs daily.',
    relatedRoles: 'High School Teachers, Special Education Teachers, Learning Specialists'
  },
  {
    title: 'Athletic / Strength & Performance Coach',
    domain: 'Sports & Human Performance',
    salary: '$62K–$125K',
    outlook: 'Much faster than avg',
    path: 'hands-on',
    profile: { sv: 0.8, wa: 0.9, md: 0.75, fo: -0.65, gr: -0.55 },
    summary: 'Reads body mechanics in 3D, motivates individuals and teams live, and builds measurable physical mastery.',
    relatedRoles: 'Athletic Coaches, Strength & Conditioning Coaches, Sports Directors'
  },
  {
    title: 'Social Worker / Nonprofit Program Director',
    domain: 'Community & Social Impact',
    salary: '$62K–$105K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { wa: 0.9, ir: 0.7, sv: -0.8, fo: 0.55, id: 0.5, ns: -0.4 },
    summary: 'Advocates for individuals and communities by connecting human needs, social programs, and practical support.',
    relatedRoles: 'Clinical Social Workers, Community Program Directors, Case Managers'
  },
  {
    title: 'Music Therapist / Voice & Performance Coach',
    domain: 'Arts, Health & Coaching',
    salary: '$60K–$105K',
    outlook: 'Faster than avg',
    path: 'degree',
    profile: { aud: 1.0, id: 0.75, wa: 0.85, sv: -0.5, fo: -0.4, gr: -0.55 },
    summary: 'Combines musical pitch sensitivity, creative expression, and warm one-on-one coaching to heal and elevate voices.',
    relatedRoles: 'Music Therapists, Vocal Coaches, Expressive Arts Therapists'
  },
  {
    title: 'Detective / Fraud & Intelligence Investigator',
    domain: 'Investigation & Analysis',
    salary: '$90K–$140K',
    outlook: 'Average',
    path: 'hands-on',
    profile: { ir: 1.0, md: 0.9, ar: 0.8, gr: 0.65, id: -0.45 },
    summary: 'Notices minute visual or documentary anomalies and connects scattered leads into coherent timelines.',
    relatedRoles: 'Detectives and Criminal Investigators, Intelligence Analysts, Fraud Investigators'
  }
];

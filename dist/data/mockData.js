export const INITIAL_CATEGORIES = [
    { id: 'cat-1', name: 'Software Engineering', icon: '💻', jobCount: 142 },
    { id: 'cat-2', name: 'Product & Design', icon: '🎨', jobCount: 68 },
    { id: 'cat-3', name: 'Data & Analytics', icon: '📊', jobCount: 54 },
    { id: 'cat-4', name: 'Marketing & Growth', icon: '📣', jobCount: 47 },
    { id: 'cat-5', name: 'Finance & Accounting', icon: '💼', jobCount: 39 },
    { id: 'cat-6', name: 'Human Resources', icon: '🤝', jobCount: 28 },
    { id: 'cat-7', name: 'Sales & Business', icon: '📈', jobCount: 63 },
    { id: 'cat-8', name: 'Operations & Support', icon: '⚙️', jobCount: 35 }
];
export const INITIAL_COMPANIES = [
    {
        id: 'comp-1',
        name: 'Northstar Systems',
        industry: 'Cloud & Infrastructure',
        location: 'San Francisco, CA',
        size: '500-1000 employees',
        openPositions: 12,
        logoInitials: 'NS',
        description: 'Enterprise cloud observability and distributed systems platform.',
        verified: true
    },
    {
        id: 'comp-2',
        name: 'Apex FinTech',
        industry: 'Financial Technology',
        location: 'New York, NY',
        size: '200-500 employees',
        openPositions: 8,
        logoInitials: 'AF',
        description: 'Modern treasury, payments, and risk analytics for global businesses.',
        verified: true
    },
    {
        id: 'comp-3',
        name: 'Vanguard Health',
        industry: 'Digital Health',
        location: 'Boston, MA',
        size: '100-200 employees',
        openPositions: 6,
        logoInitials: 'VH',
        description: 'Connected patient care and clinical workflow software.',
        verified: true
    },
    {
        id: 'comp-4',
        name: 'Lumina Studio',
        industry: 'Design & SaaS',
        location: 'Remote',
        size: '50-100 employees',
        openPositions: 5,
        logoInitials: 'LS',
        description: 'Collaborative design systems and prototyping tools for product teams.',
        verified: true
    }
];
export const INITIAL_JOBS = [
    {
        id: 'job-101',
        title: 'Senior Frontend Engineer',
        company: 'Northstar Systems',
        companyLogo: 'NS',
        location: 'San Francisco, CA',
        type: 'Full-time',
        category: 'Software Engineering',
        experience: 'Senior',
        salary: '$145,000 - $175,000',
        postedDate: '2 days ago',
        featured: true,
        status: 'Active',
        employerId: 'usr-emp-1',
        description: 'Lead the architecture of our next-generation observability dashboard using modern web standards, TypeScript, and high-performance rendering.',
        responsibilities: [
            'Architect modular, accessible, and responsive frontend applications in TypeScript.',
            'Collaborate with product designers and backend engineers to ship low-latency UIs.',
            'Mentor junior engineers and establish frontend performance benchmarks.'
        ],
        requirements: [
            '5+ years of experience with HTML5, CSS3, and TypeScript.',
            'Deep understanding of browser rendering, state management, and accessibility.',
            'Experience building data-intensive enterprise dashboards.'
        ]
    },
    {
        id: 'job-102',
        title: 'Product Designer (UI/UX)',
        company: 'Lumina Studio',
        companyLogo: 'LS',
        location: 'Remote',
        type: 'Remote',
        category: 'Product & Design',
        experience: 'Mid-Level',
        salary: '$110,000 - $135,000',
        postedDate: '1 day ago',
        featured: true,
        status: 'Active',
        employerId: 'usr-emp-1',
        description: 'Shape intuitive user journeys and maintain our multi-platform design system for thousands of daily active product teams.',
        responsibilities: [
            'Design end-to-end user flows, wireframes, and high-fidelity prototypes.',
            'Conduct user interviews and usability testing to validate design decisions.',
            'Partner closely with engineering to ensure pixel-accurate implementation.'
        ],
        requirements: [
            '3+ years of product design experience in B2B SaaS.',
            'Strong portfolio demonstrating systems thinking and visual craft.',
            'Proficiency in Figma and design token workflows.'
        ]
    },
    {
        id: 'job-103',
        title: 'Data Analytics Lead',
        company: 'Apex FinTech',
        companyLogo: 'AF',
        location: 'New York, NY',
        type: 'Full-time',
        category: 'Data & Analytics',
        experience: 'Lead',
        salary: '$155,000 - $185,000',
        postedDate: '3 days ago',
        featured: true,
        status: 'Active',
        employerId: 'usr-emp-1',
        description: 'Own executive reporting, experimentation frameworks, and predictive risk modeling across our global payments platform.',
        responsibilities: [
            'Build scalable data models and self-serve analytics dashboards.',
            'Partner with finance and product leadership on KPI definitions.',
            'Lead a team of 4 analysts and mentor best practices in SQL and Python.'
        ],
        requirements: [
            '6+ years in data analytics or business intelligence.',
            'Expertise in SQL, Python, and modern data warehousing.',
            'Experience in fintech or high-volume transaction environments.'
        ]
    },
    {
        id: 'job-104',
        title: 'Growth Marketing Manager',
        company: 'Vanguard Health',
        companyLogo: 'VH',
        location: 'Boston, MA',
        type: 'Full-time',
        category: 'Marketing & Growth',
        experience: 'Mid-Level',
        salary: '$95,000 - $120,000',
        postedDate: '4 days ago',
        featured: true,
        status: 'Active',
        employerId: 'usr-emp-1',
        description: 'Drive B2B demand generation, lifecycle campaigns, and conversion optimization for our clinical software suite.',
        responsibilities: [
            'Plan and execute multi-channel acquisition campaigns.',
            'Optimize landing page conversion rates and lead scoring.',
            'Analyze funnel metrics and report weekly ROI to leadership.'
        ],
        requirements: [
            '3+ years in B2B SaaS growth or demand generation.',
            'Hands-on experience with CRM, marketing automation, and analytics.',
            'Strong copywriting and analytical skills.'
        ]
    },
    {
        id: 'job-105',
        title: 'Backend TypeScript Engineer',
        company: 'Northstar Systems',
        companyLogo: 'NS',
        location: 'Austin, TX',
        type: 'Full-time',
        category: 'Software Engineering',
        experience: 'Mid-Level',
        salary: '$125,000 - $150,000',
        postedDate: '5 days ago',
        featured: false,
        status: 'Active',
        employerId: 'usr-emp-1',
        description: 'Build resilient APIs, event pipelines, and authentication services powering our enterprise cloud platform.',
        responsibilities: [
            'Design and maintain high-throughput REST and WebSocket APIs.',
            'Write comprehensive automated tests and observability instrumentation.',
            'Participate in on-call rotations and incident post-mortems.'
        ],
        requirements: [
            '3+ years of backend development with TypeScript/Node.js.',
            'Strong knowledge of PostgreSQL, Redis, and distributed systems.',
            'Familiarity with Docker and cloud infrastructure.'
        ]
    },
    {
        id: 'job-106',
        title: 'Financial Operations Analyst',
        company: 'Apex FinTech',
        companyLogo: 'AF',
        location: 'Chicago, IL',
        type: 'Contract',
        category: 'Finance & Accounting',
        experience: 'Entry',
        salary: '$70,000 - $85,000',
        postedDate: '1 week ago',
        featured: false,
        status: 'Active',
        employerId: 'usr-emp-1',
        description: 'Support daily reconciliation, settlement workflows, and regulatory reporting for enterprise client accounts.',
        responsibilities: [
            'Perform daily transaction reconciliations and exception handling.',
            'Prepare monthly financial close schedules and audit documentation.',
            'Collaborate with engineering to automate manual finance workflows.'
        ],
        requirements: [
            '1-2 years of experience in financial operations or accounting.',
            'Advanced Excel/spreadsheet skills and attention to detail.',
            'Bachelor’s degree in Finance, Accounting, or Economics.'
        ]
    }
];
export const INITIAL_USERS = [
    {
        id: 'usr-cand-1',
        name: 'Alex Morgan',
        email: 'candidate@jobbridge.com',
        password: 'password123',
        role: 'candidate',
        title: 'Frontend Developer',
        createdAt: '2026-01-10',
        status: 'Active'
    },
    {
        id: 'usr-emp-1',
        name: 'Sarah Jenkins',
        email: 'employer@jobbridge.com',
        password: 'password123',
        role: 'employer',
        companyName: 'Northstar Systems',
        createdAt: '2026-01-05',
        status: 'Active'
    },
    {
        id: 'usr-adm-1',
        name: 'David Chen',
        email: 'admin@jobbridge.com',
        password: 'password123',
        role: 'admin',
        createdAt: '2026-01-01',
        status: 'Active'
    }
];
export const INITIAL_CANDIDATE_PROFILES = [
    {
        userId: 'usr-cand-1',
        fullName: 'Alex Morgan',
        email: 'candidate@jobbridge.com',
        phone: '+1 (555) 234-5678',
        location: 'San Francisco, CA',
        education: 'B.S. in Computer Science, State University',
        skills: ['TypeScript', 'HTML5', 'CSS3', 'UI Architecture'],
        experience: '4 years as Frontend Developer',
        summary: 'Frontend engineer focused on clean, accessible web applications.',
        updatedAt: '2026-12-20'
    }
];
export const INITIAL_EMPLOYER_PROFILES = [
    {
        userId: 'usr-emp-1',
        companyId: 'comp-1',
        companyName: 'Northstar Systems',
        contactEmail: 'employer@jobbridge.com',
        contactPhone: '+1 (555) 987-6543',
        updatedAt: '2026-12-15'
    }
];
export const INITIAL_NOTIFICATIONS = [
    {
        id: 'notif-1',
        userId: 'usr-cand-1',
        title: 'Application Shortlisted',
        message: 'Your application for Senior Frontend Engineer at Northstar Systems was shortlisted.',
        read: false,
        createdAt: '2026-12-22'
    },
    {
        id: 'notif-2',
        userId: 'usr-emp-1',
        title: 'New Application Received',
        message: 'Alex Morgan applied for Senior Frontend Engineer.',
        read: false,
        createdAt: '2026-12-20'
    }
];
export const INITIAL_VERIFICATIONS = [
    {
        id: 'ver-1',
        companyId: 'comp-1',
        companyName: 'Northstar Systems',
        employerId: 'usr-emp-1',
        registrationNumber: 'REG-NS-2026',
        status: 'Verified',
        submittedAt: '2026-12-01'
    }
];
export const INITIAL_APPLICATIONS = [
    {
        id: 'app-1',
        jobId: 'job-101',
        jobTitle: 'Senior Frontend Engineer',
        company: 'Northstar Systems',
        candidateId: 'usr-cand-1',
        candidateName: 'Alex Morgan',
        candidateEmail: 'candidate@jobbridge.com',
        coverLetter: 'I have 6 years of experience building TypeScript web applications and design systems.',
        appliedDate: '2026-12-20',
        status: 'Shortlisted'
    },
    {
        id: 'app-2',
        jobId: 'job-102',
        jobTitle: 'Product Designer (UI/UX)',
        company: 'Lumina Studio',
        candidateId: 'usr-cand-1',
        candidateName: 'Alex Morgan',
        candidateEmail: 'candidate@jobbridge.com',
        coverLetter: 'Passionate about clean, accessible UI systems and component libraries.',
        appliedDate: '2026-12-24',
        status: 'Pending'
    }
];

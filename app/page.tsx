'use client';

import React, { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';

type Tab = 'start' | 'content' | 'customize' | 'ats' | 'kit' | 'tracker' | 'export';
type TemplateId = 'classic' | 'atlantic' | 'mercury' | 'minimal' | 'ats' | 'portfolio';
type FontKey = 'inter' | 'serif' | 'mono' | 'system';
type PageFormat = 'A4' | 'US Letter';
type CareerMode = 'career-switcher' | 'fresher' | 'experienced' | 'student';

type Personal = {
  fullName: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  nationality: string;
  visa: string;
  availability: string;
  photo: string;
};

type Experience = {
  id: string;
  role: string;
  company: string;
  location: string;
  start: string;
  end: string;
  current: boolean;
  bullets: string[];
};

type Education = {
  id: string;
  degree: string;
  school: string;
  location: string;
  start: string;
  end: string;
};

type Project = {
  id: string;
  name: string;
  tools: string;
  link: string;
  bullets: string[];
};

type ResumeData = {
  targetRole: string;
  careerMode: CareerMode;
  personal: Personal;
  summary: string;
  skills: string[];
  experiences: Experience[];
  education: Education[];
  projects: Project[];
  certifications: string[];
  languages: string[];
  interests: string[];
};

type Settings = {
  template: TemplateId;
  language: string;
  dateFormat: 'DD/MM/YYYY' | 'MMM YYYY' | 'YYYY';
  pageFormat: PageFormat;
  font: FontKey;
  fontSize: number;
  accent: string;
  spacing: number;
  headingStyle: 'line' | 'pill' | 'bar' | 'plain';
  headingCase: 'uppercase' | 'capitalize';
  listStyle: 'bullet' | 'hyphen';
  showIcons: boolean;
  showPhoto: boolean;
  photoShape: 'circle' | 'rounded' | 'square';
  footer: string;
  sectionOrder: SectionKey[];
};

type SectionKey = 'summary' | 'skills' | 'experience' | 'projects' | 'education' | 'certifications' | 'languages' | 'interests';

type ATSResult = {
  score: number;
  sectionScore: Record<string, number>;
  matched: string[];
  missing: string[];
  suggestions: string[];
  checklist: { label: string; ok: boolean; fix: string }[];
  interviewQuestions: string[];
};

type Job = {
  id: string;
  company: string;
  role: string;
  source: string;
  status: 'Saved' | 'Applied' | 'Interview' | 'Offer' | 'Rejected';
  dueDate: string;
  notes: string;
  score: number;
};

const roleBank: Record<string, string[]> = {
  'Data Analyst': ['excel', 'power bi', 'sql', 'python', 'dashboard', 'kpi', 'reporting', 'data cleaning', 'stakeholder', 'insights', 'power query', 'dax', 'visualisation', 'analytics'],
  'Business Analyst': ['requirements', 'stakeholder', 'process mapping', 'user stories', 'agile', 'sql', 'dashboard', 'documentation', 'workshop', 'jira', 'business case', 'gap analysis'],
  'Power BI Developer': ['power bi', 'dax', 'power query', 'star schema', 'semantic model', 'data model', 'sql', 'dashboard', 'gateway', 'row level security', 'fabric'],
  'SQL Analyst': ['sql', 'joins', 'window functions', 'cte', 'stored procedures', 'data quality', 'reporting', 'etl', 'query optimisation', 'database'],
  'Python Analyst': ['python', 'pandas', 'numpy', 'automation', 'data cleaning', 'matplotlib', 'api', 'excel automation', 'sql', 'notebook'],
  'Digital Marketing': ['seo', 'google analytics', 'content', 'campaign', 'social media', 'paid ads', 'conversion', 'email marketing', 'crm', 'copywriting'],
  'Project Manager': ['project planning', 'risk management', 'stakeholder', 'delivery', 'budget', 'timeline', 'agile', 'scrum', 'communication', 'roadmap'],
  'Backend Developer': ['node.js', 'api', 'database', 'mongodb', 'postgresql', 'authentication', 'deployment', 'testing', 'security', 'performance'],
};

const templates: { id: TemplateId; name: string; tag: string; description: string }[] = [
  { id: 'classic', name: 'Classic Clear', tag: 'ATS safe', description: 'Clean one-column CV for corporate and UK roles.' },
  { id: 'atlantic', name: 'Atlantic Blue', tag: 'Premium', description: 'Two-column executive style with a strong sidebar.' },
  { id: 'mercury', name: 'Mercury Flow', tag: 'Modern', description: 'Soft header layout with a polished consultant look.' },
  { id: 'minimal', name: 'Minimal Edge', tag: 'Simple', description: 'Minimal layout for freshers, analysts and students.' },
  { id: 'ats', name: 'ATS Plain', tag: 'Scanner friendly', description: 'Highly parsable format for job portals and ATS systems.' },
  { id: 'portfolio', name: 'Portfolio Pro', tag: 'Tech/Data', description: 'Project-focused template for data and IT professionals.' },
];

const sectionLabels: Record<SectionKey, string> = {
  summary: 'Professional Summary',
  skills: 'Core Skills',
  experience: 'Professional Experience',
  projects: 'Projects',
  education: 'Education',
  certifications: 'Certifications',
  languages: 'Languages',
  interests: 'Interests',
};

const uid = () => Math.random().toString(36).slice(2, 10);

const defaultResume: ResumeData = {
  targetRole: 'Data Analyst',
  careerMode: 'career-switcher',
  personal: {
    fullName: 'Aisha Khan',
    title: 'Aspiring Data Analyst',
    email: 'aisha.khan@email.com',
    phone: '+44 7000 000000',
    location: 'London, UK',
    linkedin: 'linkedin.com/in/aishakhan',
    website: 'github.com/aishakhan',
    nationality: '',
    visa: 'Right to work in the UK',
    availability: 'Available with 2 weeks notice',
    photo: '',
  },
  summary:
    'Career-focused data analyst with practical experience in Excel reporting, Power BI dashboards, SQL analysis and stakeholder-ready insight delivery. Strong ability to convert messy operational data into clear KPI reporting, business recommendations and process improvement actions.',
  skills: ['Excel', 'Power BI', 'SQL', 'Python', 'Power Query', 'DAX', 'Dashboard Design', 'Data Cleaning', 'KPI Reporting', 'Stakeholder Communication'],
  experiences: [
    {
      id: uid(),
      role: 'Operations Executive',
      company: 'Northbridge Services',
      location: 'London, UK',
      start: '2022-04',
      end: 'Present',
      current: true,
      bullets: [
        'Created weekly KPI reports in Excel to track service performance, overdue tasks and team productivity.',
        'Cleaned and consolidated operational spreadsheets from multiple sources to improve reporting accuracy.',
        'Worked with managers to identify process delays and present practical recommendations for improvement.',
      ],
    },
    {
      id: uid(),
      role: 'Customer Support Associate',
      company: 'BrightDesk Ltd',
      location: 'Birmingham, UK',
      start: '2020-08',
      end: '2022-03',
      current: false,
      bullets: [
        'Analysed customer query patterns to highlight recurring issues and reduce repeated escalations.',
        'Maintained accurate CRM records and prepared weekly service summaries for team leads.',
      ],
    },
  ],
  education: [
    { id: uid(), degree: 'MSc Business Analytics', school: 'University of West London', location: 'London, UK', start: '2023', end: '2024' },
    { id: uid(), degree: 'BCom Business Management', school: 'Delhi University', location: 'Delhi, India', start: '2018', end: '2021' },
  ],
  projects: [
    {
      id: uid(),
      name: 'Executive Sales KPI Dashboard',
      tools: 'Power BI, Power Query, DAX, Excel',
      link: 'github.com/aishakhan/sales-dashboard',
      bullets: [
        'Built an interactive Power BI dashboard showing sales trend, region performance and product-level KPIs.',
        'Designed a star schema model and created DAX measures for monthly growth, conversion and revenue analysis.',
      ],
    },
    {
      id: uid(),
      name: 'SQL Customer Retention Analysis',
      tools: 'SQL, Excel',
      link: '',
      bullets: [
        'Used joins, CTEs and aggregations to identify repeat-purchase behaviour and customer drop-off patterns.',
      ],
    },
  ],
  certifications: ['Microsoft Power BI Data Analyst Associate - in progress', 'Google Data Analytics Certificate'],
  languages: ['English - Professional', 'Hindi - Native'],
  interests: ['Data storytelling', 'Business process improvement'],
};

const defaultSettings: Settings = {
  template: 'classic',
  language: 'English (UK)',
  dateFormat: 'MMM YYYY',
  pageFormat: 'A4',
  font: 'inter',
  fontSize: 10,
  accent: '#2A0B3F',
  spacing: 1,
  headingStyle: 'line',
  headingCase: 'uppercase',
  listStyle: 'bullet',
  showIcons: true,
  showPhoto: false,
  photoShape: 'circle',
  footer: 'References available upon request',
  sectionOrder: ['summary', 'skills', 'experience', 'projects', 'education', 'certifications', 'languages'],
};

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(' ');
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value));
}

function normalise(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9+#. ]/g, ' ');
}

function resumeText(data: ResumeData) {
  return [
    data.targetRole,
    data.personal.fullName,
    data.personal.title,
    data.summary,
    data.skills.join(' '),
    data.experiences.map((e) => [e.role, e.company, e.bullets.join(' ')].join(' ')).join(' '),
    data.projects.map((p) => [p.name, p.tools, p.bullets.join(' ')].join(' ')).join(' '),
    data.education.map((e) => [e.degree, e.school].join(' ')).join(' '),
    data.certifications.join(' '),
  ].join(' ');
}

function formatDate(input: string, format: Settings['dateFormat']) {
  if (!input) return '';
  if (input.toLowerCase() === 'present') return 'Present';
  if (format === 'YYYY') return input.slice(0, 4);
  const [year, month] = input.split('-');
  if (!month) return input;
  if (format === 'DD/MM/YYYY') return `01/${month}/${year}`;
  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${monthNames[Math.max(0, Number(month) - 1)]} ${year}`;
}

function roleKeywords(role: string) {
  return roleBank[role] || roleBank['Data Analyst'];
}

function calculateATS(data: ResumeData, settings: Settings, jd: string): ATSResult {
  const text = normalise(resumeText(data));
  const jdText = normalise(jd);
  const baseKeywords = roleKeywords(data.targetRole);
  const jdKeywords = Array.from(
    new Set(
      jdText
        .split(/\s+/)
        .filter((w) => w.length > 4)
        .filter((w) => !['experience', 'candidate', 'working', 'strong', 'ability', 'within', 'business', 'company', 'skills'].includes(w))
        .slice(0, 28)
    )
  );
  const keywords = Array.from(new Set([...baseKeywords, ...jdKeywords]));
  const matched = keywords.filter((k) => text.includes(k.toLowerCase()));
  const missing = keywords.filter((k) => !text.includes(k.toLowerCase())).slice(0, 18);

  const sectionScore: Record<string, number> = {
    Contact: data.personal.email && data.personal.phone && data.personal.location ? 100 : 55,
    Summary: data.summary.length > 120 ? 90 : data.summary.length > 60 ? 70 : 35,
    Skills: data.skills.length >= 8 ? 95 : data.skills.length >= 5 ? 75 : 45,
    Experience: data.experiences.length > 0 && data.experiences.every((e) => e.bullets.length >= 2) ? 85 : 55,
    Projects: data.projects.length >= 2 ? 90 : data.projects.length === 1 ? 70 : 35,
    Keywords: Math.round((matched.length / Math.max(keywords.length, 1)) * 100),
    'UK Format': settings.language.includes('UK') && settings.dateFormat !== 'YYYY' && !data.personal.nationality ? 90 : 72,
  };

  const score = Math.round(Object.values(sectionScore).reduce((a, b) => a + b, 0) / Object.keys(sectionScore).length);

  const checklist = [
    { label: 'Email, phone and location are present', ok: Boolean(data.personal.email && data.personal.phone && data.personal.location), fix: 'Add contact details at the top of the CV.' },
    { label: 'Professional summary has enough context', ok: data.summary.length > 120, fix: 'Write 3-4 lines with target role, tools and business impact.' },
    { label: 'Skills section has 8+ relevant skills', ok: data.skills.length >= 8, fix: 'Add hard skills from the target job description.' },
    { label: 'Experience bullets are impact-focused', ok: data.experiences.some((e) => e.bullets.some((b) => /\d|%|improv|reduc|increas|automat|built|created/i.test(b))), fix: 'Add measurable outcomes and action verbs.' },
    { label: 'Projects prove practical ability', ok: data.projects.length >= 2, fix: 'Add portfolio projects with tools, problem and outcome.' },
    { label: 'UK CV avoids unnecessary personal details', ok: !data.personal.nationality, fix: 'Remove nationality/DOB unless legally required.' },
    { label: 'ATS-safe formatting selected', ok: settings.template !== 'portfolio' || settings.showPhoto === false, fix: 'Use ATS Plain or Classic Clear for online job portals.' },
  ];

  const suggestions = [
    score < 75 ? 'Tailor this CV to one target role instead of keeping it generic.' : 'Your CV has a focused role direction. Tailor keywords for each job posting.',
    missing.length ? `Add missing keywords where truthful: ${missing.slice(0, 6).join(', ')}.` : 'Keyword coverage is strong for the selected role.',
    data.projects.length < 2 ? 'Add at least two practical projects to compensate for limited direct experience.' : 'Keep projects concise and show tools, data problem and business output.',
    'Use bullet structure: Action + tool/method + business result.',
    'For UK applications, keep personal details minimal and prioritise relevant skills, projects and achievements.',
  ];

  const interviewQuestions = [
    `Walk me through a ${data.targetRole.toLowerCase()} project from problem to insight.`,
    `Which ${matched.slice(0, 3).join(', ') || 'tools'} have you used in a practical project?`,
    'How do you clean messy data before building a dashboard?',
    'Tell me about a time you converted business requirements into a report or recommendation.',
    missing[0] ? `How would you learn or apply ${missing[0]} for this role?` : 'How would you measure the business impact of your analysis?',
  ];

  return { score, sectionScore, matched, missing, suggestions, checklist, interviewQuestions };
}

function generateSummary(data: ResumeData) {
  const role = data.targetRole;
  const keys = roleKeywords(role).slice(0, 6).join(', ');
  const modeLine = {
    'career-switcher': 'combining previous operational/business experience with practical analytics projects',
    fresher: 'with a project-led portfolio and strong foundation in business reporting',
    experienced: 'with hands-on experience delivering measurable business insight',
    student: 'with academic training and practical project experience',
  }[data.careerMode];
  return `${role} candidate ${modeLine}. Skilled in ${keys}, with the ability to clean data, build stakeholder-ready reports and translate business questions into clear recommendations. Focused on creating accurate, ATS-friendly and decision-ready outputs for UK employers.`;
}

function improveBullet(bullet: string, role: string) {
  const clean = bullet.replace(/^[•\-]\s*/, '').trim();
  const verb = /built|created|developed|analysed|automated|improved/i.test(clean) ? '' : 'Improved ';
  const keyword = roleKeywords(role)[0];
  return `${verb}${clean || `reporting process using ${keyword}`} by applying ${keyword} and structured analysis to improve visibility, reduce manual effort and support faster business decisions.`;
}

function generateCoverLetter(data: ResumeData, jd: string) {
  const companyGuess = jd.match(/(?:at|with)\s+([A-Z][A-Za-z0-9& ]{2,30})/)?.[1] || 'your organisation';
  const keys = roleKeywords(data.targetRole).slice(0, 5).join(', ');
  return `Dear Hiring Manager,\n\nI am writing to apply for the ${data.targetRole} role at ${companyGuess}. My background combines practical business experience with hands-on analytics capability across ${keys}. I have worked on reporting, data cleaning and dashboard-style outputs that help teams understand performance, identify issues and make better decisions.\n\nWhat interests me about this role is the opportunity to use data in a practical business environment. I can contribute by translating requirements into clear reports, improving data quality and presenting insights in a way that stakeholders can act on. My projects and experience show that I am comfortable working with messy data, structuring analysis and communicating findings clearly.\n\nI would welcome the opportunity to discuss how my skills can support your team.\n\nKind regards,\n${data.personal.fullName}`;
}

function generateLinkedIn(data: ResumeData) {
  const keys = roleKeywords(data.targetRole).slice(0, 5).join(' | ');
  return {
    headline: `${data.targetRole} | ${keys} | UK Job-Ready CV & Portfolio`,
    about: `I am a ${data.targetRole} focused on turning business data into clear reporting, dashboards and practical recommendations. My strengths include ${roleKeywords(data.targetRole).slice(0, 6).join(', ')}. I enjoy solving business problems, cleaning messy datasets and communicating insights in a simple way for stakeholders.\n\nCurrent focus: building a portfolio of practical analytics projects and applying for ${data.targetRole} opportunities in the UK.`,
  };
}

function generateRecruiterMessage(data: ResumeData) {
  return `Hi, I noticed your team may be hiring for ${data.targetRole} roles. I have practical experience with ${roleKeywords(data.targetRole).slice(0, 4).join(', ')} and a portfolio showing dashboards, reporting and business analysis work. I would be grateful if you could consider my profile or point me towards suitable openings. Thank you.`;
}

function generateFollowUp(data: ResumeData) {
  return `Dear Hiring Manager,\n\nI hope you are well. I recently applied for the ${data.targetRole} role and wanted to politely follow up on my application. I remain very interested in the opportunity and believe my experience with ${roleKeywords(data.targetRole).slice(0, 4).join(', ')} would allow me to contribute effectively.\n\nThank you for your time and consideration.\n\nKind regards,\n${data.personal.fullName}`;
}

export default function Home() {
  const [tab, setTab] = useState<Tab>('start');
  const [data, setData] = useState<ResumeData>(defaultResume);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [jd, setJd] = useState('');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('classic');
  const [shareLink, setShareLink] = useState('');
  const [notice, setNotice] = useState('');
  const importRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('uk-cv-builder-state');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.data) setData(parsed.data);
        if (parsed.settings) setSettings(parsed.settings);
        if (parsed.jd) setJd(parsed.jd);
        if (parsed.jobs) setJobs(parsed.jobs);
      }
      const params = new URLSearchParams(window.location.search);
      const shared = params.get('share');
      if (shared) {
        const decoded = JSON.parse(decodeURIComponent(atob(shared)));
        if (decoded.data) setData(decoded.data);
        if (decoded.settings) setSettings(decoded.settings);
        setTab('content');
      }
    } catch {
      // ignore broken local data
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('uk-cv-builder-state', JSON.stringify({ data, settings, jd, jobs }));
  }, [data, settings, jd, jobs]);

  const ats = useMemo(() => calculateATS(data, settings, jd), [data, settings, jd]);
  const linkedIn = useMemo(() => generateLinkedIn(data), [data]);
  const coverLetter = useMemo(() => generateCoverLetter(data, jd), [data, jd]);
  const recruiterMessage = useMemo(() => generateRecruiterMessage(data), [data]);
  const followUp = useMemo(() => generateFollowUp(data), [data]);

  const updatePersonal = <K extends keyof Personal>(key: K, value: Personal[K]) => {
    setData((prev) => ({ ...prev, personal: { ...prev.personal, [key]: value } }));
  };

  const updateSettings = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const applyTemplate = (id: TemplateId) => {
    setSettings((prev) => ({ ...prev, template: id, showPhoto: id === 'mercury' ? true : prev.showPhoto }));
    setTab('content');
  };

  const addExperience = () => {
    setData((prev) => ({
      ...prev,
      experiences: [
        ...prev.experiences,
        { id: uid(), role: 'New Role', company: 'Company Name', location: 'City, Country', start: '2024-01', end: 'Present', current: true, bullets: ['Describe your responsibility and impact.'] },
      ],
    }));
  };

  const addProject = () => {
    setData((prev) => ({
      ...prev,
      projects: [...prev.projects, { id: uid(), name: 'New Project', tools: 'Excel, Power BI, SQL', link: '', bullets: ['Describe the problem, method and result.'] }],
    }));
  };

  const addEducation = () => {
    setData((prev) => ({
      ...prev,
      education: [...prev.education, { id: uid(), degree: 'Degree / Certificate', school: 'Institution', location: 'City', start: '2023', end: '2024' }],
    }));
  };

  const updateExperience = (id: string, patch: Partial<Experience>) => {
    setData((prev) => ({ ...prev, experiences: prev.experiences.map((exp) => (exp.id === id ? { ...exp, ...patch } : exp)) }));
  };

  const updateProject = (id: string, patch: Partial<Project>) => {
    setData((prev) => ({ ...prev, projects: prev.projects.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  };

  const updateEducation = (id: string, patch: Partial<Education>) => {
    setData((prev) => ({ ...prev, education: prev.education.map((e) => (e.id === id ? { ...e, ...patch } : e)) }));
  };

  const removeArrayItem = (key: 'experiences' | 'projects' | 'education', id: string) => {
    setData((prev) => ({ ...prev, [key]: (prev[key] as Array<{ id: string }>).filter((item) => item.id !== id) } as ResumeData));
  };

  const updateSimpleList = (key: 'skills' | 'certifications' | 'languages' | 'interests', value: string) => {
    setData((prev) => ({ ...prev, [key]: value.split(',').map((x) => x.trim()).filter(Boolean) }));
  };

  const handlePhoto = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => updatePersonal('photo', String(reader.result));
    reader.readAsDataURL(file);
  };

  const parseResumeText = (text: string) => {
    const email = text.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0] || data.personal.email;
    const phone = text.match(/(?:\+?\d[\d\s().-]{7,}\d)/)?.[0] || data.personal.phone;
    const lines = text.split(/\n+/).map((l) => l.trim()).filter(Boolean);
    const name = lines.find((l) => l.length < 45 && !l.includes('@') && !/resume|cv|curriculum/i.test(l)) || data.personal.fullName;
    const skillsLine = lines.find((l) => /skills|tools|technologies/i.test(l));
    const skills = skillsLine ? skillsLine.replace(/skills|tools|technologies|:/gi, '').split(/,|\||•/).map((s) => s.trim()).filter(Boolean) : data.skills;
    const summary = lines.slice(1, 5).join(' ').slice(0, 600) || data.summary;
    setData((prev) => ({
      ...prev,
      personal: { ...prev.personal, fullName: name, email, phone },
      skills,
      summary,
    }));
    setNotice('Resume text imported. Please review extracted fields.');
  };

  const handleImportFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const raw = String(reader.result || '');
      try {
        const parsed = JSON.parse(raw);
        if (parsed.data) setData(parsed.data);
        if (parsed.settings) setSettings(parsed.settings);
        setNotice('JSON resume imported successfully.');
      } catch {
        parseResumeText(raw);
      }
    };
    reader.readAsText(file);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify({ data, settings, jd, jobs }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${data.personal.fullName || 'resume'}-cv-builder.json`.replace(/\s+/g, '-').toLowerCase();
    a.click();
    URL.revokeObjectURL(url);
  };

  const makeShareLink = async () => {
    const payload = btoa(encodeURIComponent(JSON.stringify({ data, settings })));
    const url = `${window.location.origin}${window.location.pathname}?share=${payload}`;
    setShareLink(url);
    try {
      await navigator.clipboard.writeText(url);
      setNotice('Share link copied. For large resumes, use JSON export if the URL becomes too long.');
    } catch {
      setNotice('Share link created. Copy it manually from the box.');
    }
  };

  const improveAllBullets = () => {
    setData((prev) => ({
      ...prev,
      experiences: prev.experiences.map((e) => ({ ...e, bullets: e.bullets.map((b) => improveBullet(b, prev.targetRole)) })),
      projects: prev.projects.map((p) => ({ ...p, bullets: p.bullets.map((b) => improveBullet(b, prev.targetRole)) })),
      summary: generateSummary(prev),
    }));
    setNotice('Summary and bullets improved using role-specific rules.');
  };

  const addJob = () => {
    setJobs((prev) => [
      { id: uid(), company: 'New Company', role: data.targetRole, source: 'LinkedIn', status: 'Saved', dueDate: '', notes: 'Paste job link or next action here.', score: ats.score },
      ...prev,
    ]);
  };

  const updateJob = (id: string, patch: Partial<Job>) => {
    setJobs((prev) => prev.map((j) => (j.id === id ? { ...j, ...patch } : j)));
  };

  const copyText = async (text: string, message = 'Copied') => {
    try {
      await navigator.clipboard.writeText(text);
      setNotice(message);
    } catch {
      setNotice('Copy failed. Select and copy the text manually.');
    }
  };

  return (
    <main className="min-h-screen">
      <TopBar tab={tab} setTab={setTab} onPrint={() => window.print()} exportJson={exportJson} />
      {notice && <Toast message={notice} onClose={() => setNotice('')} />}

      <div className="mx-auto max-w-[1680px] px-4 py-6 md:px-8">
        {tab === 'start' && (
          <StartScreen
            data={data}
            setData={setData}
            selectedTemplate={selectedTemplate}
            setSelectedTemplate={setSelectedTemplate}
            applyTemplate={applyTemplate}
            setTab={setTab}
          />
        )}

        {tab === 'content' && (
          <BuilderLayout
            left={<ContentEditor data={data} setData={setData} updatePersonal={updatePersonal} updateSimpleList={updateSimpleList} handlePhoto={handlePhoto} addExperience={addExperience} addProject={addProject} addEducation={addEducation} updateExperience={updateExperience} updateProject={updateProject} updateEducation={updateEducation} removeArrayItem={removeArrayItem} />}
            right={<ResumePreview data={data} settings={settings} />}
          />
        )}

        {tab === 'customize' && (
          <BuilderLayout
            left={<CustomizePanel settings={settings} updateSettings={updateSettings} setSettings={setSettings} />}
            right={<ResumePreview data={data} settings={settings} />}
          />
        )}

        {tab === 'ats' && (
          <BuilderLayout
            left={<ATSPanel data={data} setData={setData} settings={settings} jd={jd} setJd={setJd} ats={ats} improveAllBullets={improveAllBullets} />}
            right={<ResumePreview data={data} settings={settings} />}
          />
        )}

        {tab === 'kit' && (
          <BuilderLayout
            left={<CareerKit data={data} coverLetter={coverLetter} linkedIn={linkedIn} recruiterMessage={recruiterMessage} followUp={followUp} questions={ats.interviewQuestions} copyText={copyText} />}
            right={<ResumePreview data={data} settings={settings} />}
          />
        )}

        {tab === 'tracker' && <JobTracker jobs={jobs} addJob={addJob} updateJob={updateJob} setJobs={setJobs} />}

        {tab === 'export' && (
          <ExportPanel importRef={importRef} handleImportFile={handleImportFile} exportJson={exportJson} makeShareLink={makeShareLink} shareLink={shareLink} reset={() => { setData(clone(defaultResume)); setSettings(clone(defaultSettings)); setJd(''); setJobs([]); }} />
        )}
      </div>

      <div id="resume-print" className="print-only">
        <ResumePreview data={data} settings={settings} printMode />
      </div>
    </main>
  );
}

function TopBar({ tab, setTab, onPrint, exportJson }: { tab: Tab; setTab: (tab: Tab) => void; onPrint: () => void; exportJson: () => void }) {
  const tabs: { id: Tab; label: string; icon: string }[] = [
    { id: 'start', label: 'Overview', icon: '▦' },
    { id: 'content', label: 'Content', icon: '▣' },
    { id: 'customize', label: 'Customize', icon: '✣' },
    { id: 'ats', label: 'ATS & Tailor', icon: '◎' },
    { id: 'kit', label: 'Career Kit', icon: '✉' },
    { id: 'tracker', label: 'Job Tracker', icon: '✓' },
    { id: 'export', label: 'Export', icon: '↗' },
  ];
  return (
    <header className="sticky top-0 z-30 border-b border-[#e7e0d8] bg-white/90 backdrop-blur no-print">
      <div className="mx-auto flex max-w-[1680px] items-center justify-between gap-4 px-4 py-3 md:px-8">
        <button onClick={() => setTab('start')} className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-hot to-orange-400 text-white shadow-soft">◆</span>
          <span className="text-xl font-black tracking-tight">BritCV</span>
        </button>
        <nav className="hidden flex-1 items-center justify-center gap-2 lg:flex">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)} className={cx('rounded-2xl px-4 py-2 text-sm font-semibold transition', tab === t.id ? 'bg-[#f5eef9] text-hot' : 'hover:bg-[#f5f1eb] text-[#2b2137]')}>
              <span className="mr-2">{t.icon}</span>{t.label}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <button onClick={exportJson} className="hidden rounded-xl border border-[#d9d3cb] px-4 py-2 text-sm font-semibold hover:bg-[#f8f6f2] md:block">Export JSON</button>
          <button onClick={onPrint} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white shadow-soft hover:opacity-95">Download PDF</button>
        </div>
      </div>
      <div className="flex gap-2 overflow-x-auto px-4 pb-3 lg:hidden">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)} className={cx('shrink-0 rounded-xl px-3 py-2 text-xs font-semibold', tab === t.id ? 'bg-[#f5eef9] text-hot' : 'bg-white text-[#2b2137]')}>{t.label}</button>
        ))}
      </div>
    </header>
  );
}

function Toast({ message, onClose }: { message: string; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 4200);
    return () => clearTimeout(timer);
  }, [onClose]);
  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-md rounded-2xl bg-brand px-5 py-4 text-sm font-semibold text-white shadow-soft no-print">
      {message}
      <button onClick={onClose} className="ml-4 rounded-lg bg-white/10 px-2">×</button>
    </div>
  );
}

function BuilderLayout({ left, right }: { left: React.ReactNode; right: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-6 xl:grid-cols-[minmax(520px,680px)_1fr]">
      <section className="space-y-5 no-print">{left}</section>
      <section className="sticky top-24 hidden h-[calc(100vh-120px)] overflow-auto rounded-[28px] bg-[#ebe7df] p-7 xl:block app-scrollbar">
        <div className="mx-auto w-fit">{right}</div>
      </section>
    </div>
  );
}

function StartScreen({ data, setData, selectedTemplate, setSelectedTemplate, applyTemplate, setTab }: { data: ResumeData; setData: React.Dispatch<React.SetStateAction<ResumeData>>; selectedTemplate: TemplateId; setSelectedTemplate: (id: TemplateId) => void; applyTemplate: (id: TemplateId) => void; setTab: (tab: Tab) => void }) {
  return (
    <div className="space-y-8 no-print">
      <section className="grid gap-6 rounded-[36px] bg-[#eee8df] p-6 md:grid-cols-[1.1fr_.9fr] md:p-10">
        <div>
          <p className="mb-4 inline-flex rounded-full bg-white px-4 py-2 text-sm font-bold text-hot">UK CV Builder + ATS Checker + Job Application Assistant</p>
          <h1 className="max-w-4xl text-4xl font-black leading-tight tracking-tight text-ink md:text-6xl">Build a UK-ready CV that is designed for interviews, not only for design.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-muted">Create a professional CV, check ATS score, tailor it to a job description, generate cover letters, optimise LinkedIn and track job applications in one place.</p>
          <div className="mt-8 grid max-w-3xl gap-4 md:grid-cols-3">
            <Select label="Target role" value={data.targetRole} onChange={(v) => setData((p) => ({ ...p, targetRole: v }))} options={Object.keys(roleBank)} />
            <Select label="Career mode" value={data.careerMode} onChange={(v) => setData((p) => ({ ...p, careerMode: v as CareerMode }))} options={['career-switcher', 'fresher', 'experienced', 'student']} />
            <div className="flex items-end"><button onClick={() => setTab('content')} className="w-full rounded-2xl bg-brand px-5 py-4 font-bold text-white shadow-soft">Start building</button></div>
          </div>
        </div>
        <div className="rounded-[28px] bg-white p-6 shadow-soft">
          <h2 className="text-xl font-black">Pain points solved</h2>
          <div className="mt-4 grid gap-3">
            {['No hidden PDF paywall', 'ATS score before applying', 'UK CV format checklist', 'JD-based keyword matching', 'Career-switcher bullet rewrite', 'Cover letter + recruiter message'].map((x) => (
              <div key={x} className="flex items-center gap-3 rounded-2xl bg-[#faf8f5] p-4 text-sm font-semibold"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#f7e9f1] text-hot">✓</span>{x}</div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-3xl font-black">Choose your template</h2>
            <p className="text-muted">You can switch design later without losing content.</p>
          </div>
          <button onClick={() => setTab('export')} className="rounded-2xl border border-brand px-5 py-3 font-bold text-brand">Import existing resume</button>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {templates.map((t) => (
            <button key={t.id} onClick={() => setSelectedTemplate(t.id)} className={cx('group rounded-[28px] border bg-white p-4 text-left shadow-soft transition hover:-translate-y-1', selectedTemplate === t.id ? 'border-hot ring-4 ring-hot/10' : 'border-transparent')}>
              <div className="h-[420px] overflow-hidden rounded-2xl bg-[#f3f1ed] p-3">
                <div className="origin-top scale-[.45]">
                  <ResumePreview data={data} settings={{ ...defaultSettings, template: t.id, accent: t.id === 'atlantic' ? '#153447' : defaultSettings.accent, showPhoto: t.id === 'mercury' }} />
                </div>
              </div>
              <div className="mt-4 flex items-start justify-between gap-3">
                <div>
                  <p className="font-black uppercase tracking-wide">{t.name}</p>
                  <p className="mt-1 text-sm text-muted">{t.description}</p>
                </div>
                <span className="rounded-full bg-[#f7e9f1] px-3 py-1 text-xs font-bold text-hot">{t.tag}</span>
              </div>
              <button onClick={(e) => { e.stopPropagation(); applyTemplate(t.id); }} className="mt-4 w-full rounded-2xl bg-brand px-4 py-3 font-bold text-white opacity-95 transition group-hover:opacity-100">Use this template</button>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

function ContentEditor(props: {
  data: ResumeData;
  setData: React.Dispatch<React.SetStateAction<ResumeData>>;
  updatePersonal: <K extends keyof Personal>(key: K, value: Personal[K]) => void;
  updateSimpleList: (key: 'skills' | 'certifications' | 'languages' | 'interests', value: string) => void;
  handlePhoto: (event: ChangeEvent<HTMLInputElement>) => void;
  addExperience: () => void;
  addProject: () => void;
  addEducation: () => void;
  updateExperience: (id: string, patch: Partial<Experience>) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  updateEducation: (id: string, patch: Partial<Education>) => void;
  removeArrayItem: (key: 'experiences' | 'projects' | 'education', id: string) => void;
}) {
  const { data, setData, updatePersonal, updateSimpleList, handlePhoto, addExperience, addProject, addEducation, updateExperience, updateProject, updateEducation, removeArrayItem } = props;
  return (
    <>
      <Panel title="Edit Personal Details" tip="Use UK-friendly contact details. Avoid full address, DOB and photo unless the role requires it.">
        <div className="grid gap-4 md:grid-cols-2">
          <Input label="Full name" value={data.personal.fullName} onChange={(v) => updatePersonal('fullName', v)} />
          <Input label="Professional title" value={data.personal.title} onChange={(v) => updatePersonal('title', v)} />
          <Input label="Email" value={data.personal.email} onChange={(v) => updatePersonal('email', v)} />
          <Input label="Phone" value={data.personal.phone} onChange={(v) => updatePersonal('phone', v)} />
          <Input label="Location" value={data.personal.location} onChange={(v) => updatePersonal('location', v)} />
          <Input label="LinkedIn" value={data.personal.linkedin} onChange={(v) => updatePersonal('linkedin', v)} />
          <Input label="Website / GitHub" value={data.personal.website} onChange={(v) => updatePersonal('website', v)} />
          <Input label="Right to work / Visa" value={data.personal.visa} onChange={(v) => updatePersonal('visa', v)} />
          <Input label="Availability" value={data.personal.availability} onChange={(v) => updatePersonal('availability', v)} />
          <Input label="Nationality (usually avoid in UK CV)" value={data.personal.nationality} onChange={(v) => updatePersonal('nationality', v)} />
        </div>
        <div className="mt-4 rounded-2xl border border-dashed border-[#d8d0c8] p-4">
          <label className="text-sm font-bold">Photo upload</label>
          <input type="file" accept="image/*" onChange={handlePhoto} className="mt-2 block w-full text-sm" />
        </div>
      </Panel>

      <Panel title="Professional Summary" tip="Keep it specific to the target role and mention tools + business impact.">
        <Textarea value={data.summary} onChange={(v) => setData((p) => ({ ...p, summary: v }))} rows={6} />
      </Panel>

      <Panel title="Skills" tip="Comma-separated. Add hard skills from the job description.">
        <Textarea value={data.skills.join(', ')} onChange={(v) => updateSimpleList('skills', v)} rows={4} />
      </Panel>

      <Panel title="Experience" action={<button onClick={addExperience} className="rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white">Add role</button>}>
        <div className="space-y-5">
          {data.experiences.map((exp) => (
            <div key={exp.id} className="rounded-2xl border border-[#eee6df] bg-[#fbfaf7] p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <Input label="Role" value={exp.role} onChange={(v) => updateExperience(exp.id, { role: v })} />
                <Input label="Company" value={exp.company} onChange={(v) => updateExperience(exp.id, { company: v })} />
                <Input label="Location" value={exp.location} onChange={(v) => updateExperience(exp.id, { location: v })} />
                <Input label="Start" value={exp.start} onChange={(v) => updateExperience(exp.id, { start: v })} placeholder="2022-01" />
                <Input label="End" value={exp.end} onChange={(v) => updateExperience(exp.id, { end: v })} placeholder="Present" />
              </div>
              <Textarea label="Bullets, one per line" value={exp.bullets.join('\n')} onChange={(v) => updateExperience(exp.id, { bullets: v.split('\n').filter(Boolean) })} rows={5} />
              <div className="mt-3 flex justify-end"><button onClick={() => removeArrayItem('experiences', exp.id)} className="text-sm font-bold text-red-600">Remove</button></div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Projects" action={<button onClick={addProject} className="rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white">Add project</button>} tip="Projects are extremely important for freshers and career switchers.">
        <div className="space-y-5">
          {data.projects.map((project) => (
            <div key={project.id} className="rounded-2xl border border-[#eee6df] bg-[#fbfaf7] p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <Input label="Project name" value={project.name} onChange={(v) => updateProject(project.id, { name: v })} />
                <Input label="Tools" value={project.tools} onChange={(v) => updateProject(project.id, { tools: v })} />
                <Input label="Link" value={project.link} onChange={(v) => updateProject(project.id, { link: v })} />
              </div>
              <Textarea label="Bullets, one per line" value={project.bullets.join('\n')} onChange={(v) => updateProject(project.id, { bullets: v.split('\n').filter(Boolean) })} rows={4} />
              <div className="mt-3 flex justify-end"><button onClick={() => removeArrayItem('projects', project.id)} className="text-sm font-bold text-red-600">Remove</button></div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Education" action={<button onClick={addEducation} className="rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white">Add education</button>}>
        <div className="space-y-5">
          {data.education.map((edu) => (
            <div key={edu.id} className="rounded-2xl border border-[#eee6df] bg-[#fbfaf7] p-4">
              <div className="grid gap-3 md:grid-cols-2">
                <Input label="Degree" value={edu.degree} onChange={(v) => updateEducation(edu.id, { degree: v })} />
                <Input label="School" value={edu.school} onChange={(v) => updateEducation(edu.id, { school: v })} />
                <Input label="Location" value={edu.location} onChange={(v) => updateEducation(edu.id, { location: v })} />
                <Input label="Start" value={edu.start} onChange={(v) => updateEducation(edu.id, { start: v })} />
                <Input label="End" value={edu.end} onChange={(v) => updateEducation(edu.id, { end: v })} />
              </div>
              <div className="mt-3 flex justify-end"><button onClick={() => removeArrayItem('education', edu.id)} className="text-sm font-bold text-red-600">Remove</button></div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Extra Sections">
        <Textarea label="Certifications, comma-separated" value={data.certifications.join(', ')} onChange={(v) => updateSimpleList('certifications', v)} rows={3} />
        <Textarea label="Languages, comma-separated" value={data.languages.join(', ')} onChange={(v) => updateSimpleList('languages', v)} rows={3} />
        <Textarea label="Interests, comma-separated" value={data.interests.join(', ')} onChange={(v) => updateSimpleList('interests', v)} rows={3} />
      </Panel>
    </>
  );
}

function CustomizePanel({ settings, updateSettings, setSettings }: { settings: Settings; updateSettings: <K extends keyof Settings>(key: K, value: Settings[K]) => void; setSettings: React.Dispatch<React.SetStateAction<Settings>> }) {
  const moveSection = (key: SectionKey, dir: -1 | 1) => {
    setSettings((prev) => {
      const arr = [...prev.sectionOrder];
      const i = arr.indexOf(key);
      const j = i + dir;
      if (j < 0 || j >= arr.length) return prev;
      [arr[i], arr[j]] = [arr[j], arr[i]];
      return { ...prev, sectionOrder: arr };
    });
  };
  return (
    <>
      <Panel title="Document Settings">
        <div className="grid gap-4 md:grid-cols-2">
          <Select label="Language" value={settings.language} onChange={(v) => updateSettings('language', v)} options={['English (UK)', 'English (US)', 'English (India)']} />
          <Select label="Date format" value={settings.dateFormat} onChange={(v) => updateSettings('dateFormat', v as Settings['dateFormat'])} options={['DD/MM/YYYY', 'MMM YYYY', 'YYYY']} />
          <Select label="Page format" value={settings.pageFormat} onChange={(v) => updateSettings('pageFormat', v as PageFormat)} options={['A4', 'US Letter']} />
          <Select label="Template" value={settings.template} onChange={(v) => updateSettings('template', v as TemplateId)} options={templates.map((t) => t.id)} />
        </div>
      </Panel>

      <Panel title="Design Templates">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          {templates.map((t) => <button key={t.id} onClick={() => updateSettings('template', t.id)} className={cx('rounded-2xl border p-4 text-left font-bold capitalize', settings.template === t.id ? 'border-hot bg-[#fff4fa] text-hot' : 'border-[#e4ddd5] bg-white')}>{t.name}</button>)}
        </div>
      </Panel>

      <Panel title="Layout & Typography">
        <div className="grid gap-4 md:grid-cols-2">
          <Select label="Font" value={settings.font} onChange={(v) => updateSettings('font', v as FontKey)} options={['inter', 'serif', 'mono', 'system']} />
          <Input label="Font size" type="number" value={String(settings.fontSize)} onChange={(v) => updateSettings('fontSize', Number(v))} />
          <Input label="Spacing" type="number" value={String(settings.spacing)} onChange={(v) => updateSettings('spacing', Number(v))} />
          <Input label="Accent colour" type="color" value={settings.accent} onChange={(v) => updateSettings('accent', v)} />
          <Select label="Heading style" value={settings.headingStyle} onChange={(v) => updateSettings('headingStyle', v as Settings['headingStyle'])} options={['line', 'pill', 'bar', 'plain']} />
          <Select label="Heading case" value={settings.headingCase} onChange={(v) => updateSettings('headingCase', v as Settings['headingCase'])} options={['uppercase', 'capitalize']} />
          <Select label="List style" value={settings.listStyle} onChange={(v) => updateSettings('listStyle', v as Settings['listStyle'])} options={['bullet', 'hyphen']} />
          <Select label="Photo shape" value={settings.photoShape} onChange={(v) => updateSettings('photoShape', v as Settings['photoShape'])} options={['circle', 'rounded', 'square']} />
        </div>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <Toggle label="Show icons" checked={settings.showIcons} onChange={(v) => updateSettings('showIcons', v)} />
          <Toggle label="Show photo" checked={settings.showPhoto} onChange={(v) => updateSettings('showPhoto', v)} />
        </div>
      </Panel>

      <Panel title="Section Order" tip="Move the most powerful section higher. Freshers should usually push projects above education.">
        <div className="space-y-2">
          {settings.sectionOrder.map((key) => (
            <div key={key} className="flex items-center justify-between rounded-2xl bg-[#faf8f5] p-3">
              <span className="font-bold">{sectionLabels[key]}</span>
              <div className="flex gap-2"><button onClick={() => moveSection(key, -1)} className="rounded-lg border px-3 py-1">↑</button><button onClick={() => moveSection(key, 1)} className="rounded-lg border px-3 py-1">↓</button></div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Footer">
        <Input label="Footer text" value={settings.footer} onChange={(v) => updateSettings('footer', v)} />
      </Panel>
    </>
  );
}

function ATSPanel({ data, setData, settings, jd, setJd, ats, improveAllBullets }: { data: ResumeData; setData: React.Dispatch<React.SetStateAction<ResumeData>>; settings: Settings; jd: string; setJd: (jd: string) => void; ats: ATSResult; improveAllBullets: () => void }) {
  return (
    <>
      <Panel title="ATS Resume Health" tip="This is a practical heuristic score. Real ATS systems differ, but these checks are useful before applying.">
        <div className="grid gap-5 md:grid-cols-[180px_1fr]">
          <ScoreCircle score={ats.score} />
          <div className="space-y-3">
            {Object.entries(ats.sectionScore).map(([k, v]) => (
              <div key={k}>
                <div className="mb-1 flex justify-between text-sm font-bold"><span>{k}</span><span>{v}%</span></div>
                <div className="h-2 rounded-full bg-[#eee8df]"><div className="h-2 rounded-full bg-gradient-to-r from-hot to-orange-400" style={{ width: `${v}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <button onClick={() => setData((p) => ({ ...p, summary: generateSummary(p) }))} className="rounded-2xl bg-brand px-4 py-3 font-bold text-white">Generate better summary</button>
          <button onClick={improveAllBullets} className="rounded-2xl border border-brand px-4 py-3 font-bold text-brand">Improve all bullets</button>
        </div>
      </Panel>

      <Panel title="Paste Job Description" tip="The tool extracts likely keywords and compares them with your CV.">
        <Textarea value={jd} onChange={setJd} rows={9} placeholder="Paste a target job description here..." />
      </Panel>

      <Panel title="Keyword Match">
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <h3 className="mb-3 font-black text-green-700">Matched</h3>
            <ChipList items={ats.matched.slice(0, 30)} empty="No matches yet." />
          </div>
          <div>
            <h3 className="mb-3 font-black text-red-700">Missing / weak</h3>
            <ChipList items={ats.missing} empty="No missing keywords." tone="red" />
          </div>
        </div>
      </Panel>

      <Panel title="UK CV Checklist">
        <div className="space-y-3">
          {ats.checklist.map((item) => (
            <div key={item.label} className="rounded-2xl bg-[#faf8f5] p-4">
              <div className="flex items-start gap-3"><span className={cx('mt-1 grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold text-white', item.ok ? 'bg-green-600' : 'bg-red-600')}>{item.ok ? '✓' : '!'}</span><div><p className="font-bold">{item.label}</p><p className="text-sm text-muted">{item.fix}</p></div></div>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Improvement Suggestions">
        <ul className="space-y-3">
          {ats.suggestions.map((s) => <li key={s} className="rounded-2xl bg-[#faf8f5] p-4 text-sm font-semibold text-[#42384a]">{s}</li>)}
        </ul>
      </Panel>
    </>
  );
}

function CareerKit({ data, coverLetter, linkedIn, recruiterMessage, followUp, questions, copyText }: { data: ResumeData; coverLetter: string; linkedIn: { headline: string; about: string }; recruiterMessage: string; followUp: string; questions: string[]; copyText: (text: string, message?: string) => void }) {
  return (
    <>
      <Panel title="Application Kit" tip="Generated from your CV and target role. Edit before sending.">
        <div className="grid gap-3 md:grid-cols-2">
          <CopyCard title="Cover Letter" text={coverLetter} onCopy={copyText} />
          <CopyCard title="Recruiter LinkedIn Message" text={recruiterMessage} onCopy={copyText} />
          <CopyCard title="Follow-up Email" text={followUp} onCopy={copyText} />
          <CopyCard title="LinkedIn Headline" text={linkedIn.headline} onCopy={copyText} />
        </div>
      </Panel>
      <Panel title="LinkedIn About Section">
        <Textarea value={linkedIn.about} onChange={() => undefined} rows={7} />
        <button onClick={() => copyText(linkedIn.about, 'LinkedIn about copied')} className="mt-3 rounded-2xl bg-brand px-4 py-3 font-bold text-white">Copy LinkedIn About</button>
      </Panel>
      <Panel title="Interview Preparation Questions">
        <ol className="list-decimal space-y-3 pl-5">
          {questions.map((q) => <li key={q} className="font-semibold text-[#42384a]">{q}</li>)}
        </ol>
      </Panel>
      <Panel title="Portfolio Suggestions">
        <div className="grid gap-3">
          {['One Excel KPI tracker with a clean dashboard', 'One Power BI executive dashboard with star schema', 'One SQL case study using joins, CTEs and window functions', 'One Python data-cleaning automation project', `One project specifically aligned to ${data.targetRole}`].map((x) => (
            <div key={x} className="rounded-2xl bg-[#faf8f5] p-4 font-semibold">{x}</div>
          ))}
        </div>
      </Panel>
    </>
  );
}

function JobTracker({ jobs, addJob, updateJob, setJobs }: { jobs: Job[]; addJob: () => void; updateJob: (id: string, patch: Partial<Job>) => void; setJobs: React.Dispatch<React.SetStateAction<Job[]>> }) {
  const counts = jobs.reduce<Record<string, number>>((acc, j) => ({ ...acc, [j.status]: (acc[j.status] || 0) + 1 }), {});
  return (
    <div className="space-y-6 no-print">
      <section className="rounded-[32px] bg-white p-6 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div><h1 className="text-3xl font-black">Job Tracker</h1><p className="text-muted">Track applications, follow-ups, score and next actions.</p></div>
          <button onClick={addJob} className="rounded-2xl bg-brand px-5 py-3 font-bold text-white">Add job</button>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-5">
          {['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'].map((s) => <div key={s} className="rounded-2xl bg-[#faf8f5] p-4"><p className="text-sm font-bold text-muted">{s}</p><p className="text-3xl font-black">{counts[s] || 0}</p></div>)}
        </div>
      </section>
      <section className="overflow-x-auto rounded-[32px] bg-white p-4 shadow-soft">
        <table className="min-w-[1050px] w-full border-separate border-spacing-y-3 text-sm">
          <thead className="text-left text-muted"><tr><th className="px-3">Company</th><th>Role</th><th>Source</th><th>Status</th><th>Follow-up</th><th>Score</th><th>Notes</th><th></th></tr></thead>
          <tbody>
            {jobs.map((j) => (
              <tr key={j.id} className="rounded-2xl bg-[#faf8f5]">
                <td className="rounded-l-2xl p-3"><input className="w-full bg-transparent font-bold outline-none" value={j.company} onChange={(e) => updateJob(j.id, { company: e.target.value })} /></td>
                <td><input className="w-full bg-transparent outline-none" value={j.role} onChange={(e) => updateJob(j.id, { role: e.target.value })} /></td>
                <td><input className="w-full bg-transparent outline-none" value={j.source} onChange={(e) => updateJob(j.id, { source: e.target.value })} /></td>
                <td><select className="rounded-xl border bg-white px-3 py-2" value={j.status} onChange={(e) => updateJob(j.id, { status: e.target.value as Job['status'] })}>{['Saved', 'Applied', 'Interview', 'Offer', 'Rejected'].map((s) => <option key={s}>{s}</option>)}</select></td>
                <td><input type="date" className="rounded-xl border bg-white px-3 py-2" value={j.dueDate} onChange={(e) => updateJob(j.id, { dueDate: e.target.value })} /></td>
                <td><input type="number" className="w-20 rounded-xl border bg-white px-3 py-2" value={j.score} onChange={(e) => updateJob(j.id, { score: Number(e.target.value) })} /></td>
                <td><input className="w-full bg-transparent outline-none" value={j.notes} onChange={(e) => updateJob(j.id, { notes: e.target.value })} /></td>
                <td className="rounded-r-2xl p-3"><button onClick={() => setJobs((prev) => prev.filter((x) => x.id !== j.id))} className="font-bold text-red-600">Remove</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {!jobs.length && <div className="p-10 text-center text-muted">No jobs yet. Add your first target job.</div>}
      </section>
    </div>
  );
}

function ExportPanel({ importRef, handleImportFile, exportJson, makeShareLink, shareLink, reset }: { importRef: React.RefObject<HTMLInputElement>; handleImportFile: (event: ChangeEvent<HTMLInputElement>) => void; exportJson: () => void; makeShareLink: () => void; shareLink: string; reset: () => void }) {
  return (
    <div className="grid gap-6 lg:grid-cols-2 no-print">
      <Panel title="Import Existing Resume">
        <p className="mb-4 text-muted">Upload a JSON export from this app or a TXT resume. PDF/DOCX parsing needs a backend parser in production; this frontend MVP supports JSON/TXT directly.</p>
        <input ref={importRef} type="file" accept=".json,.txt,.md" onChange={handleImportFile} className="hidden" />
        <button onClick={() => importRef.current?.click()} className="rounded-2xl bg-brand px-5 py-3 font-bold text-white">Choose file</button>
      </Panel>
      <Panel title="Export & Share">
        <div className="flex flex-wrap gap-3">
          <button onClick={exportJson} className="rounded-2xl bg-brand px-5 py-3 font-bold text-white">Download JSON backup</button>
          <button onClick={makeShareLink} className="rounded-2xl border border-brand px-5 py-3 font-bold text-brand">Create share link</button>
          <button onClick={() => window.print()} className="rounded-2xl border border-brand px-5 py-3 font-bold text-brand">Print / Save PDF</button>
          <button onClick={reset} className="rounded-2xl border border-red-300 px-5 py-3 font-bold text-red-600">Reset demo</button>
        </div>
        {shareLink && <textarea className="mt-4 h-32 w-full rounded-2xl border border-[#e2dbd3] p-4 text-xs" value={shareLink} readOnly />}
      </Panel>
      <Panel title="Production Backend Notes">
        <ul className="list-disc space-y-2 pl-5 text-sm text-muted">
          <li>Add authentication and database tables for users, resumes, jobs and analytics.</li>
          <li>Add server-side PDF rendering using Playwright/Puppeteer for one-click PDF download.</li>
          <li>Add PDF/DOCX parsing using a backend parser and file storage.</li>
          <li>Connect AI tools to OpenAI or another LLM provider through secure API routes.</li>
          <li>Add Stripe/Razorpay plans for premium ATS, unlimited AI, DOCX export and human review.</li>
        </ul>
      </Panel>
    </div>
  );
}

function Panel({ title, tip, action, children }: { title: string; tip?: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="rounded-[28px] bg-white p-6 shadow-soft">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div><h2 className="text-2xl font-black tracking-tight">{title}</h2>{tip && <p className="mt-1 text-sm leading-6 text-muted">{tip}</p>}</div>
        {action}
      </div>
      {children}
    </section>
  );
}

function Input({ label, value, onChange, placeholder, type = 'text' }: { label: string; value: string; onChange: (value: string) => void; placeholder?: string; type?: string }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black">{label}</span>
      <input type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="w-full rounded-2xl border border-transparent bg-[#f3f1f4] px-4 py-3 outline-none transition focus:border-hot focus:bg-white" />
    </label>
  );
}

function Textarea({ label, value, onChange, rows = 4, placeholder }: { label?: string; value: string; onChange: (value: string) => void; rows?: number; placeholder?: string }) {
  return (
    <label className="mt-4 block first:mt-0">
      {label && <span className="mb-2 block text-sm font-black">{label}</span>}
      <textarea value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} rows={rows} className="w-full rounded-2xl border border-transparent bg-[#f3f1f4] px-4 py-3 outline-none transition focus:border-hot focus:bg-white" />
    </label>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (value: string) => void; options: string[] }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-black">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-2xl border border-[#e2dbd3] bg-white px-4 py-3 outline-none focus:border-hot">
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <button onClick={() => onChange(!checked)} className={cx('flex items-center justify-between rounded-2xl border p-4 font-bold', checked ? 'border-hot bg-[#fff4fa] text-hot' : 'border-[#e2dbd3] bg-white')}>
      {label}<span className={cx('ml-4 h-6 w-11 rounded-full p-1 transition', checked ? 'bg-hot' : 'bg-[#d8d0c8]')}><span className={cx('block h-4 w-4 rounded-full bg-white transition', checked && 'translate-x-5')} /></span>
    </button>
  );
}

function ScoreCircle({ score }: { score: number }) {
  const good = score >= 80;
  const mid = score >= 65;
  return (
    <div className="grid place-items-center rounded-[28px] bg-[#faf8f5] p-6 text-center">
      <div className={cx('grid h-32 w-32 place-items-center rounded-full border-[10px]', good ? 'border-green-500' : mid ? 'border-orange-400' : 'border-red-500')}>
        <div><p className="text-4xl font-black">{score}</p><p className="text-xs font-black uppercase text-muted">ATS Score</p></div>
      </div>
      <p className="mt-3 text-sm font-bold text-muted">{good ? 'Strong' : mid ? 'Needs tuning' : 'Needs work'}</p>
    </div>
  );
}

function ChipList({ items, empty, tone = 'green' }: { items: string[]; empty: string; tone?: 'green' | 'red' }) {
  if (!items.length) return <p className="text-sm text-muted">{empty}</p>;
  return <div className="flex flex-wrap gap-2">{items.map((item) => <span key={item} className={cx('rounded-full px-3 py-1 text-xs font-bold', tone === 'red' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700')}>{item}</span>)}</div>;
}

function CopyCard({ title, text, onCopy }: { title: string; text: string; onCopy: (text: string, message?: string) => void }) {
  return (
    <div className="rounded-2xl bg-[#faf8f5] p-4">
      <div className="mb-2 flex items-center justify-between gap-3"><h3 className="font-black">{title}</h3><button onClick={() => onCopy(text, `${title} copied`)} className="rounded-xl bg-white px-3 py-2 text-xs font-bold">Copy</button></div>
      <p className="max-h-36 overflow-auto whitespace-pre-line text-sm leading-6 text-muted app-scrollbar">{text}</p>
    </div>
  );
}

function ResumePreview({ data, settings, printMode = false }: { data: ResumeData; settings: Settings; printMode?: boolean }) {
  const baseClass = cx('resume-page', settings.pageFormat === 'A4' ? 'a4' : 'letter', `resume-font-${settings.font}`);
  const style = { fontSize: `${settings.fontSize}px`, '--accent': settings.accent, lineHeight: 1.25 + settings.spacing * 0.06 } as React.CSSProperties;
  return (
    <article className={cx(baseClass, !printMode && 'scale-[.72] 2xl:scale-[.78]')} style={style}>
      {settings.template === 'atlantic' ? <AtlanticTemplate data={data} settings={settings} /> : settings.template === 'mercury' ? <MercuryTemplate data={data} settings={settings} /> : settings.template === 'minimal' ? <MinimalTemplate data={data} settings={settings} /> : settings.template === 'ats' ? <ATSTemplate data={data} settings={settings} /> : settings.template === 'portfolio' ? <PortfolioTemplate data={data} settings={settings} /> : <ClassicTemplate data={data} settings={settings} />}
    </article>
  );
}

function ContactLine({ data, settings, dark = false }: { data: ResumeData; settings: Settings; dark?: boolean }) {
  const icon = (x: string) => settings.showIcons ? `${x} ` : '';
  const items = [
    data.personal.location && `${icon('●')}${data.personal.location}`,
    data.personal.email && `${icon('✉')}${data.personal.email}`,
    data.personal.phone && `${icon('☎')}${data.personal.phone}`,
    data.personal.linkedin && `${icon('in')}${data.personal.linkedin}`,
    data.personal.website && `${icon('↗')}${data.personal.website}`,
    data.personal.visa,
    data.personal.availability,
  ].filter(Boolean);
  return <div className={cx('flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[.88em]', dark ? 'text-white/85' : 'text-gray-700')}>{items.map((i) => <span key={String(i)}>{i}</span>)}</div>;
}

function Heading({ children, settings, dark = false }: { children: React.ReactNode; settings: Settings; dark?: boolean }) {
  const text = typeof children === 'string' && settings.headingCase === 'uppercase' ? children.toUpperCase() : children;
  if (settings.headingStyle === 'pill') return <h2 className={cx('mb-2 mt-4 inline-block rounded-full px-3 py-1 text-[1em] font-black', dark ? 'bg-white/15 text-white' : 'bg-[var(--accent)] text-white')}>{text}</h2>;
  if (settings.headingStyle === 'bar') return <h2 className={cx('mb-2 mt-4 border-l-4 pl-2 text-[1em] font-black', dark ? 'border-white text-white' : 'border-[var(--accent)] text-gray-900')}>{text}</h2>;
  if (settings.headingStyle === 'plain') return <h2 className={cx('mb-2 mt-4 text-[1em] font-black tracking-wide', dark ? 'text-white' : 'text-gray-900')}>{text}</h2>;
  return <h2 className={cx('mb-2 mt-4 border-b pb-1 text-[1em] font-black tracking-wide', dark ? 'border-white/40 text-white' : 'border-gray-900 text-gray-900')}>{text}</h2>;
}

function BulletList({ items, settings, dark = false }: { items: string[]; settings: Settings; dark?: boolean }) {
  return (
    <ul className="space-y-1">
      {items.map((b, i) => <li key={`${b}-${i}`} className={cx('flex gap-2', dark ? 'text-white/88' : 'text-gray-800')}><span>{settings.listStyle === 'hyphen' ? '–' : '•'}</span><span>{b}</span></li>)}
    </ul>
  );
}

function SectionRenderer({ section, data, settings, dark = false }: { section: SectionKey; data: ResumeData; settings: Settings; dark?: boolean }) {
  switch (section) {
    case 'summary': return data.summary ? <><Heading settings={settings} dark={dark}>{sectionLabels.summary}</Heading><p className={cx(dark ? 'text-white/88' : 'text-gray-800')}>{data.summary}</p></> : null;
    case 'skills': return data.skills.length ? <><Heading settings={settings} dark={dark}>{sectionLabels.skills}</Heading><div className="grid grid-cols-2 gap-x-4 gap-y-1">{data.skills.map((s) => <span key={s} className={cx(dark ? 'text-white/90' : 'text-gray-800')}>• {s}</span>)}</div></> : null;
    case 'experience': return data.experiences.length ? <><Heading settings={settings} dark={dark}>{sectionLabels.experience}</Heading>{data.experiences.map((e) => <div key={e.id} className="mb-3"><div className="flex justify-between gap-3"><div><p className={cx('font-black', dark ? 'text-white' : 'text-gray-900')}>{e.role}</p><p className={cx(dark ? 'text-white/85' : 'text-gray-700')}>{e.company} · {e.location}</p></div><p className={cx('whitespace-nowrap text-right', dark ? 'text-white/75' : 'text-gray-600')}>{formatDate(e.start, settings.dateFormat)} – {formatDate(e.end, settings.dateFormat)}</p></div><BulletList items={e.bullets} settings={settings} dark={dark} /></div>)}</> : null;
    case 'projects': return data.projects.length ? <><Heading settings={settings} dark={dark}>{sectionLabels.projects}</Heading>{data.projects.map((p) => <div key={p.id} className="mb-3"><div className="flex justify-between gap-3"><p className={cx('font-black', dark ? 'text-white' : 'text-gray-900')}>{p.name}</p>{p.link && <p className={cx('text-right', dark ? 'text-white/70' : 'text-gray-600')}>{p.link}</p>}</div><p className={cx('font-semibold', dark ? 'text-white/78' : 'text-gray-700')}>{p.tools}</p><BulletList items={p.bullets} settings={settings} dark={dark} /></div>)}</> : null;
    case 'education': return data.education.length ? <><Heading settings={settings} dark={dark}>{sectionLabels.education}</Heading>{data.education.map((e) => <div key={e.id} className="mb-2 flex justify-between gap-3"><div><p className={cx('font-black', dark ? 'text-white' : 'text-gray-900')}>{e.degree}</p><p className={cx(dark ? 'text-white/85' : 'text-gray-700')}>{e.school} · {e.location}</p></div><p className={cx('whitespace-nowrap text-right', dark ? 'text-white/75' : 'text-gray-600')}>{formatDate(e.start, settings.dateFormat)} – {formatDate(e.end, settings.dateFormat)}</p></div>)}</> : null;
    case 'certifications': return data.certifications.length ? <><Heading settings={settings} dark={dark}>{sectionLabels.certifications}</Heading><BulletList items={data.certifications} settings={settings} dark={dark} /></> : null;
    case 'languages': return data.languages.length ? <><Heading settings={settings} dark={dark}>{sectionLabels.languages}</Heading><div className="grid grid-cols-2 gap-x-4 gap-y-1">{data.languages.map((s) => <span key={s} className={cx(dark ? 'text-white/90' : 'text-gray-800')}>• {s}</span>)}</div></> : null;
    case 'interests': return data.interests.length ? <><Heading settings={settings} dark={dark}>{sectionLabels.interests}</Heading><p className={cx(dark ? 'text-white/88' : 'text-gray-800')}>{data.interests.join(' · ')}</p></> : null;
  }
}

function ClassicTemplate({ data, settings }: { data: ResumeData; settings: Settings }) {
  return (
    <div className="p-[16mm]">
      <header className="text-center">
        <h1 className="text-[2.1em] font-black text-gray-950">{data.personal.fullName}</h1>
        <p className="mt-1 italic text-gray-700">{data.personal.title}</p>
        <div className="mt-3"><ContactLine data={data} settings={settings} /></div>
      </header>
      <main className="mt-5">{settings.sectionOrder.map((s) => <SectionRenderer key={s} section={s} data={data} settings={settings} />)}</main>
      {settings.footer && <footer className="mt-5 border-t pt-2 text-center text-[.85em] text-gray-500">{settings.footer}</footer>}
    </div>
  );
}

function AtlanticTemplate({ data, settings }: { data: ResumeData; settings: Settings }) {
  const sideSections: SectionKey[] = ['skills', 'certifications', 'languages', 'interests'];
  const mainSections = settings.sectionOrder.filter((s) => !sideSections.includes(s));
  return (
    <div className="grid min-h-[297mm] grid-cols-[35%_65%]">
      <aside className="bg-[var(--accent)] p-[12mm] text-white">
        <div className="mb-6 text-center">
          {settings.showPhoto && data.personal.photo && <img src={data.personal.photo} alt="Profile" className="mx-auto mb-4 h-28 w-28 rounded-full object-cover" />}
          <h1 className="text-[2em] font-black leading-tight">{data.personal.fullName}</h1>
          <p className="mt-1 text-white/80">{data.personal.title}</p>
        </div>
        <ContactLine data={data} settings={settings} dark />
        {sideSections.map((s) => <SectionRenderer key={s} section={s} data={data} settings={settings} dark />)}
      </aside>
      <main className="p-[13mm]">{mainSections.map((s) => <SectionRenderer key={s} section={s} data={data} settings={settings} />)}</main>
    </div>
  );
}

function MercuryTemplate({ data, settings }: { data: ResumeData; settings: Settings }) {
  const shape = settings.photoShape === 'circle' ? 'rounded-full' : settings.photoShape === 'rounded' ? 'rounded-3xl' : 'rounded-none';
  return (
    <div className="p-[14mm]">
      <header className="rounded-2xl bg-gray-100 p-6">
        <div className="flex items-center gap-5">
          {settings.showPhoto && data.personal.photo ? <img src={data.personal.photo} alt="Profile" className={cx('h-28 w-28 object-cover', shape)} /> : settings.showPhoto ? <div className={cx('grid h-28 w-28 place-items-center bg-white text-4xl text-gray-300', shape)}>⌾</div> : null}
          <div className="flex-1">
            <h1 className="text-[2.2em] font-black text-gray-950">{data.personal.fullName}</h1>
            <p className="mt-1 text-[1.1em] font-semibold text-[var(--accent)]">{data.personal.title}</p>
            <div className="mt-3"><ContactLine data={data} settings={settings} /></div>
          </div>
        </div>
      </header>
      <main className="mt-5">{settings.sectionOrder.map((s) => <SectionRenderer key={s} section={s} data={data} settings={settings} />)}</main>
    </div>
  );
}

function MinimalTemplate({ data, settings }: { data: ResumeData; settings: Settings }) {
  return (
    <div className="p-[14mm]">
      <header className="border-l-[10px] border-[var(--accent)] pl-5">
        <h1 className="text-[2.4em] font-black text-gray-950">{data.personal.fullName}</h1>
        <p className="text-[1.1em] text-gray-700">{data.personal.title}</p>
        <div className="mt-3"><ContactLine data={data} settings={settings} /></div>
      </header>
      <main className="mt-6 grid grid-cols-[62%_34%] gap-[4%]">
        <div>{settings.sectionOrder.filter((s) => ['summary', 'experience', 'projects'].includes(s)).map((s) => <SectionRenderer key={s} section={s} data={data} settings={settings} />)}</div>
        <div>{settings.sectionOrder.filter((s) => !['summary', 'experience', 'projects'].includes(s)).map((s) => <SectionRenderer key={s} section={s} data={data} settings={settings} />)}</div>
      </main>
    </div>
  );
}

function ATSTemplate({ data, settings }: { data: ResumeData; settings: Settings }) {
  const simpleSettings = { ...settings, headingStyle: 'plain' as const, showIcons: false, showPhoto: false };
  return (
    <div className="p-[16mm] font-sans">
      <header>
        <h1 className="text-[2em] font-bold text-black">{data.personal.fullName}</h1>
        <p className="font-semibold text-black">{data.personal.title}</p>
        <p className="mt-2 text-gray-800">{[data.personal.email, data.personal.phone, data.personal.location, data.personal.linkedin, data.personal.website].filter(Boolean).join(' | ')}</p>
      </header>
      <main className="mt-4">{simpleSettings.sectionOrder.map((s) => <SectionRenderer key={s} section={s} data={data} settings={simpleSettings} />)}</main>
    </div>
  );
}

function PortfolioTemplate({ data, settings }: { data: ResumeData; settings: Settings }) {
  return (
    <div className="p-[12mm]">
      <header className="rounded-[28px] bg-[var(--accent)] p-7 text-white">
        <p className="text-white/70">Portfolio CV</p>
        <h1 className="mt-1 text-[2.3em] font-black">{data.personal.fullName}</h1>
        <p className="text-[1.1em] text-white/80">{data.personal.title}</p>
        <div className="mt-3"><ContactLine data={data} settings={settings} dark /></div>
      </header>
      <main className="mt-5 grid grid-cols-[38%_58%] gap-[4%]">
        <aside className="rounded-3xl bg-gray-50 p-5">{(['summary', 'skills', 'education', 'certifications', 'languages'] as SectionKey[]).map((s) => <SectionRenderer key={s} section={s} data={data} settings={settings} />)}</aside>
        <section>{(['projects', 'experience', 'interests'] as SectionKey[]).map((s) => <SectionRenderer key={s} section={s} data={data} settings={settings} />)}</section>
      </main>
    </div>
  );
}

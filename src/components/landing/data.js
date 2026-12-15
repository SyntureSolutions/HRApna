/**
 * All landing-page copy and structure in one place.
 * Sections read from here so wording, modules and plans can change without touching layout code.
 * Icon fields are keys of the custom set in ./icons.jsx.
 */

export const YOUTUBE_ID = "P3AFeNKkCPM";

// Footer social icons (official HR Apna profiles)
export const SOCIAL_LINKS = [
  { key: "facebook", name: "Facebook", href: "https://www.facebook.com/profile.php?id=61596917232812" },
  { key: "linkedin", name: "LinkedIn", href: "https://www.linkedin.com/company/145565520/" },
  { key: "instagram", name: "Instagram", href: "https://www.instagram.com/hr.apna.official/" },
  { key: "youtube", name: "YouTube", href: "https://www.youtube.com/channel/UCnfPvHqB-14dKzyIoDItfJQ" },
];

export const ANNOUNCEMENTS = [
  { label: "New", text: "Employee self-onboarding is now live", cta: "Learn more", href: "/hr-software/employee-onboarding" },
  { label: "Pricing", text: "Plans start at ₹50 per employee / month", cta: "View plans", href: "/pricing" },
  { label: "Product tour", text: "See HR Apna in action in our product walkthrough", cta: "Watch now", target: { section: "tour" } },
];

/* ── Modules (mega-menu + showcase + footer) ─────────────────── */
export const MODULE_GROUPS = [
  {
    title: "Core HR",
    items: [
      { key: "employees", name: "Employee Management", desc: "Profiles, documents & org chart", icon: "employees" },
      { key: "onboarding", name: "Onboarding", desc: "Self-onboarding & verification", icon: "onboarding" },
      { key: "recruitment", name: "Recruitment", desc: "Jobs, candidates & offers", icon: "recruitment" },
      { key: "exit", name: "Exit Management", desc: "Resignations & full-and-final", icon: "exit" },
      { key: "assets", name: "Asset Management", desc: "Issue & track company assets", icon: "assets" },
    ],
  },
  {
    title: "Payroll & Compliance",
    items: [
      { key: "payroll", name: "Payroll", desc: "Batch runs with statutory deductions", icon: "payroll" },
      { key: "payslips", name: "Payslips", desc: "Configurable, downloadable payslips", icon: "payslip" },
      { key: "tax", name: "Tax & Form 16", desc: "Old & new regime, declarations", icon: "tax" },
      { key: "compliance", name: "Statutory Reports", desc: "PF, ESIC & PT returns", icon: "compliance" },
      { key: "reimbursements", name: "Reimbursements", desc: "Claims with receipts & approvals", icon: "reimbursement" },
    ],
  },
  {
    title: "Time & Engagement",
    items: [
      { key: "attendance", name: "Attendance", desc: "Punch-in, geo & field tracking", icon: "attendance" },
      { key: "leave", name: "Leave & Holidays", desc: "Policies, balances & calendars", icon: "leave" },
      { key: "shifts", name: "Shifts & Rosters", desc: "Rotations, overtime & comp-off", icon: "shifts" },
      { key: "timesheets", name: "Timesheets & Tasks", desc: "Projects, hours & approvals", icon: "timesheet" },
      { key: "performance", name: "Performance", desc: "Goals, appraisals & skills", icon: "performance" },
      { key: "helpdesk", name: "Helpdesk", desc: "Employee tickets & HR handbook", icon: "helpdesk" },
    ],
  },
];

/** Modules featured in the tabbed showcase (keys match MODULE_GROUPS where possible). */
export const SHOWCASE_MODULES = [
  {
    key: "payroll",
    name: "Payroll Management",
    icon: "payroll",
    headline: "Run accurate payroll for every employee in one batch",
    desc: "Attendance, leave, overtime and reimbursements flow straight into the run, so salaries, PF, ESIC, PT and TDS are calculated together.",
    bullets: ["Preview, process and lock monthly runs", "Statutory deductions applied automatically", "Bank-ready pay register and JV exports"],
    image: "/images/payroll_mgnt.jpg",
  },
  {
    key: "attendance",
    name: "Attendance Management",
    icon: "attendance",
    headline: "Know who is in, on the field or working from home",
    desc: "Employees punch in from the web or phone. Field staff share visits, and managers approve corrections and WFH requests in one place.",
    bullets: ["Web, mobile and field check-ins", "Attendance import and manual entries", "Thresholds for late marks and half days"],
    image: "/images/attendance_mgnt.jpg",
  },
  {
    key: "leave",
    name: "Leave & Holidays",
    icon: "leave",
    headline: "Leave policies that apply themselves",
    desc: "Set leave types, accruals and holiday calendars once. Balances update with every approval and feed directly into payroll.",
    bullets: ["Multi-level leave approvals", "Live balances for every employee", "Regional and company holiday calendars"],
    image: "/images/leave_mgnt.jpg",
  },
  {
    key: "employees",
    name: "Employee Management",
    icon: "employees",
    headline: "One record for every employee, from offer to exit",
    desc: "Personal, job, bank and salary details live in a single profile, with documents, history and an always-current org chart.",
    bullets: ["Bulk upload from Excel", "Self-onboarding with HR verification", "Departments, designations and org chart"],
    image: "/images/emp_mgnt.jpg",
  },
  {
    key: "shifts",
    name: "Shifts & Rosters",
    icon: "shifts",
    headline: "Plan rotating shifts without the spreadsheet",
    desc: "Build rosters for every team, track overtime and comp-off, and let attendance follow the shift each person is actually on.",
    bullets: ["Shift templates and weekly rosters", "Overtime requests and approvals", "Comp-off earned and redeemed"],
    image: "/images/shift_mgnt.jpg",
  },
  {
    key: "reimbursements",
    name: "Reimbursements",
    icon: "reimbursement",
    headline: "Expense claims with receipts, not reminders",
    desc: "Employees submit claims with attachments, approvers see everything in context, and approved amounts land in the next payroll.",
    bullets: ["Receipt uploads on every claim", "Clear approval status for employees", "Settled automatically through payroll"],
    image: "/images/reimbursement_mgnt.jpg",
  },
];

export const ALSO_INCLUDED = ["Recruitment", "Performance", "Payslips", "Tax & Form 16", "Helpdesk", "Assets", "Exit", "Timesheets", "Engagement surveys"];

/* ── Clients using HR Apna (keep exact sequence) ─────────────── */
export const CLIENTS = [
  { name: "Ishwa Holidays", logo: "/clients/ishwa-holidays.png", tall: true },
  { name: "Proflow Technology", logo: "/clients/proflow-technology.webp" },
  { name: "The Visa Manager", logo: "/clients/the-visa-manager.png" },
  { name: "Toyzwala", logo: "/clients/toyzwala.png" },
  { name: "Ishwa Fashion", logo: "/clients/ishwa-fashion.avif" },
  { name: "B2B Bali", logo: "/clients/b2b-bali.avif" },
  { name: "Techryz", logo: "/clients/techryz.png" },
  { name: "Aguatech Engineers", logo: "/clients/aguatech-engineers.png" },
  { name: "HVAC", logo: "/clients/hvac.webp", tall: true },
  { name: "SS Enterprise", logo: null },
];

/* ── Proof strip (facts about the product, not customer claims) ─ */
export const STATS = [
  { value: 15, suffix: "+", label: "HR & payroll modules" },
  { value: 10, suffix: "+", label: "Payroll & statutory reports" },
  { value: 7, suffix: "", label: "Role-based access levels" },
  { value: 50, prefix: "₹", suffix: "", label: "Starting price per employee" },
];

/* ── Self-service showcase ───────────────────────────────────── */
export const SELF_SERVICE = [
  {
    key: "run",
    title: "Payroll that runs itself",
    desc: "One click pulls attendance, leave and claims into the run and prepares payslips.",
  },
  {
    key: "app",
    title: "Self-service for every employee",
    desc: "Punch in, apply for leave and download payslips without messaging HR.",
  },
  {
    key: "inbox",
    title: "One inbox for every approval",
    desc: "Managers clear leave, WFH, overtime and expense requests in one place.",
  },
];

/* ── Value grid ──────────────────────────────────────────────── */
export const VALUES = [
  { icon: "cloud", title: "Works on any phone", desc: "Works in any browser and on the phone your employees already carry." },
  { icon: "lock", title: "Role-based access", desc: "Admins, HR, supervisors and employees each see only what their role allows." },
  { icon: "compliance", title: "Built for Indian compliance", desc: "PF, ESIC, PT, TDS, Form 16 and both tax regimes are part of the product." },
  { icon: "sliders", title: "Configurable to your policies", desc: "Salary components, payslip layouts, leave rules and shifts follow your setup." },
  { icon: "plug", title: "Easy to move in", desc: "Bulk-upload employees and import attendance from your existing sheets." },
  { icon: "tag", title: "Transparent pricing", desc: "Simple per-employee plans with no setup fee." },
];

/* ── Audience tabs ───────────────────────────────────────────── */
export const AUDIENCES = [
  {
    key: "startups",
    tab: "Startups",
    image: "/images/site/startups.jpg",
    imageAlt: "Two startup co-founders planning together at a whiteboard",
    icon: "rocket",
    title: "Set up HR properly from your first hire",
    desc: "Start with clean employee records, compliant payroll and self-service from day one, so you never have to migrate away from spreadsheets later.",
    points: ["Guided setup wizard for your first admin", "Payroll and payslips from the first month", "Grows with you as you add teams"],
    modules: ["Payroll", "Leave", "Onboarding"],
  },
  {
    key: "smb",
    tab: "SMBs & MSMEs",
    image: "/images/site/smb-office.jpg",
    imageAlt: "A small business owner walking through a busy office",
    icon: "building",
    title: "Replace scattered tools with one system",
    desc: "Bring attendance, leave, payroll and compliance together so month-end stops being a week of reconciliation.",
    points: ["Attendance flows straight into payroll", "Statutory reports generated for you", "Approvals that don't live in chat apps"],
    modules: ["Attendance", "Payroll", "Statutory reports"],
  },
  {
    key: "enterprise",
    tab: "Multi-branch enterprises",
    icon: "network",
    title: "Consistent HR across every branch",
    desc: "Manage departments, designations and branches under one organization, with role-based access for every HR and supervisor.",
    points: ["Branches, departments and teams", "Granular roles and permissions", "Organization-wide reports"],
    modules: ["Org chart", "Permissions", "Reports"],
  },
  {
    key: "shift",
    tab: "Shift & blue-collar teams",
    icon: "factory",
    title: "Made for rotating shifts and hourly work",
    desc: "Rosters, overtime and comp-off are first-class features, and attendance always follows the shift someone actually worked.",
    points: ["Weekly rosters and shift templates", "Overtime and comp-off tracking", "Attendance imports from devices or sheets"],
    modules: ["Shifts", "Overtime", "Attendance"],
  },
  {
    key: "field",
    tab: "Field workforce",
    icon: "mappin",
    title: "Stay connected to people on the move",
    desc: "Field staff mark attendance and log visits from their phones, and managers approve field-duty and WFH requests on the go.",
    points: ["Field check-ins and visit logs", "Field-duty and WFH approvals", "Live view of field activity"],
    modules: ["Field tracking", "WFH", "Mobile self-service"],
  },
];

/* ── "Sounds familiar" slider (problem → solution, no customer quotes) ─ */
export const SCENARIOS = [
  {
    problem: "Month-end means three days of matching attendance sheets against leave emails before payroll can start.",
    answer: "Attendance and approved leave already sit inside HR Apna, so the payroll run starts from reconciled data.",
  },
  {
    problem: "Every payslip question lands in the HR inbox, usually on the busiest day of the month.",
    answer: "Employees view and download their own payslips and tax documents from self-service.",
  },
  {
    problem: "Expense receipts get lost in chat threads, and nobody knows which claims were approved.",
    answer: "Claims are submitted with receipts, approved in one inbox and paid through the next payroll.",
  },
  {
    problem: "PF, ESIC and PT returns are rebuilt by hand every month from the salary sheet.",
    answer: "Statutory reports are generated from the same payroll run, ready to review and file.",
  },
];

/* ── Pricing ─────────────────────────────────────────────────── */
export const PLANS = [
  {
    key: "basic",
    name: "Basic",
    tagline: "Essential payroll for small businesses",
    price: "₹50",
    rate: 50,
    unit: "per employee / month",
    features: ["Employee payroll records", "Batch payroll runs", "Payslip generation", "Payroll reports", "Tax documents", "Employee onboarding"],
    cta: { label: "Start free trial", href: "/auth/register" },
  },
  {
    key: "professional",
    name: "Professional",
    tagline: "Complete workforce management with payroll",
    price: "₹70",
    rate: 70,
    unit: "per employee / month",
    popular: true,
    lead: "Everything in Basic, plus:",
    features: ["Employee directory", "Attendance management", "Shift management", "Holiday management", "Leave & WFH approvals", "Timesheets & approvals", "Reimbursements & approvals"],
    cta: { label: "Start free trial", href: "/auth/register" },
  },
  {
    key: "custom",
    name: "Enterprise",
    tagline: "Advanced organization management and custom workflows",
    price: "Custom",
    unit: "volume-based pricing",
    lead: "Everything in Professional, plus:",
    features: ["Recruitment management", "Exit management", "Advanced roles & permissions", "Custom payroll configuration", "Asset management", "HR helpdesk", "Dedicated support"],
    cta: { label: "Talk to sales", demo: "pricing-enterprise" },
  },
];

export const PRICING_ASSURANCES = ["No setup fee", "Pay only for active employees", "Upgrade or change plans anytime"];

/**
 * Full feature matrix for the "Compare plans" dialog. `plans` lists which PLANS keys include the row;
 * keep it in step with the feature lists on the plan cards above.
 */
const ALL = ["basic", "professional", "custom"];
const PRO_UP = ["professional", "custom"];
const ENT = ["custom"];
export const PLAN_COMPARISON = [
  {
    group: "Core HR",
    rows: [
      { feature: "Employee profiles, bank & salary details", plans: ALL },
      { feature: "Bulk employee upload from Excel", plans: ALL },
      { feature: "Employee documents", plans: ALL },
      { feature: "Self-onboarding with HR review", plans: ALL },
      { feature: "Employee directory & org chart", plans: PRO_UP },
      { feature: "Recruitment: jobs, candidates & offer letters", plans: ENT },
      { feature: "Exit management & full-and-final settlement", plans: ENT },
      { feature: "Asset register & assignment", plans: ENT },
    ],
  },
  {
    group: "Payroll & Compliance",
    rows: [
      { feature: "Batch payroll runs (preview, process, lock)", plans: ALL },
      { feature: "PF, ESIC, Professional Tax & TDS calculation", plans: ALL },
      { feature: "Payslip generation & download", plans: ALL },
      { feature: "Loans & salary advances", plans: ALL },
      { feature: "Pay register, YTD & accounting JV reports", plans: ALL },
      { feature: "PF ECR, ESIC & PT reports", plans: ALL },
      { feature: "Old / new tax regime & investment declarations", plans: ALL },
      { feature: "Form 16 & Form 24Q data", plans: ALL },
      { feature: "Reimbursement claims paid through payroll", plans: PRO_UP },
      { feature: "Custom payroll configuration", plans: ENT },
    ],
  },
  {
    group: "Time & Attendance",
    rows: [
      { feature: "Web & mobile punch-in", plans: PRO_UP },
      { feature: "Office locations & field visit tracking", plans: PRO_UP },
      { feature: "WFH & field-duty approvals", plans: PRO_UP },
      { feature: "Attendance rules & correction requests", plans: PRO_UP },
      { feature: "Leave policies, balances & approvals", plans: PRO_UP },
      { feature: "Holiday calendars", plans: PRO_UP },
      { feature: "Shifts, rosters, overtime & comp-off", plans: PRO_UP },
      { feature: "Projects, tasks & timesheet approvals", plans: PRO_UP },
    ],
  },
  {
    group: "Engagement & Administration",
    rows: [
      { feature: "Employee self-service on web & mobile", plans: ALL },
      { feature: "Performance goals & appraisals", plans: ENT },
      { feature: "HR helpdesk & HR handbook", plans: ENT },
      { feature: "Advanced roles & permissions", plans: ENT },
      { feature: "Dedicated support", plans: ENT },
    ],
  },
];

export const PRICING_FAQS = [
  {
    q: "How is pricing calculated?",
    a: "Plans are priced per employee per month: ₹50 for Basic and ₹70 for Professional, and you pay only for active employees. Enterprise pricing depends on your headcount and the modules and customization you need.",
  },
  {
    q: "Is there a setup fee?",
    a: "No. There is no setup fee on any plan.",
  },
  {
    q: "Can I change my plan later?",
    a: "Yes. You can upgrade or change plans at any time as your team and requirements grow.",
  },
  {
    q: "Which plan do I need for attendance and leave?",
    a: "Attendance, leave, holidays, shifts, timesheets and reimbursements are included from the Professional plan upward. Basic covers payroll, payslips, statutory deductions and tax documents.",
  },
  {
    q: "What does Enterprise add?",
    a: "Everything in Professional, plus recruitment, exit management and full-and-final settlement, asset management, the HR helpdesk, advanced roles and permissions, custom payroll configuration and dedicated support.",
  },
  {
    q: "Can I try HR Apna before choosing a plan?",
    a: "Yes. Start a free trial and explore the product yourself, or book a free demo and we'll walk you through it using your own policies.",
  },
];

/* ── FAQ ─────────────────────────────────────────────────────── */
export const FAQS = [
  {
    q: "Who is HR Apna built for?",
    a: "HR Apna is for Indian businesses from early-stage startups to multi-branch organizations, including teams with rotating shifts and field staff. HR, payroll, attendance and employee self-service live in one system.",
  },
  {
    q: "Which statutory compliances does HR Apna handle?",
    a: "Payroll calculates PF, ESIC, Professional Tax and TDS under both the old and new tax regimes. You can generate PF, ESIC and PT reports, Form 16 and Form 24Q data from the same payroll run.",
  },
  {
    q: "How is pricing calculated?",
    a: "Plans are priced per employee per month: ₹50 for Basic and ₹70 for Professional. Enterprise pricing depends on your headcount and the modules and customization you need.",
  },
  {
    q: "What can employees do on their own?",
    a: "Employees can mark attendance, apply for leave, WFH and overtime, submit reimbursement claims, declare investments and download their payslips and tax documents.",
  },
  {
    q: "Can we import our existing employee data?",
    a: "Yes. Employee records can be bulk-uploaded from Excel, and attendance can be imported from your existing sheets or devices. Employees can also complete their own profiles through self-onboarding.",
  },
  {
    q: "Does HR Apna support shifts and field employees?",
    a: "Yes. You can create shifts and weekly rosters and track overtime and comp-off. Field employees can check in and log visits, with field-duty and WFH approvals for managers.",
  },
  {
    q: "How long does setup take?",
    a: "A guided setup wizard walks your admin through organization details, departments, salary components and policies. During your demo we'll map your current process and help plan the setup.",
  },
  {
    q: "How do I get started?",
    a: "Book a free demo and we'll show you HR Apna using your own policies, or start a free trial and explore the product yourself.",
  },
];

/* ── Navigation ──────────────────────────────────────────────── */
export const SOLUTION_GROUPS = [
  { title: "By business size", keys: ["startups", "smb", "enterprise"] },
  { title: "By workforce", keys: ["shift", "field"] },
];

export const RESOURCE_LINKS = [
  { name: "Product tour", desc: "Watch HR Apna in action", icon: "video", target: { section: "tour" } },
  { name: "FAQs", desc: "Answers to common questions", icon: "question", target: { section: "faq" } },
  { name: "Pricing", desc: "Plans for every team size", icon: "tag", target: { href: "/pricing" } },
  { name: "Talk to sales", desc: "Get a personalised walkthrough", icon: "megaphone", demo: "resources-menu" },
];

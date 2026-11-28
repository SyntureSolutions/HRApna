/**
 * WorkAxis custom icon set for the landing page.
 * 24px grid, 1.75 rounded stroke, with a soft duotone fill layer (`<Tone>`).
 */

const Tone = (props) => <path fill="currentColor" stroke="none" opacity="0.16" {...props} />;

function make(name, children) {
  function Icon({ className = "w-5 h-5", ...rest }) {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.75}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        focusable="false"
        className={className}
        {...rest}
      >
        {children}
      </svg>
    );
  }
  Icon.displayName = `Icon${name}`;
  return Icon;
}

/* ── Modules ─────────────────────────────────────────────── */
export const IconPayroll = make("Payroll", <>
  <Tone d="M3 10a2.5 2.5 0 0 1 2.5-2.5h13A2.5 2.5 0 0 1 21 10v7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17Z" />
  <path d="M5 7.5V6.2A1.7 1.7 0 0 1 6.7 4.5h9.8a1.5 1.5 0 0 1 1.5 1.5v1.5" />
  <rect x="3" y="7.5" width="18" height="12" rx="2.5" />
  <path d="M21 11.5h-3.5a2 2 0 0 0 0 4H21" />
  <path d="M7 11.5h4M7 14.5h2.5" />
</>);

export const IconAttendance = make("Attendance", <>
  <Tone d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z" />
  <circle cx="12" cy="12" r="8.5" />
  <path d="M12 7.5V12l3 2" />
  <path d="M5.2 4.2 3.5 5.8M18.8 4.2l1.7 1.6" />
</>);

export const IconLeave = make("Leave", <>
  <Tone d="M3 10h18v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5Z" />
  <rect x="3" y="5" width="18" height="16" rx="2.5" />
  <path d="M3 10h18M8 3v4M16 3v4" />
  <path d="M10 15.5h4M12 13.5v4" />
</>);

export const IconEmployees = make("Employees", <>
  <Tone d="M3.5 19a5.5 5.5 0 0 1 11 0Z" />
  <circle cx="9" cy="8" r="3" />
  <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
  <circle cx="17" cy="9" r="2.3" />
  <path d="M15.6 14.1A4.5 4.5 0 0 1 20.5 19" />
</>);

export const IconShifts = make("Shifts", <>
  <Tone d="M12 6a6 6 0 1 1 0 12 6 6 0 0 1 0-12Z" />
  <path d="M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9" />
  <path d="M18.5 3.5v3.6h-3.6M5.5 20.5v-3.6h3.6" />
  <path d="M12 8.8V12l2.2 1.4" />
</>);

export const IconReimbursement = make("Reimbursement", <>
  <Tone d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21Z" />
  <path d="M6 3h12v18l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4L6 21Z" />
  <path d="M9 8h6M9 11.5h6M9 15h3" />
</>);

export const IconRecruitment = make("Recruitment", <>
  <Tone d="M10.5 4a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Z" />
  <circle cx="10.5" cy="10.5" r="6.5" />
  <path d="m20.5 20.5-5.4-5.4" />
  <circle cx="10.5" cy="9" r="1.8" />
  <path d="M7.6 13.6a3.3 3.3 0 0 1 5.8 0" />
</>);

export const IconPerformance = make("Performance", <>
  <Tone d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z" />
  <circle cx="12" cy="12" r="8.5" />
  <circle cx="12" cy="12" r="4.5" />
  <circle cx="12" cy="12" r="1" fill="currentColor" />
  <path d="m12 12 6.5-6.5M16.5 3.5h2.5V6" />
</>);

export const IconCompliance = make("Compliance", <>
  <Tone d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6Z" />
  <path d="M12 3l7.5 3v5.5c0 4.6-3.2 8.3-7.5 9.5-4.3-1.2-7.5-4.9-7.5-9.5V6Z" />
  <path d="m8.8 12.2 2.2 2.2 4.3-4.4" />
</>);

export const IconHoliday = make("Holiday", <>
  <Tone d="M3 10h18v8.5a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5Z" />
  <rect x="3" y="5" width="18" height="16" rx="2.5" />
  <path d="M3 10h18M8 3v4M16 3v4" />
  <path d="m12 12.6.9 1.8 2 .3-1.45 1.4.35 2-1.8-.95-1.8.95.35-2-1.45-1.4 2-.3Z" />
</>);

export const IconHelpdesk = make("Helpdesk", <>
  <Tone d="M3.5 14.5a1.5 1.5 0 0 1 1.5-1.5h1a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 6 19H5a1.5 1.5 0 0 1-1.5-1.5ZM16.5 14.5A1.5 1.5 0 0 1 18 13h1a1.5 1.5 0 0 1 1.5 1.5v3A1.5 1.5 0 0 1 19 19h-1a1.5 1.5 0 0 1-1.5-1.5Z" />
  <path d="M4.5 13.5V12a7.5 7.5 0 0 1 15 0v1.5" />
  <rect x="3.5" y="13" width="4" height="6" rx="1.5" />
  <rect x="16.5" y="13" width="4" height="6" rx="1.5" />
  <path d="M18.5 19c0 1.4-1.6 2-4 2H13" />
</>);

export const IconAssets = make("Assets", <>
  <Tone d="M4 7.5 12 12v9l-8-4.5Z" />
  <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9Z" />
  <path d="m4 7.5 8 4.5 8-4.5M12 12v9M8 5.3l8 4.5" />
</>);

export const IconEngagement = make("Engagement", <>
  <Tone d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5Z" />
  <path d="M20 11.5a7.5 7.5 0 0 1-11 6.6L4 19.5l1.4-4.6A7.5 7.5 0 1 1 20 11.5Z" />
  <path d="M12 14.6s-3-1.7-3-3.7a1.6 1.6 0 0 1 3-.8 1.6 1.6 0 0 1 3 .8c0 2-3 3.7-3 3.7Z" />
</>);

export const IconTimesheet = make("Timesheet", <>
  <Tone d="M7.5 4h9A2.5 2.5 0 0 1 19 6.5v12a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18.5v-12A2.5 2.5 0 0 1 7.5 4Z" />
  <rect x="5" y="4" width="14" height="17" rx="2.5" />
  <rect x="9" y="2.5" width="6" height="3" rx="1" />
  <circle cx="12" cy="13.5" r="3.5" />
  <path d="M12 12v1.6l1 .8" />
</>);

export const IconExit = make("Exit", <>
  <Tone d="M6.5 4H14v16H6.5A1.5 1.5 0 0 1 5 18.5v-13A1.5 1.5 0 0 1 6.5 4Z" />
  <path d="M14 4H6.5A1.5 1.5 0 0 0 5 5.5v13A1.5 1.5 0 0 0 6.5 20H14" />
  <path d="M10 12h10M17 9l3 3-3 3" />
</>);

export const IconAnalytics = make("Analytics", <>
  <Tone d="M15 4h3v13h-3Z" />
  <path d="M4 20h16" />
  <rect x="6" y="11" width="3" height="6" rx="1" />
  <rect x="10.5" y="7" width="3" height="10" rx="1" />
  <rect x="15" y="4" width="3" height="13" rx="1" />
</>);

export const IconTax = make("Tax", <>
  <Tone d="M6.5 3H14l4.5 4.5v12A1.5 1.5 0 0 1 17 21H6.5A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3Z" />
  <path d="M6.5 3H14l4.5 4.5v12A1.5 1.5 0 0 1 17 21H6.5A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3Z" />
  <path d="M14 3v4.5h4.5M9 17l6-6" />
  <circle cx="9.6" cy="11.6" r=".9" />
  <circle cx="14.4" cy="16.4" r=".9" />
</>);

export const IconPayslip = make("Payslip", <>
  <Tone d="M6.5 3h11A1.5 1.5 0 0 1 19 4.5v15a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5v-15A1.5 1.5 0 0 1 6.5 3Z" />
  <rect x="5" y="3" width="14" height="18" rx="1.5" />
  <path d="M8.5 7.5h7M8.5 11h7M8.5 14.5h4" />
  <path d="M13.5 17.5h2" />
</>);

export const IconOnboarding = make("Onboarding", <>
  <Tone d="M9 4a3 3 0 1 1 0 6 3 3 0 0 1 0-6Z" />
  <circle cx="9" cy="7" r="3" />
  <path d="M3.5 19a5.5 5.5 0 0 1 9.4-3.9" />
  <path d="M17.5 13v7M14 16.5h7" />
</>);

export const IconFinance = make("Finance", <>
  <Tone d="M4 20h16V9l-8-5-8 5Z" />
  <path d="M3 9.5 12 4l9 5.5M4.5 20h15M3 21h18" />
  <path d="M6.5 11v6M10 11v6M14 11v6M17.5 11v6" />
</>);

/* ── Value props ─────────────────────────────────────────── */
export const IconCloud = make("Cloud", <>
  <Tone d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.6 3.7 3.7 0 0 1-.4 7.4Z" />
  <path d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.5 1.6 3.7 3.7 0 0 1-.4 7.4Z" />
  <path d="M12 16v-4.5M10 13.5l2-2 2 2" />
</>);

export const IconMobile = make("Mobile", <>
  <Tone d="M9.5 2.5h5A2.5 2.5 0 0 1 17 5v14a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 19V5a2.5 2.5 0 0 1 2.5-2.5Z" />
  <rect x="7" y="2.5" width="10" height="19" rx="2.5" />
  <path d="M11 18.5h2" />
</>);

export const IconLock = make("Lock", <>
  <Tone d="M7.5 10.5h9A2.5 2.5 0 0 1 19 13v5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 5 18v-5a2.5 2.5 0 0 1 2.5-2.5Z" />
  <rect x="5" y="10.5" width="14" height="10" rx="2.5" />
  <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2" />
</>);

export const IconSparkle = make("Sparkle", <>
  <Tone d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />
  <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />
  <path d="m19 15.5.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7Z" />
</>);

export const IconSliders = make("Sliders", <>
  <Tone d="M16 5a2 2 0 1 1 0 4 2 2 0 0 1 0-4ZM10 15a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z" />
  <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
  <circle cx="16" cy="7" r="2" />
  <circle cx="10" cy="17" r="2" />
</>);

export const IconPlug = make("Plug", <>
  <Tone d="M6.5 7h11v3.5a5.5 5.5 0 0 1-11 0Z" />
  <path d="M9 3v4M15 3v4" />
  <path d="M6.5 7h11v3.5a5.5 5.5 0 0 1-11 0Z" />
  <path d="M12 16v5" />
</>);

export const IconTag = make("Tag", <>
  <Tone d="M3.5 12.6V5A1.5 1.5 0 0 1 5 3.5h7.6l8 8a1.5 1.5 0 0 1 0 2.1l-7 7a1.5 1.5 0 0 1-2.1 0Z" />
  <path d="M3.5 12.6V5A1.5 1.5 0 0 1 5 3.5h7.6l8 8a1.5 1.5 0 0 1 0 2.1l-7 7a1.5 1.5 0 0 1-2.1 0Z" />
  <circle cx="8" cy="8" r="1.5" />
</>);

/* ── Audiences ───────────────────────────────────────────── */
export const IconRocket = make("Rocket", <>
  <Tone d="M9 15 6 12c1.6-5 5.3-8.4 13.5-9.5C18.4 10.7 15 14.4 9 15Z" />
  <path d="M9 15 6 12c1.6-5 5.3-8.4 13.5-9.5C18.4 10.7 15 14.4 9 15Z" />
  <circle cx="14.5" cy="8.5" r="1.6" />
  <path d="m6 12-2.5.4L2.5 15l3.4.4M9 15l-.4 2.5L6 18.5l-.4-3.4" />
</>);

export const IconBuilding = make("Building", <>
  <Tone d="M5.5 3h8A1.5 1.5 0 0 1 15 4.5V21H4V4.5A1.5 1.5 0 0 1 5.5 3Z" />
  <path d="M15 21V4.5A1.5 1.5 0 0 0 13.5 3h-8A1.5 1.5 0 0 0 4 4.5V21" />
  <path d="M15 9h3.5A1.5 1.5 0 0 1 20 10.5V21M3 21h18" />
  <path d="M7.5 7h4M7.5 11h4M7.5 15h4" />
</>);

export const IconNetwork = make("Network", <>
  <Tone d="M12 2.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5Z" />
  <circle cx="12" cy="5" r="2.5" />
  <circle cx="5" cy="19" r="2.5" />
  <circle cx="19" cy="19" r="2.5" />
  <path d="M12 7.5v4M12 11.5H5v5M12 11.5h7v5" />
</>);

export const IconFactory = make("Factory", <>
  <Tone d="M3 21V10l5 3v-3l5 3V6.5A1.5 1.5 0 0 1 14.5 5h4A1.5 1.5 0 0 1 20 6.5V21Z" />
  <path d="M3 21V10l5 3v-3l5 3V6.5A1.5 1.5 0 0 1 14.5 5h4A1.5 1.5 0 0 1 20 6.5V21Z" />
  <path d="M2 21h20M7 17h1.5M11 17h1.5M15.5 17H17" />
</>);

export const IconMapPin = make("MapPin", <>
  <Tone d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
  <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
  <circle cx="12" cy="10" r="2.5" />
</>);

/* ── UI ──────────────────────────────────────────────────── */
export const IconCheck = make("Check", <path d="m5 12.5 4.5 4.5L19 7.5" />);
export const IconArrowRight = make("ArrowRight", <path d="M5 12h14M13 6l6 6-6 6" />);
export const IconChevronDown = make("ChevronDown", <path d="m6 9 6 6 6-6" />);
export const IconChevronLeft = make("ChevronLeft", <path d="m15 6-6 6 6 6" />);
export const IconChevronRight = make("ChevronRight", <path d="m9 6 6 6-6 6" />);
export const IconMenu = make("Menu", <path d="M4 7h16M4 12h16M4 17h10" />);
export const IconClose = make("Close", <path d="M6 6l12 12M18 6 6 18" />);
export const IconPlus = make("Plus", <path d="M12 5v14M5 12h14" />);
export const IconPlay = make("Play", <path d="M8 5.5v13l10.5-6.5Z" fill="currentColor" />);
export const IconQuote = make("Quote", <>
  <path d="M5 11.5h4V17H4v-4.5C4 9 5.5 7 8.5 6.5M15 11.5h4V17h-5v-4.5c0-3.5 1.5-5.5 4.5-6" />
</>);
export const IconMegaphone = make("Megaphone", <>
  <Tone d="M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1Z" />
  <path d="M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1Z" />
  <path d="M17 9a3.5 3.5 0 0 1 0 6M7 15l1.2 4.5" />
</>);
export const IconLogin = make("Login", <path d="M10 4h7.5A1.5 1.5 0 0 1 19 5.5v13a1.5 1.5 0 0 1-1.5 1.5H10M4 12h10M11 9l3 3-3 3" />);
export const IconDashboard = make("Dashboard", <>
  <rect x="3.5" y="3.5" width="7" height="8" rx="1.5" />
  <rect x="13.5" y="3.5" width="7" height="5" rx="1.5" />
  <rect x="13.5" y="11.5" width="7" height="9" rx="1.5" />
  <rect x="3.5" y="14.5" width="7" height="6" rx="1.5" />
</>);
export const IconVideo = make("Video", <>
  <Tone d="M5.5 5.5h13a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3h-13a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3Z" />
  <rect x="2.5" y="5.5" width="19" height="13" rx="3" />
  <path d="M10 9.5v5l4.5-2.5Z" fill="currentColor" />
</>);
export const IconQuestion = make("Question", <>
  <Tone d="M12 3.5a8.5 8.5 0 1 1 0 17 8.5 8.5 0 0 1 0-17Z" />
  <circle cx="12" cy="12" r="8.5" />
  <path d="M9.7 9.5a2.4 2.4 0 0 1 4.6.9c0 1.6-2.3 2-2.3 3.4M12 16.8v.2" />
</>);
export const IconMail = make("Mail", <>
  <rect x="3" y="5" width="18" height="14" rx="2.5" />
  <path d="m3.5 7 8.5 6 8.5-6" />
</>);

const ICONS = {
  payroll: IconPayroll,
  attendance: IconAttendance,
  leave: IconLeave,
  employees: IconEmployees,
  shifts: IconShifts,
  reimbursement: IconReimbursement,
  recruitment: IconRecruitment,
  performance: IconPerformance,
  compliance: IconCompliance,
  holiday: IconHoliday,
  helpdesk: IconHelpdesk,
  assets: IconAssets,
  engagement: IconEngagement,
  timesheet: IconTimesheet,
  exit: IconExit,
  analytics: IconAnalytics,
  tax: IconTax,
  payslip: IconPayslip,
  onboarding: IconOnboarding,
  finance: IconFinance,
  cloud: IconCloud,
  mobile: IconMobile,
  lock: IconLock,
  sparkle: IconSparkle,
  sliders: IconSliders,
  plug: IconPlug,
  tag: IconTag,
  rocket: IconRocket,
  building: IconBuilding,
  network: IconNetwork,
  factory: IconFactory,
  mappin: IconMapPin,
  video: IconVideo,
  question: IconQuestion,
  megaphone: IconMegaphone,
  mail: IconMail,
};

/** Render an icon by its data key (used by data-driven sections). */
export function Icon({ name, ...rest }) {
  const Cmp = ICONS[name] || IconSparkle;
  return <Cmp {...rest} />;
}

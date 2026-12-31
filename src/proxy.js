// src/proxy.js — Next.js 16 proxy convention (replaces middleware.js)
import { NextResponse } from "next/server";

// ─── Public routes (no auth required) ───────────────────────────────────────
const PUBLIC_ROUTES = [
  "/login",
  "/auth/register",
  "/register",               // Organization self-registration form
  "/onboarding",             // Candidate KYC self-service (token-based)
  "/self-onboard",           // Employee self-registration & onboarding
  "/activate",               // Account activation via email link
  "/unauthorized",
  "/hr-software",            // Public module marketing pages
  "/pricing",                // Public pricing page
  "/privacy-policy",         // Public privacy policy for Play Store & web
  "/robots.txt",
  "/sitemap.xml",
  "/api/register",
  "/api/leads",                   // Landing-page demo requests
  "/api/v1/login",
  "/api/organization/register",   // Public org registration endpoint
  "/api/onboarding",              // Candidate data submission (token-auth, not cookie)
  "/api/activate",
];

// ─── Role-based route map ────────────────────────────────────────────────────
// Order matters: most-specific paths should come first.
const ROLE_ROUTES = [
  // Super Admin only
  { prefix: "/dashboard/super-admin",  roles: ["super_admin"] },
  { prefix: "/api/admin",              roles: ["super_admin"] },

  // Org Admin + Super Admin
  { prefix: "/dashboard/org-setup",    roles: ["super_admin", "org_admin"] },
  { prefix: "/api/org-admin",          roles: ["super_admin", "org_admin"] },

  // HR, Org Admin, Super Admin (payroll management)
  { prefix: "/dashboard/payroll",      roles: ["super_admin", "org_admin", "admin", "hr"] },
  { prefix: "/api/payroll",            roles: ["super_admin", "org_admin", "admin", "hr"] },
  { prefix: "/dashboard/recruitment",  roles: ["super_admin", "org_admin", "admin", "hr"] },
  { prefix: "/api/recruitment",        roles: ["super_admin", "org_admin", "admin", "hr"] },

  // Platform support tickets (Org Admin / HR → Super Admin)
  { prefix: "/support-tickets",        roles: ["super_admin", "org_admin", "admin", "hr"] },

  // Supervisor dashboard — shows only assigned team
  { prefix: "/dashboard/supervisor",   roles: ["supervisor", "admin", "org_admin", "super_admin"] },
  { prefix: "/api/supervisor",         roles: ["supervisor", "admin", "org_admin", "super_admin"] },

  // KPI & Performance Management — "my-" pages are self-service, the rest is the HR panel
  { prefix: "/performance/my-",        roles: ["employee", "supervisor", "hr", "admin", "org_admin"] },
  { prefix: "/performance",            roles: ["hr", "admin", "org_admin"] },

  // Employee Self-Service
  { prefix: "/dashboard/ess",          roles: ["employee", "supervisor", "admin", "hr", "org_admin", "super_admin"] },

  // General dashboard (all authenticated roles)
  { prefix: "/dashboard",              roles: ["super_admin", "org_admin", "admin", "hr", "supervisor", "employee", "attendance_only"] },
];

// ─── Lightweight JWT decoder (Edge-compatible, no Node.js crypto) ────────────
function decodeJwt(token) {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payload = parts[1];
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(decoded);
  } catch {
    return null;
  }
}

// ─── Proxy (replaces middleware in Next.js 16) ──────────────────────────────
export function proxy(req) {
  const { pathname } = req.nextUrl;

  // 1. Allow static files and Next.js internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon") ||
    pathname.match(/\.(svg|png|jpg|jpeg|gif|ico|webp|avif|woff|woff2|ttf|css|js)$/i)
  ) {
    return NextResponse.next();
  }

  // 2. Allow public routes
  if (pathname === "/") {
    return NextResponse.next();
  }
  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next();
  }

  // 3. Get and validate token
  const token = req.cookies.get("authToken")?.value;

  if (!token) {
    return redirectToLogin(req, "Please log in to continue.");
  }

  const decoded = decodeJwt(token);

  if (!decoded) {
    return redirectToLogin(req, "Session expired. Please log in again.");
  }

  // 4. Check if token is still valid (exp check)
  const nowInSeconds = Math.floor(Date.now() / 1000);
  if (decoded.exp && decoded.exp < nowInSeconds) {
    return redirectToLogin(req, "Session expired. Please log in again.");
  }

  // 5. Role-based route guard
  const routeConfig = ROLE_ROUTES.find((r) => pathname.startsWith(r.prefix));

  if (routeConfig && !routeConfig.roles.includes(decoded.role)) {
    const url = req.nextUrl.clone();
    url.pathname = "/unauthorized";
    url.searchParams.set("message", "You do not have permission to access this page.");
    return NextResponse.redirect(url);
  }

  // 6. Org isolation: non-super_admin users must have an organizationId
  // (API routes enforce this more strictly via withAuth HOF)
  if (
    decoded.role !== "super_admin" &&
    pathname.startsWith("/dashboard") &&
    !decoded.organizationId
  ) {
    return redirectToLogin(req, "Your account is not linked to an organization. Contact your administrator.");
  }

  // 7. Org setup guard: org_admin who hasn't completed setup → redirect to wizard
  if (
    decoded.role === "org_admin" &&
    decoded.isSetupComplete === false &&
    !pathname.startsWith("/dashboard/org-setup")
  ) {
    const url = req.nextUrl.clone();
    url.pathname = "/dashboard/org-setup";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

// ─── Helper ──────────────────────────────────────────────────────────────────
function redirectToLogin(req, message) {
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("message", message);
  return NextResponse.redirect(url);
}

// Apply to all routes except API (API routes self-guard via withAuth HOF)
export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|api/).*)"],
};

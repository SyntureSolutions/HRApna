/**
 * src/lib/auth/withAuth.js
 *
 * Higher-Order Function (HOF) that wraps Next.js API route handlers
 * to enforce authentication and role-based access control.
 *
 * Usage:
 *   export const GET = withAuth(handler, { roles: ["hr", "admin", "org_admin"] });
 *   export const POST = withAuth(handler, { roles: ["hr"] });
 *
 * The wrapped handler receives an enhanced request object with:
 *   req.session  — the decoded JWT payload
 *   req.orgId    — the organizationId string from the token (for convenience)
 */
import { NextResponse } from "next/server";
import { getSession } from "./getSession";

/**
 * @param {Function} handler - async (req, context) => NextResponse
 * @param {object}  options
 * @param {string[]} options.roles         - Allowed roles (empty = any authenticated user)
 * @param {boolean} [options.requireOrg]   - If true, reject requests without an organizationId
 *                                           (super_admin is always exempt from this)
 * @returns {Function} wrapped Next.js route handler
 */
export function withAuth(handler, options = {}) {
  const { roles = [], requireOrg = false } = options;

  return async function wrappedHandler(req, context) {
    const session = await getSession();

    // 1. Not authenticated
    if (!session) {
      return NextResponse.json(
        { message: "Unauthorized. Please log in." },
        { status: 401 }
      );
    }

    // 2. Role check
    if (roles.length > 0 && !roles.includes(session.role)) {
      return NextResponse.json(
        { message: `Forbidden. Required role(s): ${roles.join(", ")}` },
        { status: 403 }
      );
    }

    // 3. Org isolation check (skip for super_admin)
    if (requireOrg && session.role !== "super_admin" && !session.organizationId && !session.organization) {
      return NextResponse.json(
        { message: "Forbidden. No organization associated with your account." },
        { status: 403 }
      );
    }

    // 4. Attach session to request object for use in the handler
    req.session = session;
    req.orgId = session.organizationId || session.organization || null;

    return handler(req, context);
  };
}

/**
 * Shorthand helpers for common role sets
 */
export const withSuperAdmin = (handler) =>
  withAuth(handler, { roles: ["super_admin"] });

export const withOrgAdmin = (handler) =>
  withAuth(handler, { roles: ["org_admin"], requireOrg: true });

export const withHR = (handler) =>
  withAuth(handler, { roles: ["hr", "admin", "org_admin"], requireOrg: true });

export const withSupervisor = (handler) =>
  withAuth(handler, { roles: ["supervisor", "hr", "admin", "org_admin"], requireOrg: true });

export const withEmployee = (handler) =>
  withAuth(handler, {
    roles: ["employee", "supervisor", "hr", "admin", "org_admin"],
    requireOrg: true,
  });

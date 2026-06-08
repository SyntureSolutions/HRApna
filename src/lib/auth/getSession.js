/**
 * src/lib/auth/getSession.js
 *
 * Shared utility to extract and validate the session from the authToken cookie.
 * Works in Next.js API route handlers (Node.js runtime, NOT Edge).
 * Returns null if the token is missing or invalid.
 */
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET;

/**
 * @returns {Promise<object|null>} Decoded JWT payload or null
 *
 * Token payload shape (set at login):
 * {
 *   id: string,           // User or Employee MongoDB _id
 *   role: string,         // "super_admin"|"org_admin"|"hr"|"admin"|"supervisor"|"employee"
 *   organizationId: string|null,
 *   ...other optional fields
 * }
 */
export async function getSession() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("authToken")?.value;

    if (!token) return null;
    if (!JWT_SECRET) {
      console.error("[getSession] JWT_SECRET not configured.");
      return null;
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    return decoded;
  } catch (err) {
    // Token expired, tampered, etc.
    return null;
  }
}

/**
 * Check whether the session belongs to a specific role or one of a set of roles.
 * @param {object} session - Decoded session from getSession()
 * @param {string|string[]} allowedRoles
 * @returns {boolean}
 */
export function hasRole(session, allowedRoles) {
  if (!session) return false;
  const roles = Array.isArray(allowedRoles) ? allowedRoles : [allowedRoles];
  return roles.includes(session.role);
}

/**
 * Convenience: check that session.organizationId matches an expected org.
 * Super admins are exempt from this check.
 * @param {object} session
 * @param {string} organizationId
 * @returns {boolean}
 */
export function belongsToOrg(session, organizationId) {
  if (!session) return false;
  if (session.role === "super_admin") return true; // super_admin can access any org
  return String(session.organizationId) === String(organizationId);
}

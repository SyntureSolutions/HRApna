/**
 * src/lib/leads/validate.js
 *
 * Shared validation for landing-page lead forms.
 * Used by the client form (instant feedback) and the /api/leads route (source of truth).
 */

export const EMPLOYEE_COUNT_OPTIONS = ["1-50", "51-100", "101-200", "201-500", "501-1000", "1000+"];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[6-9]\d{9}$/;

/**
 * @param {object} input - raw form values
 * @returns {{ values: object, errors: object }} trimmed values and a field -> message map
 */
export function validateLead(input = {}) {
  const values = {
    email: String(input.email || "").trim().toLowerCase(),
    phone: String(input.phone || "").replace(/\D/g, "").slice(-10),
    employeeCount: String(input.employeeCount || "").trim(),
    fullName: String(input.fullName || "").trim().replace(/\s+/g, " "),
    city: String(input.city || "").trim(),
  };

  const errors = {};
  if (!EMAIL_RE.test(values.email) || values.email.length > 120) errors.email = "Enter a valid work email.";
  if (!PHONE_RE.test(values.phone)) errors.phone = "Enter a valid 10-digit mobile number.";
  if (!EMPLOYEE_COUNT_OPTIONS.includes(values.employeeCount)) errors.employeeCount = "Select your team size.";
  if (values.fullName.length < 2 || values.fullName.length > 80) errors.fullName = "Enter your full name.";
  if (values.city.length < 2 || values.city.length > 60) errors.city = "Enter your city.";

  return { values, errors };
}

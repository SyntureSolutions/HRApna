/** Server helpers for /api/performance/* */
import { NextResponse } from "next/server";
import mongoose from "mongoose";
import dbConnect from "@/lib/db/connect";
import Organization from "@/lib/db/models/Organization";
import User from "@/lib/db/models/User";
import Notification from "@/lib/db/models/notifications/NotificationConfig";
import { withAuth } from "@/lib/auth/withAuth";
import { averageAchievement } from "./scoring";
import { HR_ROLES, isPeriod } from "./constants";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Throw inside a handler to answer with a specific status. */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function guarded(handler) {
  return async (req, context) => {
    try {
      await dbConnect();
      const params = (await context?.params) || {};
      if (params.id && !mongoose.isValidObjectId(params.id)) throw new ApiError(404, "Not found.");
      return NextResponse.json(await handler(req, params));
    } catch (err) {
      if (err instanceof ApiError) return NextResponse.json({ message: err.message }, { status: err.status });
      if (err?.name === "VersionError") {
        return NextResponse.json({ message: "This review was changed in another window. Reload and try again." }, { status: 409 });
      }
      console.error("[Performance]", err);
      return NextResponse.json({ message: "Something went wrong. Please try again." }, { status: 500 });
    }
  };
}

/** HR panel endpoints. `req.org` is the caller's Organization; every query must be scoped by it. */
export const hrRoute = (handler) =>
  withAuth(
    guarded(async (req, params) => {
      req.org = await resolveOrg(req.orgId);
      return handler(req, params);
    }),
    { roles: HR_ROLES, requireOrg: true }
  );

/** Self-service endpoints. `req.employeeRecordId` is always the caller's own Employee record. */
export const employeeRoute = (handler) =>
  withAuth(
    guarded(async (req, params) => {
      req.employeeRecordId = ownEmployeeId(req.session);
      return handler(req, params);
    }),
    { roles: ["employee", "supervisor", ...HR_ROLES] }
  );

export const ownEmployeeId = (session) => {
  const id = session.employeeRecordId || session.id;
  return mongoose.isValidObjectId(id) ? String(id) : null;
};

/** Older accounts carry the organization's name in the token instead of its id. */
async function resolveOrg(orgId) {
  const org = mongoose.isValidObjectId(orgId)
    ? await Organization.findById(orgId).select("name").lean()
    : await Organization.findOne({ name: new RegExp(`^${escapeRegex(String(orgId))}$`, "i") }).select("name").lean();
  if (!org) throw new ApiError(400, "Your account is not linked to a valid organization.");
  return org;
}

/** Active employees of an organization, including legacy records linked by name only. */
export const orgEmployeeFilter = (org) => ({
  status: "Active",
  $or: [
    { "jobDetails.organizationId": org._id },
    {
      "jobDetails.organizationId": null,
      "jobDetails.organization": new RegExp(`^${escapeRegex(org.name)}$`, "i"),
    },
  ],
});

/** Reads and validates a JSON object body. */
export async function readBody(req) {
  const body = await req.json().catch(() => null);
  if (!body || typeof body !== "object") throw new ApiError(400, "Invalid request.");
  return body;
}

export const cleanText = (v, max = 3000) => String(v ?? "").trim().slice(0, max);

/** A 1–5 whole-number rating, or null when left blank. */
export function parseRating(v) {
  if (v === null || v === undefined || v === "") return null;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1 || n > 5) throw new ApiError(400, "Ratings must be whole numbers from 1 to 5.");
  return n;
}

export function parseDueDate(v) {
  if (!v) return undefined;
  const d = new Date(v);
  if (Number.isNaN(d.getTime())) throw new ApiError(400, "Invalid due date.");
  return d;
}

export function periodRange(searchParams) {
  const from = searchParams.get("from");
  const to = searchParams.get("to");
  const range = {};
  if (isPeriod(from)) range.$gte = from;
  if (isPeriod(to)) range.$lte = to;
  return Object.keys(range).length ? { period: range } : {};
}

/** What the employee may see: HR's evaluation stays hidden until it is published. */
export function employeeView(review) {
  const r = { ...review, achievement: averageAchievement(review.kpis) };
  if (r.status === "Published") return r;
  const strip = ({ hrRating, hrComment, ...rest }) => rest;
  r.kpis = r.kpis.map(strip);
  r.categories = r.categories.map((c) => ({ ...c, questions: c.questions.map(strip) }));
  for (const f of ["hrFeedback", "improvementSuggestions", "finalScore", "finalizedAt", "evaluatedBy"]) delete r[f];
  // Employees only need to know that HR has it
  if (["Under Review", "Finalized"].includes(r.status)) r.status = "Submitted";
  return r;
}

/** What HR may see: an unsubmitted self-appraisal is the employee's private draft. */
export function hrView(review) {
  if (!["Assigned", "In Progress"].includes(review.status)) {
    return { ...review, achievement: averageAchievement(review.kpis) };
  }
  const strip = ({ actual, selfRating, selfComment, ...rest }) => rest;
  return {
    ...review,
    achievement: null,
    employeeComment: undefined,
    kpis: review.kpis.map(strip),
    categories: review.categories.map((c) => ({ ...c, questions: c.questions.map(strip) })),
  };
}

/**
 * In-app notifications to employees. The bell matches on the login id, which is
 * the User record when the employee has one, so both ids are stored. Never throws.
 * @param {{employee: object, title: string, message: string, link: string}[]} items
 */
export async function notifyEmployees(org, items) {
  try {
    if (!items.length) return;
    const codes = items.map((i) => i.employee.employeeId).filter(Boolean);
    const emails = items.map((i) => i.employee.personalDetails?.email?.toLowerCase()).filter(Boolean);
    const users = await User.find({ $or: [{ employeeId: { $in: codes } }, { email: { $in: emails } }] })
      .select("employeeId email").lean();
    const byCode = new Map(users.filter((u) => u.employeeId).map((u) => [u.employeeId, u._id]));
    const byEmail = new Map(users.filter((u) => u.email).map((u) => [u.email.toLowerCase(), u._id]));

    await Notification.insertMany(items.map(({ employee, title, message, link }) => ({
      type: "performance-review",
      title,
      message,
      organization: org._id,
      employee: employee._id,
      recipient: byCode.get(employee.employeeId) || byEmail.get(employee.personalDetails?.email?.toLowerCase()),
      details: { link, linkLabel: "Open appraisal" },
    })));
  } catch (err) {
    console.error("[Performance] notifyEmployees failed:", err);
  }
}

/** One org-wide notification that all HR users of the organization see. Never throws. */
export async function notifyHR(organization, { title, message, link }) {
  try {
    await Notification.create({
      type: "performance-submission", title, message, organization,
      details: { link, linkLabel: "Open evaluation" },
    });
  } catch (err) {
    console.error("[Performance] notifyHR failed:", err);
  }
}

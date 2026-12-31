import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Organization from "@/lib/db/models/Organization";
import Notification from "@/lib/db/models/notifications/NotificationConfig";
import jwt from "jsonwebtoken";

export const dynamic = 'force-dynamic';

const JWT_SECRET = process.env.JWT_SECRET;

async function getUserFromRequest(req) {
    const token = req.cookies.get("authToken")?.value || req.cookies.get("employee_token")?.value;
    if (!token) return null;
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        return decoded;
    } catch (error) {
        return null;
    }
}

// GET - Fetch user notifications
export async function GET(req) {
    await dbConnect();
    const user = await getUserFromRequest(req);

    if (!user) {
        console.log("🔔 [Notification API] Unauthorized - No User");
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    console.log("🔔 [Notification API] Request from User:", user.id, "Role:", user.role, "Org:", user.organization);

    try {
        let query = {};

        if (user.role === 'super_admin') {
            // Super Admin ONLY sees specific system-wide alerts and things explicitly directed to them
            query = {
                $or: [
                    { recipient: user.id },
                    { type: { $in: ['system', 'threshold-exceeded', 'attendance-report', 'bonus', 'salary-payout'] } }
                ]
            };
        } else if (user.role === 'hr' || user.role === 'admin' || user.role === 'org_admin') {
            // HR/Admin sees notifications addressed to them, or general org-level HR notifications
            let orgFilter = { type: { $in: ['leave-request', 'reimbursement-request', 'helpdesk-ticket', 'performance-submission'] } };
            
            if (user.organization) {
                orgFilter.organization = user.organization;
            } else if (user.role === 'admin' || user.role === 'super_admin') {
                // If they are admin/super_admin with no specific organization, they shouldn't see daily HR workflow spam
                orgFilter = null;
            }

            const orConditions = [
                { recipient: user.id },
                { employee: user.id }
            ];

            if (orgFilter) {
                orConditions.push(orgFilter);
            }

            query = { $or: orConditions };
        } else {
            // Everyone else sees notifications directed to them (as recipient or employee)
            query = { $or: [{ recipient: user.id }, { employee: user.id }] };
        }

        console.log("🔔 [Notification API] Query Built:", JSON.stringify(query));

        const notifications = await Notification.find(query)
            .populate('organization', 'name')
            // .populate('employee', 'personalDetails') // Optional: populate employee info if needed
            .sort({ createdAt: -1 })
            .limit(50);
            
        console.log(`🔔 [Notification API] Found ${notifications.length} notifications`);

        const formattedNotifications = notifications.map(notification => ({
            _id: notification._id,
            type: notification.type,
            title: notification.title,
            message: notification.message,
            priority: notification.priority,
            read: notification.read,
            createdAt: notification.createdAt,
            organization: notification.organization?.name || null,
            details: notification.details
        }));

        return NextResponse.json({
            success: true,
            notifications: formattedNotifications
        });

    } catch (error) {
        console.error("Error fetching notifications:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}

// PUT - Mark as read
export async function PUT(req) {
    await dbConnect();
    const user = await getUserFromRequest(req);
    if (!user) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        const { notificationId } = await req.json();

        // Ensure user owns the notification or is admin
        const notification = await Notification.findById(notificationId);
        if (!notification) {
            return NextResponse.json({ message: "Notification not found" }, { status: 404 });
        }

        if (user.role !== 'super_admin' && user.role !== 'admin' && user.role !== 'hr' && user.role !== 'org_admin' && notification.employee?.toString() !== user.id && notification.recipient?.toString() !== user.id) {
            return NextResponse.json({ message: "Unauthorized" }, { status: 403 });
        }

        notification.read = true;
        await notification.save();

        return NextResponse.json({
            success: true,
            message: 'Notification marked as read'
        });

    } catch (error) {
        console.error("Error updating notification:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}

import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Notification from "@/lib/db/models/notifications/NotificationConfig";
import jwt from "jsonwebtoken";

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

export async function PUT(req) {
    await dbConnect();
    const user = await getUserFromRequest(req);
    if (!user) {
        return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    try {
        let query = {};
        if (user.role === 'super_admin') {
            query = { read: false };
        } else {
            query = { read: false, $or: [{ recipient: user.id }, { employee: user.id }] };
        }

        await Notification.updateMany(query, { $set: { read: true } });

        return NextResponse.json({
            success: true,
            message: 'All notifications marked as read'
        });

    } catch (error) {
        console.error("Error marking all notifications as read:", error);
        return NextResponse.json({ message: "Internal Server Error" }, { status: 500 });
    }
}

import { NextResponse } from "next/server";
import connectDB from "@/lib/db/connect";
import Opportunity from "@/lib/db/models/sales/Opportunity";
import Activity from "@/lib/db/models/sales/Activity";
import Lead from "@/lib/db/models/sales/Lead";
import Account from "@/lib/db/models/sales/Account";
import SalesUser from "@/lib/db/models/sales/SalesUser";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET;

const getUserFromCookies = (req) => {
    const token = req.cookies.get("authToken")?.value;
    if (!token) return null;
    try {
        return jwt.verify(token, JWT_SECRET);
    } catch (e) {
        return null;
    }
};

export async function GET(req) {
    try {
        const user = getUserFromCookies(req);
        if (!user || (!user.isSales && user.role !== "admin")) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        await connectDB();

        // Scope data per user role
        const isExec = user.role === "Sales Executive";
        const oppFilter = isExec ? { owner: user.id } : {};
        const actFilter = isExec ? { createdBy: user.id } : {};
        const leadFilter = isExec ? { assignedSalesUser: user.id } : {};

        // 1. Active Deals — opportunities not closed
        const activeDeals = await Opportunity.countDocuments({
            ...oppFilter,
            stage: { $nin: ["Closed Won", "Closed Lost"] },
        });

        // 2. Pipeline Value — sum of dealValue across active opportunities
        const pipelineAgg = await Opportunity.aggregate([
            {
                $match: {
                    ...oppFilter,
                    stage: { $nin: ["Closed Won", "Closed Lost"] },
                },
            },
            { $group: { _id: null, total: { $sum: "$dealValue" } } },
        ]);
        const pipelineValue = pipelineAgg[0]?.total || 0;

        // 3. Pending Follow-ups — activities scheduled for today or in the future
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const pendingFollowUps = await Activity.countDocuments({
            ...actFilter,
            date: { $gte: today },
        });

        // 4. Deals Won (This Month)
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

        const dealsWonThisMonth = await Opportunity.countDocuments({
            ...oppFilter,
            stage: "Closed Won",
            updatedAt: { $gte: startOfMonth, $lte: endOfMonth },
        });

        // 5. Recent Pipeline deals (latest 5)
        const recentDeals = await Opportunity.find(oppFilter)
            .sort({ createdAt: -1 })
            .limit(5)
            .populate("accountId", "companyName")
            .lean();

        // 6. Recent Leads (latest 5)
        const recentLeads = await Lead.find(leadFilter)
            .sort({ createdAt: -1 })
            .limit(5)
            .lean();

        return NextResponse.json({
            success: true,
            data: {
                activeDeals,
                pipelineValue,
                pendingFollowUps,
                dealsWonThisMonth,
                recentDeals,
                recentLeads,
            },
        });
    } catch (error) {
        console.error("Dashboard Stats Error:", error);
        return NextResponse.json(
            { success: false, error: error.message },
            { status: 500 }
        );
    }
}

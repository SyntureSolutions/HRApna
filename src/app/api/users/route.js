import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import User from "@/lib/db/models/User";

export async function GET() {
    try {
        await dbConnect();
        
        // Fetch users who are either admins or HR, so they can be assigned to tickets
        const users = await User.find({
            role: { $in: ["admin", "hr", "super_admin"] }
        }).select("_id name email role department");

        return NextResponse.json(users);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

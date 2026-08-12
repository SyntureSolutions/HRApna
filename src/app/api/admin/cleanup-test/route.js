import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Candidate from "@/lib/db/models/recruitment/Candidate";
import Employee from "@/lib/db/models/payroll/Employee";
import OfferLetter from "@/lib/db/models/recruitment/OfferLetter";
import User from "@/lib/db/models/User";

export async function GET(req) {
    try {
        await dbConnect();
        const searchName = "chinmay";
        
        // Delete Candidates
        const candidates = await Candidate.find({ status: { $in: ["Hired", "Offer Sent"] } });
        for (const c of candidates) {
            await OfferLetter.deleteMany({ candidate: c._id });
            await Candidate.deleteOne({ _id: c._id });
        }

        // Delete Employees
        const employees = await Employee.find({ status: "PRE_ONBOARDING" });
        for (const e of employees) {
            await User.deleteMany({ email: e.personalDetails.email });
            await Employee.deleteOne({ _id: e._id });
        }
        
        return NextResponse.json({ message: `Cleanup complete. Deleted Candidates: ${candidates.length}, Employees: ${employees.length}` });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

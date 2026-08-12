import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';
import User from '@/lib/db/models/User';

export async function GET(request) {
    try {
        await dbConnect();
        const users = await User.find({ password: { $exists: true, $ne: null } });
        let count = 0;
        
        for (const u of users) {
            const res = await Employee.updateOne(
                { 'personalDetails.email': u.email },
                { $set: { password: u.password } }
            );
            if (res.modifiedCount > 0) count++;
        }
        
        return NextResponse.json({ message: "Passwords synced successfully", count });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';
import User from '@/lib/db/models/User';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

export async function GET(request) {
    try {
        await dbConnect();
        
        let userCount = 0;
        let empCount = 0;

        // Fix Users
        const users = await User.find({ password: { $exists: true, $ne: null } }).select('+password');
        for (const u of users) {
            if (!u.password.startsWith('$2')) {
                const salt = await bcrypt.genSalt(10);
                u.password = await bcrypt.hash(u.password, salt);
                await u.save();
                userCount++;
            }
        }

        // Fix Employees
        const emps = await Employee.find({ password: { $exists: true, $ne: null } }).select('+password');
        for (const e of emps) {
            if (!e.password.startsWith('$2')) {
                const salt = await bcrypt.genSalt(10);
                e.password = await bcrypt.hash(e.password, salt);
                await e.save();
                empCount++;
            }
        }

        return NextResponse.json({ message: "Plaintext passwords hashed", userCount, empCount });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

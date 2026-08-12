import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';
import User from '@/lib/db/models/User';
import bcrypt from 'bcryptjs';

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();
        const email = body.email;
        const password = body.password;

        const u = await User.findOne({ email }).select('+password');
        const e = await Employee.findOne({ 'personalDetails.email': email }).select('+password');
        
        let uMatch = false;
        let eMatch = false;
        if (u && u.password) uMatch = await bcrypt.compare(password, u.password);
        if (e && e.password) eMatch = await bcrypt.compare(password, e.password);

        return NextResponse.json({ 
            userPasswordExists: !!u?.password, 
            empPasswordExists: !!e?.password,
            userMatch: uMatch,
            empMatch: eMatch,
            empStatus: e?.status
        });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

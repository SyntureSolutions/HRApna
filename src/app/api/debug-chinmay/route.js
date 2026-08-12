import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';
import User from '@/lib/db/models/User';

export const dynamic = 'force-dynamic';

export async function GET(request) {
    try {
        await dbConnect();
        const email = 'chinmaybelpatre@gmail.com';
        
        const u = await User.findOne({ email }).select('+password');
        const uList = await User.find({ email }).select('+password');
        
        const e = await Employee.findOne({ 'personalDetails.email': email }).select('+password');
        const eList = await Employee.find({ 'personalDetails.email': email }).select('+password');

        return NextResponse.json({ 
            userCount: uList.length,
            empCount: eList.length,
            userPassword: u?.password, 
            empPassword: e?.password,
            empStatus: e?.status
        });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

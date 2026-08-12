import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';
import User from '@/lib/db/models/User';
import bcrypt from 'bcryptjs';

export async function POST(request) {
    try {
        await dbConnect();
        
        const email = 'chinmaybelpatre@gmail.com';
        
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('12345678', salt);

        await Employee.updateOne({ 'personalDetails.email': email }, { $set: { password: hashedPassword } });
        await User.updateOne({ email }, { $set: { password: hashedPassword } });

        return NextResponse.json({ message: "Password forcefully set to 12345678 via POST" });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

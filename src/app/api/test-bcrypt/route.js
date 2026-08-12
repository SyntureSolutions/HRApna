import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';
import bcrypt from 'bcryptjs';

export const dynamic = 'force-dynamic';

export async function GET(request) {
    try {
        await dbConnect();
        const employee = await Employee.findOne({ 'personalDetails.email': 'chinmaybelpatre@gmail.com' }).select('+password');
        
        let match1 = false;
        let match2 = false;
        
        if (employee && employee.password) {
            match1 = await bcrypt.compare('12345678', employee.password);
            match2 = await bcrypt.compare('password', employee.password);
        }

        return NextResponse.json({ 
            passwordString: employee?.password,
            length: employee?.password?.length,
            match12345678: match1,
            matchPassword: match2
        });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

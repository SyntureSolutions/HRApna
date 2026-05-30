import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';

export async function GET(request) {
  try {
    await dbConnect();
    const emps = await Employee.find({ 'personalDetails.email': { $regex: /rohit/i } }).select('+password');
    return NextResponse.json({ employees: emps });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Organization from "@/lib/db/models/crm/organization/Organization";
import BusinessUnit from "@/lib/db/models/crm/organization/BusinessUnit";
import Department from "@/lib/db/models/crm/Department/department";
import EmployeeType from "@/lib/db/models/crm/employee/EmployeeType";

import Employee from "@/lib/db/models/payroll/Employee";

export async function GET(request) {
    await dbConnect();
    const emp = await Employee.findOne({ employeeId: 'EMP003' }).select('jobDetails');
    return NextResponse.json({ employee: emp });
}

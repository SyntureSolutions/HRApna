import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';
import Organization from '@/lib/db/models/crm/organization/Organization';

export async function GET(request) {
    try {
        await dbConnect();
        
        const org = await Organization.findOne({ name: /Tech test/i });
        if (!org) return NextResponse.json({ error: "Tech test org not found" });

        const result = await Employee.updateMany(
            { 'jobDetails.organizationId': org._id },
            { 
                $set: { 
                    pfApplicable: "yes",
                    esicApplicable: "yes",
                    otApplicable: "yes"
                } 
            }
        );
        
        return NextResponse.json({
            message: "Updated employees to enable PF/ESIC",
            modifiedCount: result.modifiedCount
        });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

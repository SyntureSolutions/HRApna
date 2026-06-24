import { NextResponse } from 'next/server';
import { withAuth } from '@/lib/auth/withAuth';
import dbConnect from '@/lib/db/connect';
import Payslip from '@/lib/db/models/payroll/Payslip';
import Employee from '@/lib/db/models/payroll/Employee';

// GET payslip by ID
const getHandler = async function(request, context, { params }) {
  try {
      const { id } = await context.params;
      console.log("id", id);
    await dbConnect();
    
    const payslip = await Payslip.findById(id)
      .populate({
        path: 'employee',
        model: Employee
      })
      .populate('generatedBy', 'name email')
      .populate('approvedBy', 'name email');
    
    
    if (!payslip) {
      return NextResponse.json({ error: 'Payslip not found' }, { status: 404 });
    }

    console.log("payslip", payslip);
    
    return NextResponse.json(payslip);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// UPDATE payslip
const putHandler = async function(request, context) {
  try {
    await dbConnect();
    const { id } = await context.params;
    
    const body = await request.json();
    
    // RBAC Check
    const existingForAuth = await Payslip.findById(id);
    if (!existingForAuth) {
      return NextResponse.json({ error: 'Payslip not found' }, { status: 404 });
    }
    if (request.orgId && request.session?.role !== "super_admin" && existingForAuth.organizationId && existingForAuth.organizationId.toString() !== request.orgId) {
      return NextResponse.json({ error: 'Unauthorized to modify this payslip' }, { status: 403 });
    }
    
    const payslip = await Payslip.findByIdAndUpdate(
      id,
      body,
      { new: true, runValidators: true }
    )
      .populate('employee')
      .populate('generatedBy', 'name email')
      .populate('approvedBy', 'name email');
    
    if (!payslip) {
      return NextResponse.json({ error: 'Payslip not found' }, { status: 404 });
    }
    
    return NextResponse.json(payslip);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE payslip
const deleteHandler = async function(request, context) {
  try {
    await dbConnect();
    const { id } = await params;
    
    
      // RBAC Check
      const existingForAuth = await Payslip.findById(id);
      if (!existingForAuth) {
        return NextResponse.json({ error: 'Payslip not found' }, { status: 404 });
      }
      if (request.orgId && request.session?.role !== "super_admin" && existingForAuth.organizationId && existingForAuth.organizationId.toString() !== request.orgId) {
        return NextResponse.json({ error: 'Unauthorized to delete this payslip' }, { status: 403 });
      }
      
      const payslip = await Payslip.findByIdAndDelete(id);
    
    if (!payslip) {
      return NextResponse.json({ error: 'Payslip not found' }, { status: 404 });
    }
    
    return NextResponse.json({ message: 'Payslip deleted successfully' });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
export const GET = withAuth(getHandler, { roles: ["hr", "admin", "super_admin", "org_admin", "employee"] });

export const PUT = withAuth(putHandler, { roles: ["hr", "admin", "super_admin", "org_admin"] });

export const DELETE = withAuth(deleteHandler, { roles: ["hr", "admin", "super_admin", "org_admin"] });

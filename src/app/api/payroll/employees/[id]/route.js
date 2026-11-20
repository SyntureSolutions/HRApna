
import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';
import User from '@/lib/db/models/User';
import Department from '@/lib/db/models/crm/Department/department';
import EmployeeCategory from '@/lib/db/models/crm/employee/EmployeeCategory';
import EmployeeType from '@/lib/db/models/crm/employee/EmployeeType';
import Organization from '@/lib/db/models/crm/organization/Organization';
import BusinessUnit from '@/lib/db/models/crm/organization/BusinessUnit';
import Team from '@/lib/db/models/crm/organization/Team';
import CostCenter from '@/lib/db/models/finance/CostCenter';
import Asset from '@/lib/db/models/Asset';
import { logActivity } from '@/lib/logger';
import bcrypt from 'bcryptjs';

// Helper function to clean ObjectId fields
const cleanObjectIdFields = (data) => {
  const cleaned = { ...data };

  if (cleaned.jobDetails) {
    if (cleaned.jobDetails.departmentId === '' || !cleaned.jobDetails.departmentId) {
      cleaned.jobDetails.departmentId = null;
    }
    if (cleaned.jobDetails.organizationId === '' || !cleaned.jobDetails.organizationId) {
      cleaned.jobDetails.organizationId = null;
    }
    if (cleaned.jobDetails.reportingManager === '' || !cleaned.jobDetails.reportingManager) {
      cleaned.jobDetails.reportingManager = null;
    }
    // Clean new ObjectId fields
    if (cleaned.jobDetails.teamLead === '' || !cleaned.jobDetails.teamLead) {
      cleaned.jobDetails.teamLead = null;
    }
    if (cleaned.jobDetails.supervisorId === '' || !cleaned.jobDetails.supervisorId) {
      cleaned.jobDetails.supervisorId = null;
    }
    // Clean nested hierarchy ObjectId fields
    if (cleaned.jobDetails.employeeTypeId === '' || !cleaned.jobDetails.employeeTypeId) {
      cleaned.jobDetails.employeeTypeId = null;
    }
    if (cleaned.jobDetails.categoryId === '' || !cleaned.jobDetails.categoryId) {
      cleaned.jobDetails.categoryId = null;
    }
    if (cleaned.jobDetails.businessUnitId === '' || !cleaned.jobDetails.businessUnitId) {
      cleaned.jobDetails.businessUnitId = null;
    }
    if (cleaned.jobDetails.teamId === '' || !cleaned.jobDetails.teamId) {
      cleaned.jobDetails.teamId = null;
    }
    if (cleaned.jobDetails.costCenterId === '' || !cleaned.jobDetails.costCenterId) {
      cleaned.jobDetails.costCenterId = null;
    }
    if (cleaned.jobDetails.businessUnitId === '' || !cleaned.jobDetails.businessUnitId) {
      cleaned.jobDetails.businessUnitId = null;
    }
    if (cleaned.jobDetails.teamId === '' || !cleaned.jobDetails.teamId) {
      cleaned.jobDetails.teamId = null;
    }
    if (cleaned.jobDetails.assignedOfficeId === '' || !cleaned.jobDetails.assignedOfficeId) {
      cleaned.jobDetails.assignedOfficeId = null;
    }
    if (cleaned.jobDetails.defaultShift === '' || !cleaned.jobDetails.defaultShift) {
      cleaned.jobDetails.defaultShift = null;
    }
  }

  if (cleaned.attendanceApproval) {
    if (cleaned.attendanceApproval.shift1Supervisor === '' || !cleaned.attendanceApproval.shift1Supervisor) {
      cleaned.attendanceApproval.shift1Supervisor = null;
    }
    if (cleaned.attendanceApproval.shift2Supervisor === '' || !cleaned.attendanceApproval.shift2Supervisor) {
      cleaned.attendanceApproval.shift2Supervisor = null;
    }
  }

  return cleaned;
};

// GET single employee
export async function GET(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    let employee = await Employee.findById(id)
      .populate('jobDetails.reportingManager', 'personalDetails.firstName personalDetails.lastName employeeId')
      .populate('jobDetails.departmentId', 'departmentName')
      .populate('jobDetails.organizationId', 'name')
      .populate('jobDetails.businessUnitId', 'name')
      .populate('jobDetails.teamId', 'name')
      .populate('jobDetails.costCenterId', 'name code')
      .populate('attendanceApproval.shift1Supervisor', 'personalDetails.firstName personalDetails.lastName employeeId')
      .populate('attendanceApproval.shift2Supervisor', 'personalDetails.firstName personalDetails.lastName employeeId')
      .populate('jobDetails.employeeTypeId', 'employeeType')
      .populate('jobDetails.categoryId', 'employeeCategory')
      .populate('jobDetails.defaultShift', 'name startTime endTime color');

    if (!employee) {
      try {
        const user = await User.findById(id);
        if (user) {
          employee = await Employee.findOne({
            $or: [
              ...(user.employeeId ? [{ employeeId: user.employeeId }] : []),
              ...(user.email ? [{ email: user.email }, { 'personalDetails.email': user.email }] : [])
            ]
          })
            .populate('jobDetails.reportingManager', 'personalDetails.firstName personalDetails.lastName employeeId')
            .populate('jobDetails.departmentId', 'departmentName')
            .populate('jobDetails.organizationId', 'name')
            .populate('jobDetails.businessUnitId', 'name')
            .populate('jobDetails.teamId', 'name')
            .populate('jobDetails.costCenterId', 'name code')
            .populate('attendanceApproval.shift1Supervisor', 'personalDetails.firstName personalDetails.lastName employeeId')
            .populate('attendanceApproval.shift2Supervisor', 'personalDetails.firstName personalDetails.lastName employeeId')
            .populate('jobDetails.employeeTypeId', 'employeeType')
            .populate('jobDetails.categoryId', 'employeeCategory')
            .populate('jobDetails.defaultShift', 'name startTime endTime color');
        }
      } catch (lookupErr) {
        console.warn('Fallback User lookup error:', lookupErr.message);
      }
    }

    if (!employee) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    return NextResponse.json(employee);
  } catch (error) {
    console.error('❌ Error in GET /api/payroll/employees/[id]:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// UPDATE employee
export async function PUT(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();
    console.log("📥 Updating employee with data:", JSON.stringify(body, null, 2));

    // Check if employee exists
    const existingEmployee = await Employee.findById(id);
    if (!existingEmployee) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    // Check if email is being changed and if it already exists
    if (body.personalDetails?.email && body.personalDetails.email !== existingEmployee.personalDetails.email) {
      const existingEmail = await Employee.findOne({
        'personalDetails.email': body.personalDetails.email,
        _id: { $ne: params.id }
      });

      if (existingEmail) {
        return NextResponse.json(
          { error: 'Email already exists' },
          { status: 400 }
        );
      }
    }

    // Clean ObjectId fields
    const cleanedBody = cleanObjectIdFields(body);
    const updateData = {
      ...cleanedBody,

      role: cleanedBody.role || existingEmployee.role || 'employee',
      // Password update requires special handling usually, but if sent here, it will be hashed by pre-save if we were using .save(). 
      // specific findByIdAndUpdate bypasses pre-save hooks unless we use { runValidators: true } which doesn't trigger hooks.
      // Ideally password update should be a separate endpoint or we load -> set -> save.
      password: cleanedBody.password ? await bcrypt.hash(cleanedBody.password, 10) : existingEmployee.password,
      isCompliant: (cleanedBody.isCompliant !== undefined) ? cleanedBody.isCompliant : existingEmployee.isCompliant,
      isTDSApplicable: (cleanedBody.isTDSApplicable !== undefined) ? cleanedBody.isTDSApplicable : existingEmployee.isTDSApplicable,

      // Personal Details
      personalDetails: {
        ...existingEmployee.personalDetails, // properties not in schema but in DB?
        ...cleanedBody.personalDetails,
        // Ensure nesting merging
        bloodGroup: cleanedBody.personalDetails?.bloodGroup || existingEmployee.personalDetails?.bloodGroup || '',
        address: cleanedBody.personalDetails?.currentAddress || cleanedBody.personalDetails?.address || existingEmployee.personalDetails?.address || {},
        permanentAddress: cleanedBody.personalDetails?.permanentAddress || existingEmployee.personalDetails?.permanentAddress || {},
        temporaryAddress: cleanedBody.personalDetails?.temporaryAddress || existingEmployee.personalDetails?.temporaryAddress || {},
      },

      // New fields from form
      experienceType: cleanedBody.experienceType || existingEmployee.experienceType || '',
      workingHr: (cleanedBody.workingHr !== undefined) ? cleanedBody.workingHr : existingEmployee.workingHr,
      otApplicable: cleanedBody.otApplicable || existingEmployee.otApplicable || 'no',
      esicApplicable: cleanedBody.esicApplicable || existingEmployee.esicApplicable || 'no',
      pfApplicable: cleanedBody.pfApplicable || existingEmployee.pfApplicable || 'no',
      probation: cleanedBody.probation || existingEmployee.probation || 'no',
      isAttending: cleanedBody.isAttending || existingEmployee.isAttending || 'no',

      // Job details
      jobDetails: {
        ...(existingEmployee.jobDetails?.toObject ? existingEmployee.jobDetails.toObject() : existingEmployee.jobDetails),
        ...cleanedBody.jobDetails,
        departmentId: cleanedBody.jobDetails?.departmentId || existingEmployee.jobDetails?.departmentId,
        organizationId: cleanedBody.jobDetails?.organizationId || existingEmployee.jobDetails?.organizationId,
        reportingManager: cleanedBody.jobDetails?.reportingManager || existingEmployee.jobDetails?.reportingManager,
        employmentType: cleanedBody.jobDetails?.employmentType || existingEmployee.jobDetails?.employmentType || 'Full-Time',
        teamLead: (cleanedBody.jobDetails?.teamLead !== undefined) ? cleanedBody.jobDetails.teamLead : existingEmployee.jobDetails?.teamLead,
        supervisor: (cleanedBody.jobDetails?.supervisor !== undefined) ? cleanedBody.jobDetails.supervisor : existingEmployee.jobDetails?.supervisor,
        workLocation: cleanedBody.jobDetails?.workLocation || existingEmployee.jobDetails?.workLocation || '',
        // Nested hierarchy fields
        // Nested hierarchy fields
        employeeTypeId: cleanedBody.jobDetails?.employeeTypeId || existingEmployee.jobDetails?.employeeTypeId,
        categoryId: cleanedBody.jobDetails?.categoryId || existingEmployee.jobDetails?.categoryId,
        businessUnitId: cleanedBody.jobDetails?.businessUnitId || existingEmployee.jobDetails?.businessUnitId,
        teamId: cleanedBody.jobDetails?.teamId || existingEmployee.jobDetails?.teamId,
        costCenterId: cleanedBody.jobDetails?.costCenterId || existingEmployee.jobDetails?.costCenterId,
        assignedOfficeId: cleanedBody.jobDetails?.assignedOfficeId || existingEmployee.jobDetails?.assignedOfficeId,
        biometricDeviceId: cleanedBody.jobDetails?.biometricDeviceId || existingEmployee.jobDetails?.biometricDeviceId,
      },

      // Attendance approval
      attendanceApproval: {
        required: cleanedBody.attendanceApproval?.required || existingEmployee.attendanceApproval?.required || 'no',
        shift1Supervisor: cleanedBody.attendanceApproval?.shift1Supervisor || existingEmployee.attendanceApproval?.shift1Supervisor || null,
        shift2Supervisor: cleanedBody.attendanceApproval?.shift2Supervisor || existingEmployee.attendanceApproval?.shift2Supervisor || null,
      },

      // Salary Details (Merge)
      salaryDetails: {
        ...(existingEmployee.salaryDetails || {}),
        ...cleanedBody.salaryDetails,
        bankAccount: {
          ...(existingEmployee.salaryDetails?.bankAccount || {}),
          ...(cleanedBody.salaryDetails?.bankAccount || {}),
          branchAddress: cleanedBody.salaryDetails?.bankAccount?.branchAddress || existingEmployee.salaryDetails?.bankAccount?.branchAddress || ''
        }
      },

      // Documents - merge if provided, otherwise keep existing
      documents: cleanedBody.documents || existingEmployee.documents || [],

      // Status
      status: cleanedBody.status || existingEmployee.status || 'Active',

      // Payslip Structure
      payslipStructure: cleanedBody.payslipStructure ? {
        ...cleanedBody.payslipStructure,
      } : existingEmployee.payslipStructure,
      
      // Leave Quotas
      leaveQuotas: cleanedBody.leaveQuotas ? {
        Casual: Number(cleanedBody.leaveQuotas.Casual ?? existingEmployee.leaveQuotas?.Casual ?? 12),
        Sick: Number(cleanedBody.leaveQuotas.Sick ?? existingEmployee.leaveQuotas?.Sick ?? 12),
        Earned: Number(cleanedBody.leaveQuotas.Earned ?? existingEmployee.leaveQuotas?.Earned ?? 15)
      } : existingEmployee.leaveQuotas
    };

    console.log("📝 Final update data:", JSON.stringify(updateData, null, 2));

    const employee = await Employee.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
        context: 'query'
      }
    )
      .populate('jobDetails.reportingManager', 'personalDetails.firstName personalDetails.lastName employeeId')
      .populate('jobDetails.departmentId', 'departmentName')
      .populate('jobDetails.organizationId', 'name')
      .populate('jobDetails.businessUnitId', 'name')
      .populate('jobDetails.teamId', 'name')
      .populate('jobDetails.costCenterId', 'name code')
      .populate('attendanceApproval.shift1Supervisor', 'personalDetails.firstName personalDetails.lastName employeeId')
      .populate('attendanceApproval.shift2Supervisor', 'personalDetails.firstName personalDetails.lastName employeeId')
      .populate('jobDetails.employeeTypeId', 'employeeType')
      .populate('jobDetails.categoryId', 'employeeCategory')
      .populate('jobDetails.defaultShift', 'name startTime endTime color')

    if (!employee) {
      return NextResponse.json({ error: 'Employee not found after update' }, { status: 404 });
    }

    // If employee status changed to a non-active state, unassign all their assets
    if (updateData.status && updateData.status !== 'Active') {
      console.log(`Employee status is ${updateData.status}, unassigning assets for ${employee.employeeId}`);
      await Asset.updateMany(
        { assignedTo: employee.employeeId },
        { $set: { assignedTo: null, status: 'Available' } }
      );
    }

    console.log("✅ Employee updated successfully:", employee.employeeId);
    console.log("📊 Updated details:", {
      id: employee._id,
      employeeId: employee.employeeId,
      name: `${employee.personalDetails.firstName} ${employee.personalDetails.lastName}`,
      category: employee.category,
      experienceType: employee.experienceType,
      workingHr: employee.workingHr,
      documents: employee.documents?.length || 0
    });

    // Log activity
    let performer = null;
    if (body.updatedBy) {
      performer = await User.findById(body.updatedBy);
    }

    await logActivity({
      action: "updated",
      entity: "Employee",
      entityId: employee.employeeId,
      description: `Updated employee: ${employee.personalDetails.firstName} ${employee.personalDetails.lastName} (${employee.employeeId})`,
      performedBy: {
        userId: body.updatedBy,
        name: performer?.name || "Admin/User",
        email: performer?.email,
        role: performer?.role
      },
      details: {
        updates: Object.keys(updateData) // Basic tracking of what changed fields
      },
      req: request
    });

    return NextResponse.json(employee);
  } catch (error) {
    console.error('❌ Error in PUT /api/payroll/employees/[id]:', error);
    return NextResponse.json({
      error: error.message,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
    }, { status: 500 });
  }
}

// PATCH - Partial update (used for status toggle)
export async function PATCH(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    const body = await request.json();

    if (!body.status) {
      return NextResponse.json({ error: 'Status is required' }, { status: 400 });
    }

    console.log(`🔄 Patching employee status to ${body.status}:`, id);

    const employee = await Employee.findByIdAndUpdate(
      id,
      {
        status: body.status,
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!employee) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    console.log("✅ Employee status updated:", employee.status);

    // If employee status changed to a non-active state, unassign all their assets
    if (employee.status !== 'Active') {
      console.log(`Employee status is ${employee.status}, unassigning assets for ${employee.employeeId}`);
      await Asset.updateMany(
        { assignedTo: employee.employeeId },
        { $set: { assignedTo: null, status: 'Available' } }
      );
    }

    await logActivity({
      action: "updated",
      entity: "Employee",
      entityId: employee.employeeId,
      description: `Updated employee status to ${body.status}: ${employee.personalDetails.firstName} ${employee.personalDetails.lastName}`,
      performedBy: {
        userId: body.updatedBy
      },
      details: {
        status: body.status
      },
      req: request
    });

    return NextResponse.json(employee);

  } catch (error) {
    console.error('❌ Error in PATCH /api/payroll/employees/[id]:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// DELETE employee (soft delete or permanent delete)
export async function DELETE(request, { params }) {
  try {
    await dbConnect();
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const isPermanent = searchParams.get('permanent') === 'true';

    // Permanent Delete
    if (isPermanent) {
      const employee = await Employee.findByIdAndDelete(id);

      if (!employee) {
        return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
      }

      console.log("✅ Employee permanently deleted:", employee.employeeId);

      // Unassign all assets for the deleted employee
      await Asset.updateMany(
        { assignedTo: employee.employeeId },
        { $set: { assignedTo: null, status: 'Available' } }
      );

      await logActivity({
        action: "deleted",
        entity: "Employee",
        entityId: employee.employeeId,
        description: `Permanently deleted employee: ${employee.personalDetails.firstName} ${employee.personalDetails.lastName} (${employee.employeeId})`,
        req: request
      });

      return NextResponse.json({
        message: 'Employee permanently deleted successfully',
        id: employee._id
      });
    }

    // Soft Delete (Default)
    const employee = await Employee.findByIdAndUpdate(
      id,
      {
        status: 'Inactive',
        updatedAt: new Date()
      },
      { new: true }
    );

    if (!employee) {
      return NextResponse.json({ error: 'Employee not found' }, { status: 404 });
    }

    console.log("✅ Employee soft deleted (status changed to Inactive):", employee.employeeId);

    // Unassign all assets for the soft-deleted employee
    await Asset.updateMany(
      { assignedTo: employee.employeeId },
      { $set: { assignedTo: null, status: 'Available' } }
    );

    // Log activity
    await logActivity({
      action: "deleted",
      entity: "Employee",
      entityId: employee.employeeId,
      description: `Soft deleted employee (Inactive): ${employee.personalDetails.firstName} ${employee.personalDetails.lastName} (${employee.employeeId})`,
      req: request
    });

    return NextResponse.json({
      message: 'Employee status changed to Inactive successfully',
      employeeId: employee.employeeId,
      name: `${employee.personalDetails.firstName} ${employee.personalDetails.lastName}`,
      status: employee.status
    });
  } catch (error) {
    console.error('❌ Error in DELETE /api/payroll/employees/[id]:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// OPTIONS handler for CORS
export async function OPTIONS() {
  return NextResponse.json({}, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, PUT, DELETE, PATCH, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    }
  });
}
// force rebuild
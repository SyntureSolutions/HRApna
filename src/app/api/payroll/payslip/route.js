import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { withAuth } from "@/lib/auth/withAuth";
import dbConnect from "@/lib/db/connect";
import Payslip from "@/lib/db/models/payroll/Payslip";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import { logActivity } from "@/lib/logger";

// GET all payslips
const getHandler = async function(request, context) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const month = searchParams.get("month");
    const year = searchParams.get("year");
    const status = searchParams.get("status");
    const employeeId = searchParams.get("employeeId");
    const employee = searchParams.get("employee");
    const skip = (page - 1) * limit;

    let filter = {};
    if (request.orgId && request.session?.role !== "super_admin") {
      filter.organizationId = request.orgId;
    }

    if (month) filter.month = parseInt(month);
    if (year) filter.year = parseInt(year);
    if (status) filter.status = status;
    
    const targetEmp = employee || employeeId;
    if (targetEmp) {
      let matchedEmpIds = [];
      if (mongoose.Types.ObjectId.isValid(targetEmp)) {
        matchedEmpIds.push(new mongoose.Types.ObjectId(targetEmp));
        try {
          const userRec = await User.findById(targetEmp).select("employeeId email");
          if (userRec) {
            const empByUser = await Employee.findOne({
              $or: [
                ...(userRec.employeeId ? [{ employeeId: userRec.employeeId }] : []),
                ...(userRec.email ? [{ email: userRec.email }, { 'personalDetails.email': userRec.email }] : [])
              ]
            }).select("_id");
            if (empByUser) matchedEmpIds.push(empByUser._id);
          }
        } catch (e) {
          console.error("Error looking up user for payslip filter:", e);
        }
      }
      try {
        const directEmp = await Employee.findOne({
          $or: [
            { employeeId: targetEmp },
            { email: targetEmp },
            { 'personalDetails.email': targetEmp }
          ]
        }).select("_id");
        if (directEmp) matchedEmpIds.push(directEmp._id);
      } catch (e) {
        console.error("Error looking up employee for payslip filter:", e);
      }

      if (matchedEmpIds.length > 0) {
        filter.employee = { $in: matchedEmpIds };
      } else {
        filter.employee = targetEmp;
      }
    }

    const payslips = await Payslip.find(filter)
      .populate("employee", "employeeId personalDetails jobDetails salaryDetails")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    console.log("Payslips fetched:", payslips.length);

    const total = await Payslip.countDocuments(filter);

    return NextResponse.json({
      payslips,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Error fetching payslips:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// GET endpoint to check for duplicate payslip
const getCheckHandler = async function(request, context) {
  try {
    await dbConnect();

    const { searchParams } = new URL(request.url);
    const employee = searchParams.get("employee");
    const month = parseInt(searchParams.get("month"));
    const year = parseInt(searchParams.get("year"));

    if (!employee || !month || !year) {
      return NextResponse.json({ error: "Missing required parameters" }, { status: 400 });
    }

    const existingPayslip = await Payslip.findOne({
      employee,
      month,
      year,
      status: { $ne: "Cancelled" },
    }).populate("employee", "employeeId personalDetails jobDetails salaryDetails");

    return NextResponse.json({
      exists: !!existingPayslip,
      payslip: existingPayslip,
    });
  } catch (error) {
    console.error("Error checking payslip:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// CREATE new payslip
const postHandler = async function(request, context) {
  try {
    await dbConnect();

    const body = await request.json();
    if (request.orgId && request.session?.role !== "super_admin") {
      body.organizationId = request.orgId;
    }

    // Validate required fields
    if (!body.employee || !body.month || !body.year || !body.organizationName || !body.salaryType) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const existingPayslip = await Payslip.findOne({
      employee: body.employee,
      month: body.month,
      year: body.year,
    });

    if (existingPayslip) {
      if (body.overwrite) {
        await Payslip.deleteMany({
          employee: body.employee,
          month: body.month,
          year: body.year,
        });
      } else {
        return NextResponse.json(
          {
            error: "DUPLICATE_PAYSLIP",
            message: `A payslip for ${getMonthName(body.month)} ${body.year} already exists for this employee.`,
            existingPayslipId: existingPayslip._id,
          },
          { status: 409 }
        );
      }
    }

    // Fetch employee data to get employee type
    const employee = await Employee.findById(body.employee);
    const employeeType = employee?.employeeType || null;

    // Generate unique payslip ID robustly
    let nextNum = (await Payslip.countDocuments()) + 1;
    let payslipId = `PSL${String(nextNum).padStart(6, "0")}`;
    while (await Payslip.findOne({ payslipId })) {
      nextNum++;
      payslipId = `PSL${String(nextNum).padStart(6, "0")}`;
    }

    const payslip = await Payslip.create({
      ...body,
      payslipId,
      employeeType,
      organizationId: employee?.jobDetails?.organizationId,
    });

    await payslip.populate("employee", "employeeId personalDetails jobDetails salaryDetails");

    // Log activity
    await logActivity({
      action: "generated",
      entity: "Payslip",
      entityId: payslip.payslipId,
      description: `Generated payslip for ${payslip.employee?.personalDetails?.firstName} ${payslip.employee?.personalDetails?.lastName} (${getMonthName(body.month)} ${body.year})`,
      performedBy: {
        userId: body.generatedBy,
        name: "Admin/User"
      },
      details: {
        employeeId: body.employee,
        month: body.month,
        year: body.year,
        netSalary: payslip.netSalary
      },
      req: request
    });

    return NextResponse.json(payslip, { status: 201 });
  } catch (error) {
    if (error.code === 11000) {
      return NextResponse.json(
        {
          error: "DUPLICATE_PAYSLIP",
          message: "A payslip for this employee and period already exists.",
        },
        { status: 409 }
      );
    }
    console.error("Error creating payslip:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// Helper function to get month name
function getMonthName(month) {
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return months[month - 1];
}
export const GET = withAuth(getHandler, { roles: ["hr", "admin", "super_admin", "org_admin", "employee"] });

export const GET_CHECK = withAuth(getCheckHandler, { roles: ["hr", "admin", "super_admin", "org_admin"] });

export const POST = withAuth(postHandler, { roles: ["hr", "admin", "super_admin", "org_admin"] });

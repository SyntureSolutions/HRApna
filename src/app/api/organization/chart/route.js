import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Organization from "@/lib/db/models/crm/organization/Organization";
import Department from "@/lib/db/models/crm/Department/department";
import EmployeeType from "@/lib/db/models/crm/employee/EmployeeType";
import Employee from "@/lib/db/models/payroll/Employee";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "ae6vg43fnq6c36nx4qcn4g6rcq";

export async function GET(request) {
    try {
        await dbConnect();
        const { searchParams } = new URL(request.url);
        let orgId = searchParams.get("orgId");

        // --- ENFORCE TENANT ISOLATION ---
        const token = request.cookies.get('authToken')?.value || request.cookies.get('employee_token')?.value;
        if (token) {
            try {
                const decoded = jwt.verify(token, JWT_SECRET);
                const userRole = decoded.role || 'employee';
                if (userRole !== 'super_admin' && decoded.organization) {
                    orgId = decoded.organization;
                }
            } catch (err) {
                console.error("JWT verification failed in org chart:", err);
            }
        }

        let org;
        if (!orgId) {
            org = await Organization.findOne();
            if (!org) {
                return NextResponse.json({ error: "No organizations found" }, { status: 404 });
            }
            orgId = org._id;
        } else {
            org = await Organization.findById(orgId);
            if (!org) {
                return NextResponse.json({ error: "Organization not found" }, { status: 404 });
            }
        }

        // Fetch all related data for Workforce Analysis
        const [depts, employeeTypes, employees] = await Promise.all([
            Department.find({ organizationId: orgId }),
            EmployeeType.find({ organizationId: orgId }),
            Employee.find({ 'jobDetails.organizationId': orgId, status: 'Active' })
                .select('personalDetails.firstName personalDetails.lastName jobDetails.designation jobDetails.employeeTypeId jobDetails.employeeType jobDetails.departmentId employeeId')
        ]);

        // Build the tree: Organization -> Departments -> Designations -> Employees
        const buildTree = () => {
            const tree = {
                name: org.name,
                type: 'organization',
                id: org._id,
                children: []
            };

            depts.forEach(dept => {
                const deptNode = {
                    name: dept.departmentName,
                    type: 'department',
                    id: dept._id,
                    children: []
                };

                // Find Designations (EmployeeTypes) for this department
                const deptDesignations = employeeTypes.filter(et => et.departmentId?.toString() === dept._id.toString());
                
                deptDesignations.forEach(designation => {
                    // Actual Employees matching this Designation and Department
                    const designationEmps = employees.filter(e => 
                        e.jobDetails.departmentId?.toString() === dept._id.toString() &&
                        (e.jobDetails.employeeTypeId?.toString() === designation._id.toString() || e.jobDetails.employeeType?.toLowerCase() === designation.employeeType.toLowerCase())
                    );

                    const designationNode = {
                        name: designation.employeeType,
                        type: 'designation',
                        id: designation._id,
                        requiredWorkforce: designation.requiredWorkforce || 1,
                        actualEmployees: designationEmps.length,
                        vacancy: (designation.requiredWorkforce || 1) - designationEmps.length,
                        children: []
                    };

                    designationEmps.forEach(emp => {
                        designationNode.children.push({
                            name: `${emp.personalDetails.firstName} ${emp.personalDetails.lastName}`,
                            type: 'employee',
                            id: emp._id,
                            designation: emp.jobDetails.designation,
                            employeeId: emp.employeeId
                        });
                    });

                    deptNode.children.push(designationNode);
                });

                // Add employees in department but with NO matching designation config (or missing designation)
                const unmappedEmps = employees.filter(e => 
                    e.jobDetails.departmentId?.toString() === dept._id.toString() &&
                    !deptDesignations.some(d => d._id.toString() === e.jobDetails.employeeTypeId?.toString() || d.employeeType.toLowerCase() === e.jobDetails.employeeType?.toLowerCase())
                );
                
                if (unmappedEmps.length > 0) {
                    const otherNode = {
                        name: "Other / Unmapped",
                        type: 'designation',
                        id: `unmapped-${dept._id}`,
                        requiredWorkforce: 0,
                        actualEmployees: unmappedEmps.length,
                        vacancy: 0,
                        children: []
                    };
                    
                    unmappedEmps.forEach(emp => {
                        otherNode.children.push({
                            name: `${emp.personalDetails.firstName} ${emp.personalDetails.lastName}`,
                            type: 'employee',
                            id: emp._id,
                            designation: emp.jobDetails.designation || 'None',
                            employeeId: emp.employeeId
                        });
                    });
                    
                    deptNode.children.push(otherNode);
                }

                tree.children.push(deptNode);
            });

            return tree;
        };

        return NextResponse.json({ data: [buildTree()] });

    } catch (error) {
        console.error("Org Chart API error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

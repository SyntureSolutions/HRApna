import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Employee from '@/lib/db/models/payroll/Employee';

export async function POST(request) {
  try {
    await dbConnect();
    const { orgName } = await request.json();

    const demoEmployees = [
      {
        employeeId: 'EMP101',
        role: 'employee',
        password: 'password123',
        isCompliant: true,
        isTDSApplicable: true,
        personalDetails: {
          firstName: 'Amit',
          lastName: 'Sharma',
          email: 'amit.sharma@example.com',
          phone: '9876543210',
          dateOfJoining: '2022-01-15',
          gender: 'Male'
        },
        jobDetails: {
          department: 'Engineering',
          designation: 'Software Engineer',
          organization: orgName,
          employmentType: 'Full-Time'
        },
        salaryDetails: {
          bankAccount: {
            accountNumber: '1000000001',
            bankName: 'HDFC Bank',
            ifscCode: 'HDFC0001234'
          }
        },
        payslipStructure: {
          salaryType: 'monthly',
          basicSalary: 25000,
          earnings: [
            { name: 'HRA', calculationType: 'fixed', fixedAmount: 10000, enabled: true },
            { name: 'Conveyance', calculationType: 'fixed', fixedAmount: 3000, enabled: true },
            { name: 'Medical', calculationType: 'fixed', fixedAmount: 2000, enabled: true },
            { name: 'Special Allowance', calculationType: 'fixed', fixedAmount: 5000, enabled: true },
            { name: 'Bonus', calculationType: 'fixed', fixedAmount: 3000, enabled: true },
            { name: 'P4P', calculationType: 'fixed', fixedAmount: 2000, enabled: true }
          ],
          deductions: [],
          grossSalary: 50000
        },
        workingHr: 9,
        otApplicable: 'no',
        esicApplicable: 'yes',
        pfApplicable: 'yes',
        probation: 'no',
        status: 'Active'
      },
      {
        employeeId: 'EMP102',
        role: 'employee',
        password: 'password123',
        isCompliant: true,
        isTDSApplicable: true,
        personalDetails: {
          firstName: 'Priya',
          lastName: 'Singh',
          email: 'priya.singh@example.com',
          phone: '9876543211',
          dateOfJoining: '2021-11-01',
          gender: 'Female'
        },
        jobDetails: {
          department: 'HR',
          designation: 'HR Manager',
          organization: orgName,
          employmentType: 'Full-Time'
        },
        salaryDetails: {
          bankAccount: {
            accountNumber: '1000000002',
            bankName: 'ICICI Bank',
            ifscCode: 'ICIC0005678'
          }
        },
        payslipStructure: {
          salaryType: 'monthly',
          basicSalary: 35000,
          earnings: [
            { name: 'HRA', calculationType: 'fixed', fixedAmount: 14000, enabled: true },
            { name: 'Conveyance', calculationType: 'fixed', fixedAmount: 4000, enabled: true },
            { name: 'Medical', calculationType: 'fixed', fixedAmount: 2500, enabled: true },
            { name: 'Special Allowance', calculationType: 'fixed', fixedAmount: 10500, enabled: true },
            { name: 'Bonus', calculationType: 'fixed', fixedAmount: 4000, enabled: true }
          ],
          deductions: [],
          grossSalary: 70000
        },
        workingHr: 9,
        otApplicable: 'no',
        esicApplicable: 'no',
        pfApplicable: 'yes',
        probation: 'no',
        status: 'Active'
      },
      {
        employeeId: 'EMP103',
        role: 'employee',
        password: 'password123',
        isCompliant: true,
        isTDSApplicable: true,
        personalDetails: {
          firstName: 'Rahul',
          lastName: 'Verma',
          email: 'rahul.verma@example.com',
          phone: '9876543212',
          dateOfJoining: '2023-03-10',
          gender: 'Male'
        },
        jobDetails: {
          department: 'Sales',
          designation: 'Sales Executive',
          organization: orgName,
          employmentType: 'Full-Time'
        },
        salaryDetails: {
          bankAccount: {
            accountNumber: '1000000003',
            bankName: 'SBI',
            ifscCode: 'SBIN0009012'
          }
        },
        payslipStructure: {
          salaryType: 'monthly',
          basicSalary: 20000,
          earnings: [
            { name: 'HRA', calculationType: 'fixed', fixedAmount: 8000, enabled: true },
            { name: 'Conveyance', calculationType: 'fixed', fixedAmount: 2500, enabled: true },
            { name: 'Medical', calculationType: 'fixed', fixedAmount: 1500, enabled: true },
            { name: 'Special Allowance', calculationType: 'fixed', fixedAmount: 4000, enabled: true },
            { name: 'Fuel', calculationType: 'fixed', fixedAmount: 1500, enabled: true },
            { name: 'P4P', calculationType: 'fixed', fixedAmount: 2500, enabled: true }
          ],
          deductions: [],
          grossSalary: 40000
        },
        workingHr: 9,
        otApplicable: 'no',
        esicApplicable: 'yes',
        pfApplicable: 'yes',
        probation: 'no',
        status: 'Active'
      },
      {
        employeeId: 'EMP104',
        role: 'employee',
        password: 'password123',
        isCompliant: true,
        isTDSApplicable: true,
        personalDetails: {
          firstName: 'Neha',
          lastName: 'Gupta',
          email: 'neha.gupta@example.com',
          phone: '9876543213',
          dateOfJoining: '2020-08-20',
          gender: 'Female'
        },
        jobDetails: {
          department: 'Finance',
          designation: 'Financial Analyst',
          organization: orgName,
          employmentType: 'Full-Time'
        },
        salaryDetails: {
          bankAccount: {
            accountNumber: '1000000004',
            bankName: 'Axis Bank',
            ifscCode: 'UTIB0003456'
          }
        },
        payslipStructure: {
          salaryType: 'monthly',
          basicSalary: 30000,
          earnings: [
            { name: 'HRA', calculationType: 'fixed', fixedAmount: 12000, enabled: true },
            { name: 'Conveyance', calculationType: 'fixed', fixedAmount: 3500, enabled: true },
            { name: 'Medical', calculationType: 'fixed', fixedAmount: 2000, enabled: true },
            { name: 'Special Allowance', calculationType: 'fixed', fixedAmount: 8500, enabled: true },
            { name: 'Education Allowance', calculationType: 'fixed', fixedAmount: 1500, enabled: true },
            { name: 'Bonus', calculationType: 'fixed', fixedAmount: 2500, enabled: true }
          ],
          deductions: [],
          grossSalary: 60000
        },
        workingHr: 9,
        otApplicable: 'no',
        esicApplicable: 'no',
        pfApplicable: 'yes',
        probation: 'no',
        status: 'Active'
      },
      {
        employeeId: 'EMP105',
        role: 'employee',
        password: 'password123',
        isCompliant: true,
        isTDSApplicable: true,
        personalDetails: {
          firstName: 'Vikas',
          lastName: 'Jain',
          email: 'vikas.jain@example.com',
          phone: '9876543214',
          dateOfJoining: '2022-06-05',
          gender: 'Male'
        },
        jobDetails: {
          department: 'Operations',
          designation: 'Operations Head',
          organization: orgName,
          employmentType: 'Full-Time'
        },
        salaryDetails: {
          bankAccount: {
            accountNumber: '1000000005',
            bankName: 'Kotak Bank',
            ifscCode: 'KKBK0007890'
          }
        },
        payslipStructure: {
          salaryType: 'monthly',
          basicSalary: 45000,
          earnings: [
            { name: 'HRA', calculationType: 'fixed', fixedAmount: 18000, enabled: true },
            { name: 'Conveyance', calculationType: 'fixed', fixedAmount: 5000, enabled: true },
            { name: 'Medical', calculationType: 'fixed', fixedAmount: 3000, enabled: true },
            { name: 'Special Allowance', calculationType: 'fixed', fixedAmount: 14000, enabled: true },
            { name: 'Personal Allowance', calculationType: 'fixed', fixedAmount: 3000, enabled: true },
            { name: 'LTA', calculationType: 'fixed', fixedAmount: 2000, enabled: true }
          ],
          deductions: [],
          grossSalary: 90000
        },
        workingHr: 9,
        otApplicable: 'no',
        esicApplicable: 'no',
        pfApplicable: 'yes',
        probation: 'no',
        status: 'Active'
      }
    ];

    let inserted = 0;
    let updated = 0;

    for (const emp of demoEmployees) {
      const exists = await Employee.findOne({ 'personalDetails.email': emp.personalDetails.email });
      if (!exists) {
        await Employee.create(emp);
        inserted++;
      } else {
        await Employee.updateOne(
          { _id: exists._id }, 
          { $set: { 'jobDetails.organization': orgName } }
        );
        updated++;
      }
    }

    return NextResponse.json({ success: true, inserted, updated });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

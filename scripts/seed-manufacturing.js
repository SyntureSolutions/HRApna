require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || "mongodb+srv://gaikwadsameer422_db_user:vYkPEmN1wMSaEKd9@cluster0.fqf0bni.mongodb.net/?appName=Cluster0";

async function seedManufacturing() {
  try {
    console.log("🚀 Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected successfully!");

    const db = mongoose.connection.db;

    // 1. Declare Collections
    const employeesCollection = db.collection('employees');
    const usersCollection = db.collection('users');
    const attendancesCollection = db.collection('attendances');
    const leaveLedgersCollection = db.collection('leaveledgers');
    const orgsCollection = db.collection('organizations');
    const costCentersCollection = db.collection('costcenters');
    const businessUnitsColl = db.collection('businessunits');
    const departmentsColl = db.collection('departments');
    const teamsColl = db.collection('teams');
    const employeeTypesColl = db.collection('employeetypes');
    const employeeCategoriesColl = db.collection('employeecategories');
    const officeLocationsColl = db.collection('officelocations');
    const workingShiftsColl = db.collection('workingshifts');

    console.log("🧹 Cleaning old manufacturing organizational entries...");
    // We want to delete employees and users with IDs EMP201 to EMP215
    const empCodes = Array.from({ length: 15 }, (_, i) => `EMP2${String(i + 1).padStart(2, '0')}`);
    await employeesCollection.deleteMany({ employeeId: { $in: empCodes } });
    await usersCollection.deleteMany({ employeeId: { $in: empCodes } });

    // Clean up Organization & related entities to prevent duplicate key errors
    await orgsCollection.deleteOne({ name: "Apex Manufacturing Ltd" });
    
    // Create new organization
    console.log("🏢 Creating Organization: Apex Manufacturing Ltd...");
    const orgResult = await orgsCollection.insertOne({
      name: "Apex Manufacturing Ltd",
      description: "Automotive & Industrial Parts Manufacturer",
      status: "Active",
      createdAt: new Date(),
      updatedAt: new Date()
    });
    const orgId = orgResult.insertedId;

    // Delete existing sub-entities for this organization
    await businessUnitsColl.deleteMany({ organizationId: orgId });
    await departmentsColl.deleteMany({ organizationId: orgId });
    await employeeTypesColl.deleteMany({ organizationId: orgId });
    await employeeCategoriesColl.deleteMany({ organizationId: orgId });
    await officeLocationsColl.deleteMany({ organizationId: orgId });
    await workingShiftsColl.deleteMany({ organizationId: orgId });

    // 2. Create Business Unit
    console.log("💼 Creating Business Unit...");
    const buResult = await businessUnitsColl.insertOne({
      name: "Automotive Parts Division",
      organizationId: orgId,
      description: "OEM automotive parts engineering and fabrication",
      status: "Active",
      createdAt: new Date(),
      updatedAt: new Date()
    });
    const buId = buResult.insertedId;

    // 3. Create Cost Centers
    console.log("💰 Creating Cost Centers...");
    await costCentersCollection.deleteMany({ code: { $in: ["CC-MFG-001", "CC-MFG-002", "CC-MFG-003"] } });
    
    const cc1Result = await costCentersCollection.insertOne({ code: "CC-MFG-001", name: "Production & Assembly", status: "Active", createdAt: new Date() });
    const cc2Result = await costCentersCollection.insertOne({ code: "CC-MFG-002", name: "Quality & Testing", status: "Active", createdAt: new Date() });
    const cc3Result = await costCentersCollection.insertOne({ code: "CC-MFG-003", name: "Warehouse & Logistics", status: "Active", createdAt: new Date() });

    const cc1Id = cc1Result.insertedId;
    const cc2Id = cc2Result.insertedId;
    const cc3Id = cc3Result.insertedId;

    // 4. Create Departments
    console.log("🏢 Creating Departments...");
    const depts = ["Production & Assembly", "Quality & Testing", "Warehouse & Logistics"];
    const deptIds = {};
    for (const d of depts) {
      const result = await departmentsColl.insertOne({
        organizationId: orgId,
        businessUnitId: buId,
        departmentName: d,
        status: "Active",
        permissions: [],
        createdAt: new Date(),
        updatedAt: new Date()
      });
      deptIds[d] = result.insertedId;
    }

    // 5. Create Teams
    console.log("👥 Creating Teams...");
    const teamIds = {};
    const teamSpecs = [
      { name: "Assembly Line Team A", dept: "Production & Assembly" },
      { name: "QA Inspections", dept: "Quality & Testing" },
      { name: "Logistics Dispatch", dept: "Warehouse & Logistics" }
    ];
    for (const ts of teamSpecs) {
      const deptId = deptIds[ts.dept];
      // Clean up previous team with same department and name
      await teamsColl.deleteMany({ departmentId: deptId, name: ts.name });
      const result = await teamsColl.insertOne({
        name: ts.name,
        departmentId: deptId,
        teamLead: null,
        description: `${ts.name} under ${ts.dept}`,
        status: "Active",
        createdAt: new Date(),
        updatedAt: new Date()
      });
      teamIds[ts.dept] = result.insertedId;
    }

    // 6. Create Employee Types
    console.log("📑 Creating Employee Types...");
    const empTypeIds = {};
    const types = ["Full-Time", "Contract"];
    for (const d of depts) {
      const deptId = deptIds[d];
      for (const t of types) {
        const result = await employeeTypesColl.insertOne({
          organizationId: orgId,
          departmentId: deptId,
          employeeType: t,
          createdAt: new Date(),
          updatedAt: new Date()
        });
        empTypeIds[`${d}_${t}`] = result.insertedId;
      }
    }

    // 7. Create Employee Categories
    console.log("🏷️ Creating Employee Categories...");
    const catIds = {};
    const categories = {
      "Full-Time": ["Manager", "Engineer", "Supervisor", "Team Lead"],
      "Contract": ["Operator", "Helper"]
    };
    for (const d of depts) {
      const deptId = deptIds[d];
      for (const t of types) {
        const typeId = empTypeIds[`${d}_${t}`];
        const cats = categories[t];
        for (const c of cats) {
          const result = await employeeCategoriesColl.insertOne({
            organizationId: orgId,
            departmentId: deptId,
            employeeTypeId: typeId,
            employeeCategory: c,
            supportedDocuments: [],
            createdAt: new Date(),
            updatedAt: new Date()
          });
          catIds[`${d}_${t}_${c}`] = result.insertedId;
        }
      }
    }

    // 8. Create Office Locations
    console.log("📍 Creating Office Location...");
    const officeLocResult = await officeLocationsColl.insertOne({
      name: "Pune Plant (HQ)",
      organizationId: orgId,
      address: {
        street: "Chakan Industrial Area, Sector 2",
        city: "Pune",
        state: "Maharashtra",
        zipCode: "410501",
        country: "India"
      },
      coordinates: {
        latitude: 18.7508,
        longitude: 73.8123
      },
      radius: 150,
      ipWhiteList: ["192.168.1.1"],
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    const officeLocId = officeLocResult.insertedId;

    // 9. Create Working Shifts
    console.log("🕒 Creating Working Shifts...");
    const shiftResult = await workingShiftsColl.insertOne({
      name: "General Shift",
      organizationId: orgId,
      startTime: "09:00",
      endTime: "17:00",
      breakDuration: 60,
      workingDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      color: "#4f46e5",
      description: "Standard industrial plant shift",
      status: "Active",
      isDefault: true,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    const defaultShiftId = shiftResult.insertedId;

    const saltRounds = 10;
    const empPassword = await bcrypt.hash('emp123', saltRounds);

    // 10. Define and Seed the 15 Employees
    const employeeSpecs = [
      { id: "EMP201", first: "Rajesh", last: "Sharma", role: "supervisor", designation: "Production Director", cc: "Production & Assembly", ccId: cc1Id, basic: 110000, regime: "Old", esic: "no", pf: "yes", overtime: 0, absentDays: 0, leaveDays: 0 },
      { id: "EMP202", first: "Amit", last: "Patel", role: "supervisor", designation: "Manufacturing Manager", cc: "Production & Assembly", ccId: cc1Id, basic: 95000, regime: "New", esic: "no", pf: "yes", overtime: 0, absentDays: 0, leaveDays: 0 },
      { id: "EMP203", first: "Sunita", last: "Deshmukh", role: "supervisor", designation: "QA Manager", cc: "Quality & Testing", ccId: cc2Id, basic: 90000, regime: "Old", esic: "no", pf: "yes", overtime: 0, absentDays: 0, leaveDays: 0 },
      { id: "EMP204", first: "Vikram", last: "Singh", role: "supervisor", designation: "Logistics Director", cc: "Warehouse & Logistics", ccId: cc3Id, basic: 85000, regime: "New", esic: "no", pf: "yes", overtime: 0, absentDays: 0, leaveDays: 0 },
      { id: "EMP205", first: "Sanjay", last: "Joshi", role: "supervisor", designation: "Maintenance Supervisor", cc: "Production & Assembly", ccId: cc1Id, basic: 80000, regime: "Old", esic: "no", pf: "yes", overtime: 0, absentDays: 0, leaveDays: 0 },
      
      { id: "EMP206", first: "Karan", last: "Mehta", role: "employee", designation: "Assembly Engineer", cc: "Production & Assembly", ccId: cc1Id, basic: 65000, regime: "New", esic: "no", pf: "yes", overtime: 0, absentDays: 0, leaveDays: 0 },
      { id: "EMP207", first: "Priya", last: "Nair", role: "employee", designation: "Automation Engineer", cc: "Production & Assembly", ccId: cc1Id, basic: 60000, regime: "Old", esic: "no", pf: "yes", overtime: 0, absentDays: 0, leaveDays: 0 },
      { id: "EMP208", first: "Rohan", last: "Gupta", role: "employee", designation: "Safety Inspector", cc: "Quality & Testing", ccId: cc2Id, basic: 55000, regime: "New", esic: "no", pf: "yes", overtime: 0, absentDays: 0, leaveDays: 0 },
      { id: "EMP209", first: "Anil", last: "Kumar", role: "employee", designation: "CNC Programmer", cc: "Production & Assembly", ccId: cc1Id, basic: 52000, regime: "Old", esic: "no", pf: "yes", overtime: 4, absentDays: 1, leaveDays: 0 },
      { id: "EMP210", first: "Deepak", last: "Verma", role: "employee", designation: "Logistics Planner", cc: "Warehouse & Logistics", ccId: cc3Id, basic: 48000, regime: "New", esic: "no", pf: "yes", overtime: 0, absentDays: 2, leaveDays: 0 },
      
      { id: "EMP211", first: "Sandip", last: "Jadhav", role: "employee", designation: "Senior Machinist", cc: "Production & Assembly", ccId: cc1Id, basic: 20000, regime: "New", esic: "yes", pf: "yes", overtime: 12, absentDays: 0, leaveDays: 0 },
      { id: "EMP212", first: "Vijay", last: "Shinde", role: "employee", designation: "Assembly Line Welder", cc: "Production & Assembly", ccId: cc1Id, basic: 19000, regime: "Old", esic: "yes", pf: "yes", overtime: 15, absentDays: 0, leaveDays: 0 },
      { id: "EMP213", first: "Manish", last: "Sawant", role: "employee", designation: "Quality Inspector", cc: "Quality & Testing", ccId: cc2Id, basic: 18500, regime: "New", esic: "yes", pf: "yes", overtime: 8, absentDays: 0, leaveDays: 0 },
      { id: "EMP214", first: "Ganesh", last: "Patil", role: "employee", designation: "Packaging Operator", cc: "Warehouse & Logistics", ccId: cc3Id, basic: 18000, regime: "Old", esic: "yes", pf: "yes", overtime: 10, absentDays: 1, leaveDays: 0 },
      { id: "EMP215", first: "Sachin", last: "Kadam", role: "employee", designation: "Material Handler", cc: "Warehouse & Logistics", ccId: cc3Id, basic: 17500, regime: "New", esic: "yes", pf: "yes", overtime: 6, absentDays: 2, leaveDays: 1 }
    ];

    console.log("👨‍💼 Seeding 15 Employees linked to Organization elements...");
    for (const spec of employeeSpecs) {
      // 1. Create Login User document
      await usersCollection.insertOne({
        name: `${spec.first} ${spec.last}`,
        email: `${spec.first.toLowerCase()}@apex.com`,
        password: empPassword,
        role: spec.role === "supervisor" ? "supervisor" : "employee",
        employeeId: spec.id,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const isFT = spec.basic > 25000;
      const typeStr = isFT ? "Full-Time" : "Contract";
      const catStr = spec.role === "supervisor" ? "Supervisor" : (isFT ? "Engineer" : "Operator");

      // 2. Create Employee Master document
      const empRes = await employeesCollection.insertOne({
        employeeId: spec.id,
        password: empPassword,
        role: spec.role,
        isCompliant: true,
        isTDSApplicable: spec.basic > 50000,
        personalDetails: {
          firstName: spec.first,
          lastName: spec.last,
          email: `${spec.first.toLowerCase()}@apex.com`,
          phone: "9876543" + spec.id.replace("EMP", ""),
          bloodGroup: "O+",
          fhName: "Father " + spec.last,
          gender: "Male",
          dateOfJoining: new Date("2024-01-15"),
          dateOfBirth: new Date("1992-08-20")
        },
        jobDetails: {
          organization: "Apex Manufacturing Ltd",
          organizationId: orgId,
          businessUnit: "Automotive Parts Division",
          businessUnitId: buId,
          department: spec.cc,
          departmentId: deptIds[spec.cc],
          team: teamIds[spec.cc],
          teamId: teamIds[spec.cc],
          costCenter: spec.cc,
          costCenterId: spec.ccId,
          costCenterName: spec.cc,
          designation: spec.designation,
          workLocation: "Pune Plant (HQ)",
          assignedOfficeId: officeLocId,
          defaultShift: defaultShiftId,
          ptLocationName: "Pune",
          tdsLocationName: "Pune",
          workState: "Maharashtra",
          companyEmail: `${spec.first.toLowerCase()}@apex.com`,
          employeeType: typeStr,
          employeeTypeId: empTypeIds[`${spec.cc}_${typeStr}`],
          category: catStr,
          categoryId: catIds[`${spec.cc}_${typeStr}_${catStr}`],
        },
        salaryDetails: {
          bankAccount: {
            accountNumber: "9180200300400" + spec.id.replace("EMP", ""),
            bankName: "HDFC Bank",
            ifscCode: "HDFC0001234",
            branch: "Pune Main Branch"
          },
          panNumber: "ABCDE" + spec.id.replace("EMP", "") + "F",
          aadharNumber: "5123456789" + spec.id.replace("EMP", ""),
          payMode: "Bank Transfer",
          pfNumber: "MH/PUN/0012345/" + spec.id.replace("EMP", ""),
          uanNumber: "100987654" + spec.id.replace("EMP", "")
        },
        payslipStructure: {
          salaryType: "monthly",
          basicSalary: spec.basic,
          earnings: [
            { name: "HRA", enabled: true, calculationType: "percentage", percentage: 50 },
            { name: "Conveyance", enabled: true, calculationType: "fixed", fixedAmount: 1600 },
            { name: "Medical", enabled: true, calculationType: "fixed", fixedAmount: 1250 },
            { name: "Special Allowance", enabled: true, calculationType: "fixed", fixedAmount: spec.basic > 80000 ? 15000 : (spec.basic > 40000 ? 8000 : 3000) },
            { name: "Education Allowance", enabled: true, calculationType: "fixed", fixedAmount: spec.basic > 40000 ? 1000 : 0 }
          ],
          deductions: [
            { name: "PF", enabled: spec.pf === "yes", calculationType: "percentage", percentage: 12 }
          ]
        },
        workingHr: 8,
        otApplicable: spec.basic < 30000 ? "yes" : "no",
        esicApplicable: spec.esic,
        pfApplicable: spec.pf,
        gratuityApplicable: "yes",
        payrollPreferences: {
          taxRegime: spec.regime,
          lwfApplicable: "yes",
          esicApplicable: spec.esic
        },
        status: "Active",
        createdAt: new Date(),
        updatedAt: new Date()
      });

      const empObjectId = empRes.insertedId;

      // 11. Seed February 2026 Attendance
      console.log(`📅 Seeding Feb 2026 attendance for ${spec.id}...`);
      const month = 2;
      const year = 2026;
      const totalDays = 28;

      let absentTracker = spec.absentDays;
      let leaveTracker = spec.leaveDays;

      // Clean up previous attendances for this employee
      await attendancesCollection.deleteMany({ employee: empObjectId });

      for (let day = 1; day <= totalDays; day++) {
        const date = new Date(year, month - 1, day);
        const dayOfWeek = date.getDay(); // 0 = Sunday

        let status = "Present";
        let otHours = 0;

        if (dayOfWeek === 0) {
          status = "WeeklyOff";
        } else if (day === 26) {
          status = "Holiday";
        } else {
          if (absentTracker > 0) {
            status = "Absent";
            absentTracker--;
          } else if (leaveTracker > 0) {
            status = "Leave";
            leaveTracker--;
            
            // Seed a CL Debit in LeaveLedger
            await leaveLedgersCollection.insertOne({
              employeeId: empObjectId,
              leaveTypeCode: "CL",
              transactionType: "Debit",
              days: 1,
              balanceBefore: 5,
              balanceAfter: 4,
              effectiveDate: date,
              remarks: "Leave applied & debited for payroll proration",
              createdAt: new Date()
            });
          } else {
            if (spec.overtime > 0 && day % 3 === 0) {
              const currentOt = Math.min(spec.overtime, 3);
              otHours = currentOt;
              spec.overtime -= currentOt;
            }
          }
        }

        await attendancesCollection.insertOne({
          employee: empObjectId,
          employeeId: empObjectId,
          date: date,
          checkIn: status === "Present" ? new Date(year, month - 1, day, 9, 0) : null,
          checkOut: status === "Present" ? new Date(year, month - 1, day, 17, 0) : null,
          status: status,
          workedHours: status === "Present" ? 8 : 0,
          overtime: { hours: otHours },
          overtimeHours: otHours,
          createdAt: new Date()
        });
      }
    }

    console.log("✨ Manufacturing Seed Successfully Executed!");
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seedManufacturing();

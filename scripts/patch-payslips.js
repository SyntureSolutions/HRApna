const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: '.env.local' });

async function patchPayslips() {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Connected to DB");

        const Payslip = require('./src/lib/db/models/payroll/Payslip').default;
        const Employee = require('./src/lib/db/models/payroll/Employee').default;
        const PayrollRun = require('./src/lib/db/models/payroll/PayrollRun').default;

        // Find payslips missing organizationId or payrollRunId
        const payslips = await Payslip.find({
            $or: [
                { organizationId: { $exists: false } },
                { organizationId: null },
                { payrollRunId: { $exists: false } },
                { payrollRunId: null }
            ]
        });

        console.log(`Found ${payslips.length} legacy payslips to patch.`);

        let patchedCount = 0;
        for (const slip of payslips) {
            let updated = false;

            // Patch organizationId from Employee
            if (!slip.organizationId) {
                const emp = await Employee.findById(slip.employee);
                if (emp && emp.jobDetails && emp.jobDetails.organizationId) {
                    slip.organizationId = emp.jobDetails.organizationId;
                    updated = true;
                }
            }

            // Patch payrollRunId from PayrollRun
            if (!slip.payrollRunId) {
                const run = await PayrollRun.findOne({
                    month: slip.month,
                    year: slip.year,
                    organizationId: slip.organizationId
                });
                if (run) {
                    slip.payrollRunId = run._id;
                    updated = true;
                }
            }

            if (updated) {
                await slip.save();
                patchedCount++;
            }
        }

        console.log(`Successfully patched ${patchedCount} payslips.`);
    } catch (e) {
        console.error("Error patching payslips:", e);
    } finally {
        await mongoose.disconnect();
    }
}

patchPayslips();

const fs = require('fs');

const routePath = 'src/app/api/payroll/leaves/route.js';
let code = fs.readFileSync(routePath, 'utf8');

const target = `
    if (leaveRecord) {
      // Record exists - this should ONLY happen in edit mode
      // But if user is creating and a record exists, we have a conflict
      console.log("⚠️ WARNING: Record already exists for this employee/month/year!");
      console.log(\`   Existing record ID: \${leaveRecord._id}\`);
      console.log(\`   This should be handled via PUT (edit), not POST (create)\`);
      
      return NextResponse.json(
        { 
          error: "A leave record already exists for this employee in this month. Please use the edit function to modify it.",
          existingRecordId: leaveRecord._id
        },
        { status: 409 } // 409 Conflict
      );
    }`;

const replacement = `
    if (leaveRecord) {
      console.log("⚠️ WARNING: Record already exists. Auto-converting POST to PUT (Upsert)...");
      // Merge the new leaves into the existing record instead of throwing an error
      leaveRecord.leaves = leaveData.leaves;
      leaveRecord.notes = leaveData.notes;
      leaveRecord.status = leaveData.status;
      leaveRecord.updatedBy = body.createdBy;
      
      // Calculate summary and save
      leaveRecord.calculateSummary();
      await leaveRecord.save();
      
      const hasUnpaidLeaves = leaveRecord.leaves.some(leave => 
        leave.leaveType === 'Unpaid' || leave.leaveType === 'Half-Day Unpaid'
      );
      if (hasUnpaidLeaves) {
        await leaveRecord.updateAnnualBalance();
        await leaveRecord.save();
      }
      
      return NextResponse.json({ message: "Leave record updated successfully", leave: leaveRecord }, { status: 200 });
    }`;

if (code.includes('Auto-converting POST to PUT')) {
    console.log("Already updated");
} else if (code.includes(target.trim())) {
  code = code.replace(target.trim(), replacement.trim());
  fs.writeFileSync(routePath, code);
  console.log("Injected upsert logic.");
} else {
  console.log("Target not found. Please review script.");
}

const fs = require('fs');
let code = fs.readFileSync('src/components/payroll/leave-management.jsx', 'utf8');

const replacement = `  const handleSaveInline = async () => {
    const leave = leaves.find(l => l._id === editingLeaveId);

    // Build leaves array from inline edit values
    const newLeaves = [];
    
    // Extract existing leaves of each type to preserve dates
    const existingPaid = (leave.leaves || []).filter(l => l.leaveType === "Paid");
    const existingUnpaid = (leave.leaves || []).filter(l => l.leaveType === "Unpaid");

    // Add paid leaves
    for (let i = 0; i < editValues.paid; i++) {
      if (i < existingPaid.length) {
         newLeaves.push(existingPaid[i]);
      } else {
         newLeaves.push({
           date: \`\${selectedYear}-\${String(selectedMonth).padStart(2, '0')}-\${String(i + 1).padStart(2, '0')}\`,
           leaveType: "Paid",
           reason: "Quick entry",
         });
      }
    }

    // Add unpaid leaves
    for (let i = 0; i < editValues.unpaid; i++) {
      if (i < existingUnpaid.length) {
         newLeaves.push(existingUnpaid[i]);
      } else {
         newLeaves.push({
           date: \`\${selectedYear}-\${String(selectedMonth).padStart(2, '0')}-\${String(i + 15).padStart(2, '0')}\`,
           leaveType: "Unpaid",
           reason: "Quick entry",
         });
      }
    }

    const saveData = {`;

const target = `  const handleSaveInline = async () => {
    const leave = leaves.find(l => l._id === editingLeaveId);

    // Build leaves array from inline edit values
    const newLeaves = [];

    // Add paid leaves
    for (let i = 0; i < editValues.paid; i++) {
      // Use dates from original leave if available to preserve specifics, otherwise generate new
      // Ideally we should try to preserve existing dates if count matches or is less
      // But for "quick entry", generating sequential dates might be the intended behavior if just counts are changed
      // For now, consistent with previous 'temp' logic: generate sequential dates
      // IMPROVEMENT: We could try to retain existing dates if we are just changing counts, but that's complex without full UI
      newLeaves.push({
        date: \`\${selectedYear}-\${String(selectedMonth).padStart(2, '0')}-\${String(i + 1).padStart(2, '0')}\`,
        leaveType: "Paid",
        reason: "Quick entry",
      });
    }

    // Add unpaid leaves
    for (let i = 0; i < editValues.unpaid; i++) {
      newLeaves.push({
        date: \`\${selectedYear}-\${String(selectedMonth).padStart(2, '0')}-\${String(i + 15).padStart(2, '0')}\`,
        leaveType: "Unpaid",
        reason: "Quick entry",
      });
    }

    const saveData = {`;

if (code.includes(target)) {
    code = code.replace(target, replacement);
    fs.writeFileSync('src/components/payroll/leave-management.jsx', code);
    console.log("Success");
} else {
    console.log("Target not found");
}

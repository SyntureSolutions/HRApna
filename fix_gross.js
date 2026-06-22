const fs = require('fs');
let code = fs.readFileSync('src/components/payroll/PayslipStructureSection.jsx', 'utf8');

const newSalaryHandlers = `    const handleGrossSalaryChange = (grossSalary) => {
        const basicSalary = parseFloat(payslipStructure.basicSalary) || 0;
        const difference = grossSalary - basicSalary;
        
        let updatedEarnings = [...(payslipStructure.earnings || [])];
        
        if (difference > 0) {
            // Check if "Special Allowance" exists
            const specialIndex = updatedEarnings.findIndex(e => e.name.toLowerCase() === "special allowance");
            
            // Calculate sum of other fixed earnings
            let otherFixedSum = 0;
            updatedEarnings.forEach((e, idx) => {
                if (e.enabled && idx !== specialIndex && e.calculationType === 'fixed') {
                    otherFixedSum += parseFloat(e.fixedAmount) || 0;
                }
            });
            
            const specialAmount = Math.max(0, difference - otherFixedSum);

            if (specialIndex !== -1) {
                updatedEarnings[specialIndex] = {
                    ...updatedEarnings[specialIndex],
                    enabled: true,
                    calculationType: "fixed",
                    fixedAmount: specialAmount,
                    percentage: 0
                };
            } else {
                updatedEarnings.push({
                    name: "Special Allowance",
                    enabled: true,
                    editable: true,
                    calculationType: "fixed",
                    fixedAmount: specialAmount,
                    percentage: 0
                });
            }
        }
        
        onStructureChange({
            ...payslipStructure,
            earnings: updatedEarnings,
            grossSalary: grossSalary,
        });
    };

    const handleBasicSalaryChange = (basicSalary) => {
        const grossSalary = parseFloat(payslipStructure.grossSalary) || 0;
        const difference = grossSalary - basicSalary;
        
        let updatedEarnings = [...(payslipStructure.earnings || [])];
        
        if (difference > 0 && grossSalary > 0) {
            const specialIndex = updatedEarnings.findIndex(e => e.name.toLowerCase() === "special allowance");
            
            let otherFixedSum = 0;
            updatedEarnings.forEach((e, idx) => {
                if (e.enabled && idx !== specialIndex && e.calculationType === 'fixed') {
                    otherFixedSum += parseFloat(e.fixedAmount) || 0;
                }
            });
            
            const specialAmount = Math.max(0, difference - otherFixedSum);

            if (specialIndex !== -1) {
                updatedEarnings[specialIndex] = {
                    ...updatedEarnings[specialIndex],
                    enabled: true,
                    calculationType: "fixed",
                    fixedAmount: specialAmount,
                    percentage: 0
                };
            } else {
                updatedEarnings.push({
                    name: "Special Allowance",
                    enabled: true,
                    editable: true,
                    calculationType: "fixed",
                    fixedAmount: specialAmount,
                    percentage: 0
                });
            }
        }
        
        onStructureChange({
            ...payslipStructure,
            basicSalary: basicSalary,
            earnings: updatedEarnings,
        });
    };`;

// Replace the old handlers
const startStr = "const handleGrossSalaryChange = (grossSalary) => {";
const endStr = "    useEffect(() => {";

const startIndex = code.indexOf(startStr);
const endIndex = code.indexOf(endStr);

if(startIndex !== -1 && endIndex !== -1) {
    code = code.substring(0, startIndex) + newSalaryHandlers + "\n\n" + code.substring(endIndex);
    fs.writeFileSync('src/components/payroll/PayslipStructureSection.jsx', code);
    console.log("Success");
} else {
    console.log("Could not find targets");
}

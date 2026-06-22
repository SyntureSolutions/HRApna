import ComplianceReport from '@/lib/db/models/payroll/ComplianceReport';

export async function generateAutomatedComplianceReports(month, year, generatedBy) {
  const complianceTypes = [
    { category: 'PF', reg: 'EPF Act, 1952', req: 'PF ECR Filing & Challan Payment', daysToDue: 15 },
    { category: 'ESIC', reg: 'ESI Act, 1948', req: 'ESIC Return Filing & Payment', daysToDue: 15 },
    { category: 'PT', reg: 'State Professional Tax Act', req: 'PT Return & Remittance', daysToDue: 20 },
    { category: 'TDS', reg: 'Income Tax Act, 1961', req: 'TDS Payment (Form 24Q tracking)', daysToDue: 7 }
  ];

  const reports = [];

  for (const type of complianceTypes) {
    const reportId = `COMP-${type.category}-${month}-${year}`;
    
    // Check if already exists
    const existing = await ComplianceReport.findOne({ reportId });
    if (existing) continue;

    // Calculate due date (next month)
    let nextMonth = month + 1;
    let nextYear = year;
    if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    const dueDate = new Date(nextYear, nextMonth - 1, type.daysToDue);
    const fromDate = new Date(year, month - 1, 1);
    const toDate = new Date(year, month, 0);

    const report = new ComplianceReport({
      reportId,
      reportType: 'Monthly',
      complianceCategory: type.category,
      period: { from: fromDate, to: toDate },
      complianceItems: [{
        regulation: type.reg,
        requirement: type.req,
        status: 'In Progress',
        dueDate: dueDate
      }],
      overallStatus: 'Partially Compliant',
      generatedBy: generatedBy
    });

    await report.save();
    reports.push(report);
  }

  return reports;
}

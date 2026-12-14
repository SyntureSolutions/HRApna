import Employee from "@/lib/db/models/payroll/Employee";
import Attendance from "@/lib/db/models/payroll/Attendance";
import LeaveApplication from "@/lib/db/models/payroll/LeaveApplication";
import LeaveLedger from "@/lib/db/models/payroll/LeaveLedger";
import SalaryStructure from "@/lib/db/models/payroll/SalaryStructure";
import SalaryComponent from "@/lib/db/models/payroll/SalaryComponent";
import { FormulaEvaluator } from "./formulaEvaluator";
import Payslip from "@/lib/db/models/payroll/Payslip";

export class PayrollProcessingEngine {
  /**
   * Processes payroll for all active employees for a given month and year.
   * Compiles the 144 reconciliation fields per employee.
   */
  static async processMonthlyPayroll(month, year, organizationId = null) {
    const calendarDays = new Date(year, month, 0).getDate(); // Get total days in month

    // Load active employees
    let filter = { status: "Active" };
    if (organizationId) {
      filter['jobDetails.organizationId'] = organizationId;
    }
    const employees = await Employee.find(filter).lean();
    
    // Load generated payslips for this month and year
    const payslips = await Payslip.find({ month, year }).lean();
    const payslipMap = new Map(payslips.map(p => [p.employee.toString(), p]));

    const reconciliationRows = [];

    // Helpers to extract earnings/deductions from saved payslips
    const getEarningAmt = (payslip, name) => {
      const eLower = name.toLowerCase();
      const earning = (payslip.earnings || []).find(e => {
        const typeLower = (e.type || e.name || "").toLowerCase();
        return typeLower === eLower || typeLower.includes(eLower);
      });
      return earning ? earning.amount : 0;
    };

    const getDeductionAmt = (payslip, name) => {
      const dLower = name.toLowerCase();
      const deduction = (payslip.deductions || []).find(d => {
        const typeLower = (d.type || d.name || "").toLowerCase();
        return typeLower === dLower || typeLower.includes(dLower);
      });
      return deduction ? deduction.amount : 0;
    };

    // Helpers to get unprorated/actual structure values from employee profile
    const getEarningActValue = (emp, name) => {
      if (name === "Basic") return emp.payslipStructure?.basicSalary || 0;
      const comp = emp.payslipStructure?.earnings?.find(e => {
        const typeLower = (e.name || e.type || "").toLowerCase();
        return typeLower === name.toLowerCase();
      });
      if (!comp || !comp.enabled) return 0;
      if (comp.calculationType === "percentage") {
        const basic = emp.payslipStructure?.basicSalary || 0;
        return Math.round((basic * (comp.percentage || 0)) / 100);
      }
      return comp.fixedAmount || 0;
    };

    for (const emp of employees) {
      const payslip = payslipMap.get(emp._id.toString());

      // 1. Resolve Leave Ledgers CL/SL/EL debit transactions
      const CL_debited = await LeaveLedger.countDocuments({
        employeeId: emp._id,
        leaveTypeCode: "CL",
        transactionType: "Debit",
        effectiveDate: { $gte: new Date(year, month - 1, 1), $lte: new Date(year, month - 1, calendarDays) }
      });

      // 2. Initialize variables
      let basicAct = 0;
      let basicAmt = 0;
      let grossIncomeAmt = 0;
      let totalDeductionsAmt = 0;
      let netPayAmt = 0;
      let professionalTaxAmt = 0;
      let providentFundAmt = 0;
      let esicAmt = 0;
      let LWFAmt = 0;
      let monthlyTdsAmt = 0;
      let overtimeAmt = 0;
      let pfWage = 0;

      let presentDays = 0;
      let paidLeaves = 0;
      let absentDays = 0;
      let overtimeHours = 0;
      let paidDays = 0;

      let hraAct = 0;
      let conveyanceAct = 0;
      let npsContributionAct = 0;
      let medicalAct = 0;
      let p4pAct = 0;
      let leaveEncashmentAct = 0;
      let bonusAct = 0;
      let noticePayReimbAct = 0;
      let specialAllowAct = 0;
      let fuelAct = 0;
      let educationAllowAct = 0;
      let stipendAct = 0;
      let personalAllowAct = 0;
      let driverAct = 0;
      let LTAAct = 0;
      let miscEarningsAct = 0;

      let hraAmt = 0;
      let conveyanceAmt = 0;
      let npsContributionAmt = 0;
      let medicalAmt = 0;
      let p4pAmt = 0;
      let leaveEncashmentAmt = 0;
      let bonusAmt = 0;
      let noticePayReimbAmt = 0;
      let specialAllowAmt = 0;
      let fuelAmt = 0;
      let educationAllowAmt = 0;
      let stipendAmt = 0;
      let personalAllowAmt = 0;
      let driverAmt = 0;
      let LTAAmt = 0;
      let miscEarningsAmt = 0;

      let rentPaidAmt = 0;
      let salary10Amt = 0;
      let rentNet10Amt = 0;
      let sal40_50Amt = 0;
      let hraExemptAmt = 0;
      let LTAExemptAmt = 0;
      let gratuityExemptAmt = 0;
      let vehicleExemptAmt = 0;
      let leaveExemptAmt = 0;
      let exemptSec10Amt = 0;
      let salaryAfterSec10Amt = 0;
      let previousSalaryAmt = 0;
      let standardDeductionAmt = 0;
      let salaryBeforeSec16Amt = 0;
      let otherIncomeAmt = 0;
      let incomeHousePropertyAmt = 0;
      let interestHousingLoanAmt = 0;
      let netIncomeAmt = 0;
      let pension80CCCAmt = 0;
      let insuranceAmt = 0;
      let nscCurrentAmt = 0;
      let nscInterestAmt = 0;
      let ppfAmt = 0;
      let mutualFundAmt = 0;
      let ulipAmt = 0;
      let tuitionFeeAmt = 0;
      let infraBondAmt = 0;
      let ctdAmt = 0;
      let fixedDepositAmt = 0;
      let housingPrincipalAmt = 0;
      let homeLoanSchemeAmt = 0;
      let elssAmt = 0;
      let preEmiAmt = 0;
      let sukanyaSamriddhiAmt = 0;
      let nps80CCD1BAmt = 0;
      let deductionVI_AAmt = 0;
      let ded80DAmt = 0;
      let ded80DDAmt = 0;
      let ded80DDBAmt = 0;
      let ded80EAmt = 0;
      let ded80UAmt = 0;
      let ded80GAmt = 0;
      let ded80EEAAmt = 0;
      let ded80EEBAmt = 0;
      let ded80CCD2Amt = 0;
      let deductionVI_BAmt = 0;
      let totalDeductionVIAAmt = 0;
      let taxableIncomeAmt = 0;
      let rebate87AAmt = 0;
      let cessAmt = 0;
      let annualTaxAmt = 0;

      const regime = emp.payrollPreferences?.taxRegime || "Old";

      // Unprorated values for standard reference
      basicAct = emp.payslipStructure?.basicSalary || 30000;
      hraAct = getEarningActValue(emp, "HRA");
      conveyanceAct = getEarningActValue(emp, "Conveyance");
      npsContributionAct = getEarningActValue(emp, "NPS Contribution");
      medicalAct = getEarningActValue(emp, "Medical");
      p4pAct = getEarningActValue(emp, "P4P");
      leaveEncashmentAct = getEarningActValue(emp, "Leave Encashment");
      bonusAct = getEarningActValue(emp, "Bonus");
      noticePayReimbAct = getEarningActValue(emp, "Notice Pay Reimbursement");
      specialAllowAct = getEarningActValue(emp, "Special Allowance");
      fuelAct = getEarningActValue(emp, "Fuel");
      educationAllowAct = getEarningActValue(emp, "Education Allowance");
      stipendAct = getEarningActValue(emp, "Stipend");
      personalAllowAct = getEarningActValue(emp, "Personal Allowance");
      driverAct = getEarningActValue(emp, "Driver");
      LTAAct = getEarningActValue(emp, "LTA");

      miscEarningsAct = (emp.payslipStructure?.earnings || [])
        .filter(e => e.enabled && !["hra", "conveyance", "nps", "medical", "p4p", "leave encashment", "bonus", "notice pay", "special", "fuel", "education", "stipend", "personal", "driver", "lta"].some(name => (e.name || e.type || "").toLowerCase().includes(name)))
        .reduce((sum, e) => {
          let amount = 0;
          if (e.calculationType === "percentage") {
            amount = Math.round((basicAct * (e.percentage || 0)) / 100);
          } else {
            amount = e.fixedAmount || 0;
          }
          return sum + amount;
        }, 0);

      if (payslip) {
        // SCENARIO A: A payslip has already been generated and saved. Use its actual numbers.
        basicAmt = payslip.basicSalary;
        grossIncomeAmt = payslip.grossSalary;
        totalDeductionsAmt = payslip.totalDeductions;
        netPayAmt = payslip.netSalary;
        overtimeAmt = payslip.overtimeAmount || 0;
        pfWage = Math.min(payslip.basicSalary, 15000);

        presentDays = payslip.presentDays;
        paidLeaves = payslip.paidLeaveDays || 0;
        absentDays = payslip.absentDays || 0;
        overtimeHours = payslip.overtimeHours || 0;
        paidDays = payslip.workingDays || (payslip.presentDays + (payslip.paidLeaveDays || 0));

        hraAmt = getEarningAmt(payslip, "HRA");
        conveyanceAmt = getEarningAmt(payslip, "Conveyance");
        npsContributionAmt = getEarningAmt(payslip, "NPS Contribution");
        medicalAmt = getEarningAmt(payslip, "Medical");
        p4pAmt = getEarningAmt(payslip, "P4P");
        leaveEncashmentAmt = getEarningAmt(payslip, "Leave Encashment");
        bonusAmt = getEarningAmt(payslip, "Bonus");
        noticePayReimbAmt = getEarningAmt(payslip, "Notice Pay Reimbursement");
        specialAllowAmt = getEarningAmt(payslip, "Special Allowance");
        fuelAmt = getEarningAmt(payslip, "Fuel");
        educationAllowAmt = getEarningAmt(payslip, "Education Allowance");
        stipendAmt = getEarningAmt(payslip, "Stipend");
        personalAllowAmt = getEarningAmt(payslip, "Personal Allowance");
        driverAmt = getEarningAmt(payslip, "Driver");
        LTAAmt = getEarningAmt(payslip, "LTA");

        miscEarningsAmt = (payslip.earnings || [])
          .filter(e => !["hra", "conveyance", "nps", "medical", "p4p", "leave encashment", "bonus", "notice pay", "special", "fuel", "education", "stipend", "personal", "driver", "lta"].includes((e.type || e.name || "").toLowerCase()))
          .reduce((sum, e) => sum + e.amount, 0);

        professionalTaxAmt = payslip.professionalTax || getDeductionAmt(payslip, "Professional Tax") || getDeductionAmt(payslip, "PT");
        providentFundAmt = payslip.pfDetails?.employeeContribution || getDeductionAmt(payslip, "PF") || getDeductionAmt(payslip, "Provident Fund");
        esicAmt = payslip.esicDetails?.employeeContribution || getDeductionAmt(payslip, "ESIC");
        LWFAmt = getDeductionAmt(payslip, "LWF") || getDeductionAmt(payslip, "Labor Welfare Fund");
        monthlyTdsAmt = getDeductionAmt(payslip, "TDS") || getDeductionAmt(payslip, "Income Tax");

        // Compute tax details for report matching
        rentPaidAmt = 0;
        salary10Amt = Math.round(basicAmt * 0.10);
        rentNet10Amt = Math.max(0, rentPaidAmt - salary10Amt);
        sal40_50Amt = Math.round(basicAmt * 0.50);
        if (rentPaidAmt > 0) {
          hraExemptAmt = Math.min(hraAmt, rentNet10Amt, sal40_50Amt);
        }
        exemptSec10Amt = hraExemptAmt;
        salaryAfterSec10Amt = Math.max(0, grossIncomeAmt - exemptSec10Amt);
        standardDeductionAmt = 50000;
        salaryBeforeSec16Amt = Math.max(0, salaryAfterSec10Amt - standardDeductionAmt);
        netIncomeAmt = Math.max(0, salaryBeforeSec16Amt - professionalTaxAmt);
        deductionVI_AAmt = Math.min(150000, providentFundAmt);
        totalDeductionVIAAmt = deductionVI_AAmt;
        taxableIncomeAmt = Math.max(0, netIncomeAmt - totalDeductionVIAAmt);
        const projectedAnnualTaxable = taxableIncomeAmt * 12;

        if (regime === "Old") {
          if (projectedAnnualTaxable > 1000000) annualTaxAmt = projectedAnnualTaxable * 0.30;
          else if (projectedAnnualTaxable > 500000) annualTaxAmt = projectedAnnualTaxable * 0.20;
          else if (projectedAnnualTaxable > 250000) annualTaxAmt = projectedAnnualTaxable * 0.05;
        } else {
          if (projectedAnnualTaxable > 1500000) annualTaxAmt = projectedAnnualTaxable * 0.30;
          else if (projectedAnnualTaxable > 1200000) annualTaxAmt = projectedAnnualTaxable * 0.20;
          else if (projectedAnnualTaxable > 900000) annualTaxAmt = projectedAnnualTaxable * 0.15;
          else if (projectedAnnualTaxable > 600000) annualTaxAmt = projectedAnnualTaxable * 0.10;
          else if (projectedAnnualTaxable > 300000) annualTaxAmt = projectedAnnualTaxable * 0.05;
        }
        if (regime === "Old" && projectedAnnualTaxable <= 500000) rebate87AAmt = Math.min(annualTaxAmt, 12500);
        else if (regime === "New" && projectedAnnualTaxable <= 700000) rebate87AAmt = Math.min(annualTaxAmt, 25000);
        annualTaxAmt = Math.max(0, annualTaxAmt - rebate87AAmt);
        cessAmt = Math.round(annualTaxAmt * 0.04);
        annualTaxAmt += cessAmt;
      } else {
        // SCENARIO B: No saved payslip. Perform dynamic proration based on the employee's actual structure.
        const attendanceList = await Attendance.find({
          employee: emp._id,
          date: {
            $gte: new Date(year, month - 1, 1),
            $lte: new Date(year, month - 1, calendarDays)
          }
        }).lean();

        let weeklyOffs = 0;
        let publicHolidays = 0;

        attendanceList.forEach(att => {
          if (att.status === "Present") presentDays++;
          else if (att.status === "WeeklyOff") weeklyOffs++;
          else if (att.status === "Holiday") publicHolidays++;
          else if (att.status === "Absent") absentDays++;
          else if (att.status === "Leave") {
            const lType = (att.leaveType || "").toLowerCase();
            if (lType === "lwp" || lType.includes("unpaid") || lType.includes("loss of pay")) {
              absentDays++; // Unpaid leaves act exactly like absences for salary calculation
            } else {
              paidLeaves++;
            }
          }
          
          if (att.overtime && att.overtime.hours) {
            overtimeHours += att.overtime.hours;
          }
        });

        // "Negative Attendance" Processing:
        // If the database doesn't have a record for every single day of the month,
        // we assume the employee was Present for the unrecorded days (minus standard weekends).
        const recordedDays = presentDays + weeklyOffs + publicHolidays + absentDays + paidLeaves;
        if (recordedDays < calendarDays) {
          const missingDays = calendarDays - recordedDays;
          
          // Heuristic: Out of the missing days, assume 4 are weekly offs (if we haven't already counted them)
          const expectedWeeklyOffs = 4;
          const missingWeeklyOffs = Math.max(0, expectedWeeklyOffs - weeklyOffs);
          const offsToAdd = Math.min(missingDays, missingWeeklyOffs);
          
          weeklyOffs += offsToAdd;
          presentDays += (missingDays - offsToAdd);
        }

        paidDays = presentDays + paidLeaves + weeklyOffs + publicHolidays;
        const prorationFactor = paidDays / calendarDays;

        basicAmt = Math.round(basicAct * prorationFactor);
        pfWage = Math.min(basicAmt, 15000);

        // Fetch dynamic earnings/deductions list
        const earningsList = (emp.payslipStructure?.earnings || []).filter(e => e.enabled);
        const deductionsList = (emp.payslipStructure?.deductions || []).filter(d => d.enabled);

        earningsList.forEach(e => {
          const nameLower = (e.name || e.type || "").toLowerCase();
          let amount = 0;
          if (e.calculationType === "percentage") {
            amount = Math.round((basicAmt * (e.percentage || 0)) / 100);
          } else {
            amount = Math.round((e.fixedAmount || 0) * prorationFactor);
          }

          if (nameLower.includes("hra")) hraAmt = amount;
          else if (nameLower.includes("conveyance")) conveyanceAmt = amount;
          else if (nameLower.includes("nps")) npsContributionAmt = amount;
          else if (nameLower.includes("medical")) medicalAmt = amount;
          else if (nameLower.includes("p4p")) p4pAmt = amount;
          else if (nameLower.includes("leave encashment")) leaveEncashmentAmt = amount;
          else if (nameLower.includes("bonus")) bonusAmt = amount;
          else if (nameLower.includes("notice pay")) noticePayReimbAmt = amount;
          else if (nameLower.includes("special")) specialAllowAmt = amount;
          else if (nameLower.includes("fuel")) fuelAmt = amount;
          else if (nameLower.includes("education")) educationAllowAmt = amount;
          else if (nameLower.includes("stipend")) stipendAmt = amount;
          else if (nameLower.includes("personal")) personalAllowAmt = amount;
          else if (nameLower.includes("driver")) driverAmt = amount;
          else if (nameLower.includes("lta")) LTAAmt = amount;
          else miscEarningsAmt += amount;
        });

        const standardHourlyWage = basicAct / 26 / 8;
        overtimeAmt = Math.round(standardHourlyWage * 1.5 * overtimeHours);

        grossIncomeAmt = basicAmt + hraAmt + conveyanceAmt + npsContributionAmt +
                         medicalAmt + p4pAmt + leaveEncashmentAmt + bonusAmt + noticePayReimbAmt +
                         specialAllowAmt + fuelAmt + educationAllowAmt + stipendAmt +
                         personalAllowAmt + driverAmt + LTAAmt + miscEarningsAmt + overtimeAmt;

        // PT
        if (emp.jobDetails?.workState?.toLowerCase() === "maharashtra" && grossIncomeAmt > 10000) {
          professionalTaxAmt = 200;
        }

        // PF
        const hasPF = emp.pfApplicable === "yes" || deductionsList.some(d => {
          const nameLower = (d.name || d.type || "").toLowerCase();
          return nameLower === "pf" || nameLower.includes("provident fund");
        });
        if (hasPF) {
          providentFundAmt = Math.round(pfWage * 0.12);
        }

        // ESIC
        // Use the same flag the payroll run uses (emp.esicApplicable), not the
        // payrollPreferences copy which defaults to "yes" for everyone.
        const hasESIC = emp.esicApplicable === "yes" && grossIncomeAmt <= 21000;
        if (hasESIC) {
          esicAmt = Math.ceil(grossIncomeAmt * 0.0075);
        }

        // LWF / MLWF is never auto-added here. It only appears when the payroll
        // run actually deducted it on the saved payslip (Scenario A).
        LWFAmt = 0;

        // Simple tax projection
        rentPaidAmt = 0;
        salary10Amt = Math.round(basicAmt * 0.10);
        rentNet10Amt = Math.max(0, rentPaidAmt - salary10Amt);
        sal40_50Amt = Math.round(basicAmt * 0.50);
        if (rentPaidAmt > 0) {
          hraExemptAmt = Math.min(hraAmt, rentNet10Amt, sal40_50Amt);
        }
        exemptSec10Amt = hraExemptAmt;
        salaryAfterSec10Amt = Math.max(0, grossIncomeAmt - exemptSec10Amt);
        standardDeductionAmt = 50000;
        salaryBeforeSec16Amt = Math.max(0, salaryAfterSec10Amt - standardDeductionAmt);
        netIncomeAmt = Math.max(0, salaryBeforeSec16Amt - professionalTaxAmt);
        deductionVI_AAmt = Math.min(150000, providentFundAmt);
        totalDeductionVIAAmt = deductionVI_AAmt;
        taxableIncomeAmt = Math.max(0, netIncomeAmt - totalDeductionVIAAmt);
        const projectedAnnualTaxable = taxableIncomeAmt * 12;

        if (regime === "Old") {
          if (projectedAnnualTaxable > 1000000) annualTaxAmt = projectedAnnualTaxable * 0.30;
          else if (projectedAnnualTaxable > 500000) annualTaxAmt = projectedAnnualTaxable * 0.20;
          else if (projectedAnnualTaxable > 250000) annualTaxAmt = projectedAnnualTaxable * 0.05;
        } else {
          if (projectedAnnualTaxable > 1500000) annualTaxAmt = projectedAnnualTaxable * 0.30;
          else if (projectedAnnualTaxable > 1200000) annualTaxAmt = projectedAnnualTaxable * 0.20;
          else if (projectedAnnualTaxable > 900000) annualTaxAmt = projectedAnnualTaxable * 0.15;
          else if (projectedAnnualTaxable > 600000) annualTaxAmt = projectedAnnualTaxable * 0.10;
          else if (projectedAnnualTaxable > 300000) annualTaxAmt = projectedAnnualTaxable * 0.05;
        }
        if (regime === "Old" && projectedAnnualTaxable <= 500000) rebate87AAmt = Math.min(annualTaxAmt, 12500);
        else if (regime === "New" && projectedAnnualTaxable <= 700000) rebate87AAmt = Math.min(annualTaxAmt, 25000);
        annualTaxAmt = Math.max(0, annualTaxAmt - rebate87AAmt);
        cessAmt = Math.round(annualTaxAmt * 0.04);
        annualTaxAmt += cessAmt;
        monthlyTdsAmt = Math.round(annualTaxAmt / 12);

        totalDeductionsAmt = providentFundAmt + professionalTaxAmt + LWFAmt + esicAmt + monthlyTdsAmt;
        netPayAmt = grossIncomeAmt - totalDeductionsAmt;
      }

      // Compile row (144-columns layout map)
      const row = {
        // Section 1: Employee Master Details
        EMP_CODE: emp.employeeId,
        EMP_NAME: `${emp.personalDetails?.firstName} ${emp.personalDetails?.lastName}`,
        DOB: emp.personalDetails?.dateOfBirth ? emp.personalDetails.dateOfBirth.toISOString().split("T")[0] : "N/A",
        DOJ: emp.personalDetails?.dateOfJoining ? emp.personalDetails.dateOfJoining.toISOString().split("T")[0] : "N/A",
        FH_NAME: emp.personalDetails?.fhName || "N/A",
        GENDER: emp.personalDetails?.gender || "N/A",
        DO1: emp.personalDetails?.dateOfJoining ? emp.personalDetails.dateOfJoining.toISOString().split("T")[0] : "N/A",
        DESIG_NAME: emp.jobDetails?.designation || "N/A",
        DEPT_NAME: emp.jobDetails?.department || "N/A",
        DIVISION_NAME: emp.jobDetails?.divisionName || "N/A",
        GRADE_NAME: emp.jobDetails?.gradeName || "N/A",
        COSTCENTER_NAME: emp.jobDetails?.costCenterName || "CC1001",
        LOCATION_NAME: emp.jobDetails?.workLocation || "Pune",
        PT_LOCATION_NAME: emp.jobDetails?.ptLocationName || "Pune",
        TDS_LOCATION_NAME: emp.jobDetails?.tdsLocationName || "Pune",
        PAY_MODE: emp.salaryDetails?.payMode || "Bank Transfer",
        BANK_NAME: emp.salaryDetails?.bankAccount?.bankName || "HDFC",
        BANK_ACC_NO: emp.salaryDetails?.bankAccount?.accountNumber || "N/A",
        PAN_NO: emp.salaryDetails?.panNumber || "N/A",
        PF_NO: emp.salaryDetails?.pfNumber || "N/A",
        AADHAAR_NO: emp.salaryDetails?.aadharNumber || "N/A",
        UAN_NO: emp.salaryDetails?.uanNumber || "N/A",
        PROCESS_STATUS: "Processed",
        COMPANY_EMAIL_ID: emp.jobDetails?.companyEmail || "N/A",
        PERSONAL_EMAIL_ID: emp.personalDetails?.email || "N/A",
        IFSC_CODE: emp.salaryDetails?.bankAccount?.ifscCode || "N/A",
        EMPLOYEE_ID: emp._id.toString(),

        // Section 2: Salary Earnings - Ledger Mapping
        BASIC_ACT: basicAct,
        BASIC_PRJ: basicAct * 12,
        BASIC_AMT: basicAmt,
        HRA_ACT: hraAct,
        HRA_PRJ: hraAct * 12,
        HRA_AMT: hraAmt,
        CONVEYANCE_ACT: conveyanceAct,
        CONVEYANCE_PRJ: conveyanceAct * 12,
        CONVEYANCE_AMT: conveyanceAmt,
        NPS_CONTRIBUTION_EMPLOYEE_ACT: npsContributionAct,
        NPS_CONTRIBUTION_EMPLOYEE_PRJ: npsContributionAct * 12,
        NPS_CONTRIBUTION_EMPLOYEE_AMT: npsContributionAmt,
        MEDICAL_ACT: medicalAct,
        MEDICAL_PRJ: medicalAct * 12,
        MEDICAL_AMT: medicalAmt,
        P4P_ACT: p4pAct,
        P4P_PRJ: p4pAct * 12,
        P4P_AMT: p4pAmt,
        LEAVE_ENCASHMENT_ACT: leaveEncashmentAct,
        LEAVE_ENCASHMENT_PRJ: leaveEncashmentAct * 12,
        LEAVE_ENCASHMENT_AMT: leaveEncashmentAmt,
        BONUS_ACT: bonusAct,
        BONUS_PRJ: bonusAct * 12,
        BONUS_AMT: bonusAmt,
        NOTICE_PAY_REIMBURSEMENT_ACT: noticePayReimbAct,
        NOTICE_PAY_REIMBURSEMENT_PRJ: noticePayReimbAct * 12,
        NOTICE_PAY_REIMBURSEMENT_AMT: noticePayReimbAmt,

        // Section 3: Additional Earnings
        SPECIAL_ALLOW_ACT: specialAllowAct,
        SPECIAL_ALLOW_PRJ: specialAllowAct * 12,
        SPECIAL_ALLOW_AMT: specialAllowAmt,
        FUEL_ACT: fuelAct,
        FUEL_PRJ: fuelAct * 12,
        FUEL_AMT: fuelAmt,
        EDUCATION_ALLOW_ACT: educationAllowAct,
        EDUCATION_ALLOW_PRJ: educationAllowAct * 12,
        EDUCATION_ALLOW_AMT: educationAllowAmt,
        STIPEND_ACT: stipendAct,
        STIPEND_PRJ: stipendAct * 12,
        STIPEND_AMT: stipendAmt,
        PERSONAL_ALLOW_ACT: personalAllowAct,
        PERSONAL_ALLOW_PRJ: personalAllowAct * 12,
        PERSONAL_ALLOW_AMT: personalAllowAmt,
        DRIVER_ACT: driverAct,
        DRIVER_PRJ: driverAct * 12,
        DRIVER_AMT: driverAmt,
        LTA_ACT: LTAAct,
        LTA_PRJ: LTAAct * 12,
        LTA_AMT: LTAAmt,
        MISC_EARNINGS_ACT: miscEarningsAct,
        MISC_EARNINGS_PRJ: miscEarningsAct * 12,
        MISC_EARNINGS_AMT: miscEarningsAmt,
        OVERTIME_WAGES_AMT: overtimeAmt,

        // Section 4: Income Summary
        GROSS_INCOME_AMT: grossIncomeAmt,

        // Section 5: HRA Calculation Fields
        EXE_10_CON_AMT: 0,
        RENT_PAID_AMT: rentPaidAmt,
        SALARY_10_AMT: salary10Amt,
        RENT_NET_10_AMT: rentNet10Amt,
        SAL_40_50_AMT: sal40_50Amt,

        // Section 6: Section 10 Exemptions
        HRA_EXEMPT_AMT: hraExemptAmt,
        LTA_EXEMPT_AMT: LTAExemptAmt,
        GRATUITY_EXEMPT_AMT: gratuityExemptAmt,
        VEHICLE_EXEMPT_AMT: vehicleExemptAmt,
        LEAVE_EXEMPT_AMT: leaveExemptAmt,
        EXEMPT_SEC_10_AMT: exemptSec10Amt,

        // Section 7: Salary Computation
        SALARY_AFTER_SEC10_AMT: salaryAfterSec10Amt,
        PREVIOUS_SALARY_AMT: previousSalaryAmt,
        STANDARD_DEDUCTION_AMT: standardDeductionAmt,
        SALARY_BEFORE_SEC16_AMT: salaryBeforeSec16Amt,
        PROFESSIONAL_TAX_AMT: professionalTaxAmt,
        PROVIDENT_FUND_AMT: providentFundAmt,
        ESIC_AMT: esicAmt,
        MLWF_AMT: LWFAmt,
        OTHER_DEDUCTIONS_AMT: Math.max(0, totalDeductionsAmt - providentFundAmt - professionalTaxAmt - esicAmt - LWFAmt - monthlyTdsAmt),
        OTHER_INCOME_AMT: otherIncomeAmt,
        INCOME_HOUSE_PROPERTY_AMT: incomeHousePropertyAmt,
        NET_INCOME_AMT: netIncomeAmt,
        INTEREST_HOUSING_LOAN_AMT: interestHousingLoanAmt,

        // Section 8: Previous Year Details
        PREV_PT_AMT: 0,
        ANNUAL_PF_AMT: providentFundAmt * 12,
        ANNUAL_VPF_AMT: 0,

        // Section 9: Chapter VI-A Deductions
        PENSION_80CCC_AMT: pension80CCCAmt,
        INSURANCE_AMT: insuranceAmt,
        NSC_CURRENT_AMT: nscCurrentAmt,
        NSC_INTEREST_AMT: nscInterestAmt,
        PPF_AMT: ppfAmt,
        MUTUAL_FUND_AMT: mutualFundAmt,
        ULIP_AMT: ulipAmt,
        TUITION_FEE_AMT: tuitionFeeAmt,
        INFRA_BOND_AMT: infraBondAmt,
        CTD_AMT: ctdAmt,
        FIXED_DEPOSIT_AMT: fixedDepositAmt,
        HOUSING_PRINCIPAL_AMT: housingPrincipalAmt,
        HOME_LOAN_SCHEME_AMT: homeLoanSchemeAmt,
        ELSS_AMT: elssAmt,
        PRE_EMI_AMT: preEmiAmt,
        SUKANYA_SAMRIDDHI_AMT: sukanyaSamriddhiAmt,
        NPS_80CCD1B_AMT: nps80CCD1BAmt,

        // Section 10: Deduction Totals
        DEDUCTION_VIA_A_AMT: deductionVI_AAmt,

        // Section 11: Other Deductions
        DED_80D_AMT: ded80DAmt,
        DED_80DD_AMT: ded80DDAmt,
        DED_80DDB_AMT: ded80DDBAmt,
        DED_80E_AMT: ded80EAmt,
        DED_80U_AMT: ded80UAmt,
        DED_80G_AMT: ded80GAmt,
        DED_80EEA_AMT: ded80EEAAmt,
        DED_80EEB_AMT: ded80EEBAmt,
        DED_80CCD2_AMT: ded80CCD2Amt,

        // Section 12: Deduction Summary
        DEDUCTION_VIA_B_AMT: deductionVI_BAmt,
        TOTAL_DEDUCTION_VIA_AMT: totalDeductionVIAAmt,

        // Section 13: Tax Calculation
        TAXABLE_INCOME_AMT: taxableIncomeAmt,
        SURCHARGE_AMT: 0,
        REBATE_87A_AMT: rebate87AAmt,
        CESS_AMT: cessAmt,
        ANNUAL_TAX_AMT: annualTaxAmt,
        TAX_DEDUCTION_AMT: monthlyTdsAmt, // Monthly TDS
        PREVIOUS_IT_AMT: 0,
        NET_TAX_AMT: monthlyTdsAmt,
        TAX_TYPE: regime,

        // Section 14: Summary Columns
        SALARY_AFTER_DEDUCTIONS: grossIncomeAmt - totalDeductionsAmt,
        TOTAL_EARNINGS_AMT: grossIncomeAmt,
        TOTAL_DEDUCTIONS_AMT: totalDeductionsAmt,
        NET_PAY_AMT: netPayAmt,

        // Custom parameters for proration tracking
        attendanceSummary: {
          calendarDays,
          paidDays,
          presentDays,
          paidLeaves,
          absentDays,
          overtimeHours
        },
        employerContributions: {
          providentFund: Math.round(pfWage * 0.12),
          esic: esicAmt > 0 ? (payslip?.esicDetails?.employerContribution || Math.ceil(grossIncomeAmt * 0.0325)) : 0,
          lwf: LWFAmt > 0 ? LWFAmt * 3 : 0,
          gratuity: emp.gratuityApplicable === "yes" ? Math.round(basicAmt * 15 / 26 / 12) : 0
        }
      };

      reconciliationRows.push(row);
    }

    return reconciliationRows;
  }
}

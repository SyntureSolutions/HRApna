import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

import StatutoryConfig from "./StatutoryConfig";
import { StatutoryCalculator } from "@/lib/utils/statutoryCalculations";

const DEFAULT_USER_ID = "674e92d8ce08af0109923297"; // Default admin ID for system actions.

// Module Permission Schema
const modulePermissionSchema = new mongoose.Schema({
  moduleName: { type: String, required: true },
  read: { type: Boolean, default: false },
  write: { type: Boolean, default: false },
  delete: { type: Boolean, default: false },
}, { _id: false });

// Salary Structure Schemas (from Template)
const earningComponentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  enabled: {
    type: Boolean,
    default: true,
  },
  editable: {
    type: Boolean,
    default: true,
  },
  calculationType: {
    type: String,
    enum: ['percentage', 'fixed'],
    default: 'percentage',
  },
  percentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  fixedAmount: {
    type: Number,
    default: 0,
    min: 0,
  },
}, { _id: false });

const deductionComponentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  enabled: {
    type: Boolean,
    default: true,
  },
  editable: {
    type: Boolean,
    default: true,
  },
  calculationType: {
    type: String,
    enum: ['percentage', 'fixed'],
    default: 'percentage',
  },
  percentage: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  fixedAmount: {
    type: Number,
    default: 0,
    min: 0,
  },
}, { _id: false });

const payslipFieldSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  enabled: {
    type: Boolean,
    default: true,
  },
}, { _id: false });

// Employee's Personal Payslip Structure
const employeePayslipStructureSchema = new mongoose.Schema({
  salaryType: {
    type: String,
    enum: ['monthly', 'perday'],
    default: 'monthly',
  },
  basicSalary: {
    type: Number,
    required: true,
    min: 0,
  },
  earnings: [earningComponentSchema],
  deductions: [deductionComponentSchema],
  additionalFields: [payslipFieldSchema],
  // Computed fields
  totalEarnings: {
    type: Number,
    default: 0,
  },
  totalDeductions: {
    type: Number,
    default: 0,
  },
  netSalary: {
    type: Number,
    default: 0,
  },
  perDaySalary: {
    type: Number,
    default: 0,
  },
  grossSalary: {
    type: Number,
    default: 0,
  },
}, { _id: false });

const bankAccountSchema = new mongoose.Schema({
  accountNumber: {
    type: String,
    required: true,
  },
  bankName: {
    type: String,
    required: true,
  },
  ifscCode: {
    type: String,
    required: true,
  },
  branch: String,
  branchAddress: String, // NEW FIELD
});

const documentSchema = new mongoose.Schema({
  id: String,
  name: String,
  type: String,
  size: Number,
  category: String,
  categoryName: String,
  uploadDate: Date,
  url: String,
  cloudinaryId: String,
  cloudinaryUrl: String,
  thumbnail: String,
});

const attendanceApprovalSchema = new mongoose.Schema({
  required: {
    type: String,
    enum: ["yes", "no"],
    default: "no",
  },
  shift1Supervisor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    default: null,
    required: false,
  },
  shift2Supervisor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Employee",
    default: null,
    required: false,
  },
});

const employeeSchema = new mongoose.Schema(
  {
    employeeId: {
      type: String,
      required: true,
      unique: true,
    },
    // NEW FIELD: Password for login
    password: {
      type: String,
      select: false, // Do not return by default
    },
    // NEW FIELD: Role (Resticted Access)
    role: {
      type: String,
      enum: ["employee", "attendance_only", "admin", "supervisor", "hr"],
      default: "employee"
    },
    // NEW FIELD: Module Permissions (RBAC)
    modulePermissions: {
      type: [modulePermissionSchema],
      default: [],
    },
    // NEW FIELD: Compliance Status
    isCompliant: {
      type: Boolean,
      default: false
    },
    // NEW FIELD: TDS Applicable
    isTDSApplicable: {
      type: Boolean,
      default: false
    },
    personalDetails: {
      firstName: {
        type: String,
        required: true,
      },
      lastName: {
        type: String,
        required: true,
      },
      email: {
        type: String,
        required: true,
        unique: true,
      },
      phone: {
        type: String,
        required: true,
      },
      // NEW FIELD: Blood Group
      bloodGroup: String,
      fhName: { type: String, default: "" },
      // NEW FIELDS: Addresses
      address: { // Keeping for backward compatibility or as Current Address
        street: String,
        city: String,
        state: String,
        zipCode: String,
      },
      temporaryAddress: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
      },
      permanentAddress: {
        street: String,
        city: String,
        state: String,
        zipCode: String,
      },
      dateOfJoining: {
        type: Date,
        required: true,
      },
      dateOfBirth: Date,
      gender: {
        type: String,
        enum: ["Male", "Female", "Other"],
      },
      emergencyContact: {
        name: String,
        relationship: String,
        phone: String,
        address: String, // NEW FIELD
      },
    },
    jobDetails: {
      department: {
        type: String,
        required: true,
      },
      departmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
        required: false,
        default: null,
      },
      employeeType: String,
      employeeTypeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "EmployeeType",
        required: false,
        default: null,
      },
      category: String,
      categoryId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "EmployeeCategory",
        required: false,
        default: null,
      },
      // NEW FIELD: Grade Band
      gradeBand: {
        type: String,
        default: null,
      },
      divisionName: { type: String, default: "" },
      gradeName: { type: String, default: "" },
      ptLocationName: { type: String, default: "" },
      tdsLocationName: { type: String, default: "" },
      companyEmail: { type: String, default: "" },
      organization: String,
      organizationId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Organization",
        required: false,
        default: null,
      },
      businessUnitId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "BusinessUnit",
        required: false,
        default: null,
      },
      teamId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Team",
        required: false,
        default: null,
      },
      costCenterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "CostCenter",
        required: false,
        default: null,
      },
      designation: { // Employee Designation
        type: String,
        required: true,
      },
      reportingManager: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee",
        default: null,
        required: false,
      },
      // NEW FIELDS: Team Lead and Supervisor
      teamLead: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Employee",
        default: null,
      },
      supervisorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
      workLocation: String,
      assignedOfficeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "OfficeLocation",
        default: null
      },
      biometricDeviceId: {
        type: String,
        trim: true,
        default: null
      },
      defaultShift: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "WorkingShift",
        default: null,
      },
      attendanceSettings: {
        allowedModes: {
          type: [String],
          enum: ["Web", "Mobile", "Biometric"],
          default: ["Web", "Mobile"]
        },
        requireGeofencing: {
          type: Boolean,
          default: true
        },
        requireIPWhitelisting: {
          type: Boolean,
          default: false
        }
      },
      workState: { // For PT and Statutory Compliance
        type: String,
        default: 'Maharashtra' // Fallback
      },
    },
    salaryDetails: {
      bankAccount: {
        accountNumber: { type: String, required: true },
        bankName: { type: String, required: true },
        ifscCode: { type: String, required: true },
        branch: String,
        branchAddress: String, // New Field
      },
      panNumber: String,
      aadharNumber: String,
      payMode: { type: String, default: "Bank Transfer" },
      pfNumber: { type: String, default: "" },
      uanNumber: { type: String, default: "" },
      esiNumber: { type: String, default: "" }, // ESIC IP Number (10 digits)
    },

    // Employee's Personal Payslip Structure
    payslipStructure: {
      type: employeePayslipStructureSchema,
      required: true,
    },

    // NEW FIELD: Variable Pay Structure (Target Amounts)
    variablePayStructure: [{
      componentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'VariablePayConfig',
        required: true
      },
      targetAmount: {
        type: Number,
        required: true,
        min: 0
      },
      frequency: {
        type: String,
        enum: ['Monthly', 'Quarterly', 'Half-Yearly', 'Annually'],
        default: 'Monthly'
      }
    }],

    workingHr: {
      type: Number,
      required: true,
    },
    otApplicable: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    esicApplicable: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    pfApplicable: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    probation: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    isAttending: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    gratuityApplicable: {
      type: String,
      enum: ["yes", "no"],
      default: "no",
    },
    payrollPreferences: {
      taxRegime: { type: String, enum: ["Old", "New"], default: "Old" },
      lwfApplicable: { type: String, enum: ["yes", "no"], default: "no" },
      esicApplicable: { type: String, enum: ["yes", "no"], default: "no" },
    },
    attendanceApproval: {
      type: attendanceApprovalSchema,
      default: () => ({
        required: "no",
        shift1Supervisor: null,
        shift2Supervisor: null,
      }),
    },
    documents: {
      type: [documentSchema],
      default: [],
    },
    compOffBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    // NEW FIELD: Leave Quotas explicitly set by HR
    leaveQuotas: {
      Casual: { type: Number, default: 12 },
      Sick: { type: Number, default: 12 },
      Earned: { type: Number, default: 15 },
    },
    status: {
      type: String,
      enum: ["Active", "Inactive", "Suspended", "Terminated", "PRE_ONBOARDING"],
      default: "Active",
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      default: DEFAULT_USER_ID,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: DEFAULT_USER_ID,
    },
    sessionToken: {
      type: String,
    },
    healthDetails: {
    physicallyFit: { type: String, enum: ['Yes', 'No'], default: 'Yes' },
    diseaseName: { type: String },
    diseaseLevel: { type: String },
    mentallyFit: { type: String, enum: ['Yes', 'No'], default: 'Yes' },
    ableToSeeClearly: { type: String, enum: ['Yes', 'No'], default: 'Yes' }
  }
},
{
  timestamps: true,
  }
);

// Indexes
employeeSchema.index({ 'jobDetails.department': 1 });
employeeSchema.index({ 'jobDetails.organizationId': 1 });
employeeSchema.index({ 'jobDetails.departmentId': 1 });
employeeSchema.index({ status: 1 });

// Virtual for full name
employeeSchema.virtual('fullName').get(function () {
  return `${this.personalDetails.firstName} ${this.personalDetails.lastName}`;
});

// Method to calculate salary components
employeeSchema.methods.calculateSalaryComponents = function (statutoryConfig = null, params = {}) {
  // Robust parameter parsing
  let actualParams = params;
  if (statutoryConfig && typeof statutoryConfig === 'object' && !statutoryConfig.ptSlabs) {
    actualParams = statutoryConfig;
    statutoryConfig = null;
  }
  // extraEarnings: wage items for the month (e.g. overtime) that count towards gross, ESIC and PT.
  // rules: company PF / ESIC / MLWF rules from Payroll Settings (StatutoryCalculator.rulesFromConfig)
  const { workingDaysInMonth = 26, presentDays = null, lopDays = 0, month = null, extraEarnings = [], rules: rulesParam = null } = actualParams || {};
  const rules = rulesParam || StatutoryCalculator.rulesFromConfig(null);

  const structure = this.payslipStructure;
  if (!structure) {
    throw new Error("Salary structure (payslipStructure) is missing for this employee.");
  }

  const standardBasic = structure.basicSalary || 0;
  // Calculate LWP proration factor precisely
  const prorationFactor = workingDaysInMonth > 0 ? Math.max(0, (workingDaysInMonth - lopDays)) / workingDaysInMonth : 1;

  // Prorated Basic Salary
  let basicSalary = standardBasic * prorationFactor;

  // Calculate earnings based on the actual basic salary & proration factor for fixed amounts
  const earnings = structure.earnings || [];
  const calculatedEarnings = earnings
    .filter(e => e.enabled)
    .map(earning => {
      let amount = 0;
      if (earning.calculationType === 'percentage') {
        // Percentage of prorated basic
        amount = (basicSalary * (earning.percentage || 0)) / 100;
      } else {
        // Prorate fixed earnings as well
        amount = (earning.fixedAmount || 0) * prorationFactor;
      }
      return {
        ...earning.toObject(),
        calculatedAmount: Math.round(amount)
      };
    });

  (extraEarnings || [])
    .filter(x => x && x.amount > 0)
    .forEach(x => {
      calculatedEarnings.push({
        name: x.name,
        enabled: true,
        calculationType: 'fixed',
        calculatedAmount: Math.round(x.amount),
        autoCalculated: true,
        isOvertime: !!x.isOvertime,
      });
    });

  // Calculate Gross Salary (Actual Basic + Earnings)
  const grossSalary = basicSalary + calculatedEarnings.reduce((sum, e) => sum + e.calculatedAmount, 0);

  // Identify names of stat deductions to suppress from generic list
  const statDeductionNames = ['provident fund', 'pf', 'professional tax', 'pt', 'esic'];

  // Calculate configured deductions
  const deductions = structure.deductions || [];
  let calculatedDeductions = deductions
    .filter(d => d.enabled)
    .filter(d => {
      // Suppress manual entries that will be auto-calculated later
      const n = (d.name || '').toLowerCase().trim();
      // Statutory and employer-side items are only ever auto-calculated below.
      // Old manual rows in the salary structure (e.g. "Employee State Insurance (ESIC)",
      // "ESIC - Employer 3.25%", "Income Tax 10%", "MLWF") must never be deducted again.
      if (n.includes('employer')) return false;
      if (n === 'pf' || n.includes('provident fund') || /\bepf\b/.test(n)) return false;
      if (/\besic?\b/.test(n) || n.includes('state insurance')) return false;
      if (n === 'pt' || n.includes('professional tax') || n.includes('ptrc')) return false;
      if (/\bm?lwf\b/.test(n) || n.includes('labour welfare') || n.includes('labor welfare')) return false;
      if (/\btds\b/.test(n) || n.includes('income tax')) return false;
      if (n.includes('gratuity')) return false;
      return true;
    })
    .map(deduction => {
      let amount = 0;
      if (deduction.calculationType === 'percentage') {
        amount = (basicSalary * (deduction.percentage || 0)) / 100;
      } else {
        // Typically fixed deductions aren't prorated, but can depend on policy. Keka often doesn't prorate fixed deductions unless specified.
        amount = deduction.fixedAmount || 0;
      }
      return {
        ...deduction.toObject(),
        calculatedAmount: Math.round(amount)
      };
    });

  // ========== AUTO-CALCULATED STATUTORY DEDUCTIONS (India Compliance) ==========

  // 1. PF (Provident Fund) - 12% of Basic, capped at 15,000 ceiling per month *prorated*
  if (rules.pfEnabled && this.pfApplicable === 'yes') {
    // PF wages = earned Basic + DA. Ceiling and rates come from Payroll Settings
    // (e.g. ceiling 15,000 or 25,000, or "actual" = no ceiling).
    const daAmount = calculatedEarnings
      .filter(e => { const n = (e.name || '').toLowerCase().trim(); return n === 'da' || n.includes('dearness'); })
      .reduce((sum, e) => sum + e.calculatedAmount, 0);
    const fullPfWages = Math.round(basicSalary + daAmount);
    const pfWages = rules.pfCalcMode === 'actual' ? fullPfWages : Math.min(fullPfWages, rules.pfWageLimit);
    const epsWages = Math.min(pfWages, rules.epsWageLimit);

    const pfEmployee = Math.round(pfWages * rules.pfEmployeeRate / 100);
    const pfEmployer = Math.round(pfWages * rules.pfEmployerRate / 100);
    const epsContribution = Math.min(pfEmployer, Math.round(epsWages * rules.epsRate / 100));

    calculatedDeductions.push({
      name: 'Provident Fund (PF)',
      calculatedAmount: pfEmployee,
      autoCalculated: true,
      employerContribution: pfEmployer,
      pfWages,
      epsWages,
      epsContribution,
      edliContribution: Math.round(Math.min(pfWages, rules.epsWageLimit) * rules.edliRate / 100),
      adminCharges: Math.round(pfWages * rules.pfAdminRate / 100),
    });
  }

  // 2. ESIC - on gross (basic + allowances + overtime) when within the ESIC limit (default 21,000)
  const overtimeInGross = calculatedEarnings.filter(e => e.isOvertime).reduce((s, e) => s + e.calculatedAmount, 0);
  const esicWages = Math.round(grossSalary - (rules.esicIncludeOvertime ? 0 : overtimeInGross));
  if (rules.esicEnabled && this.esicApplicable === 'yes' && esicWages <= rules.esicWageLimit) {
    const esicEmployee = Math.ceil(esicWages * rules.esicEmployeeRate / 100);
    const esicEmployer = Math.ceil(esicWages * rules.esicEmployerRate / 100);

    calculatedDeductions.push({
      name: 'ESIC',
      calculatedAmount: esicEmployee,
      autoCalculated: true,
      employerContribution: esicEmployer,
      esicWages,
    });
  }

  // 2b. MLWF - only when switched on in Payroll Settings, and only in the chosen months (e.g. June & December)
  if (rules.lwfEnabled && month && rules.lwfMonths.includes(Number(month))) {
    calculatedDeductions.push({
      name: 'MLWF',
      calculatedAmount: Math.round(rules.lwfEmployee),
      autoCalculated: true,
      employerContribution: Math.round(rules.lwfEmployer),
    });
  }

  // 3. Professional Tax (PT) - State specific
  // 3. Professional Tax (PT) - State specific
  // Slabs are now fetched dynamically from StatutoryConfig
  const workState = this.jobDetails?.workState || 'Maharashtra';
  const ptAmount = StatutoryCalculator.calculateProfessionalTax(grossSalary, workState, statutoryConfig);



  if (ptAmount > 0 && this.isCompliant === true) {
    calculatedDeductions.push({
      name: 'Professional Tax (PT)',
      calculatedAmount: ptAmount,
      autoCalculated: true
    });
  }

  // 4. TDS (Income Tax) - Placeholder logic for now
  // In a real system, this would use investment declarations and annual projections
  if (this.isTDSApplicable) {
    const annualGross = grossSalary * 12;
    let monthlyTDS = 0;
    if (annualGross > 700000) { // Simple 7L exemption logic for New Regime
      monthlyTDS = Math.round(((annualGross - 700000) * 0.1) / 12);
    }

    if (monthlyTDS > 0) {
      calculatedDeductions.push({
        name: 'Income Tax (TDS)',
        calculatedAmount: monthlyTDS,
        autoCalculated: true
      });
    }
  }

  // 5. Gratuity (Provision) - Employer Contribution
  // Formula: (Basic * 15 / 26) / 12
  if (this.gratuityApplicable === 'yes') {
    // We import StatutoryCalculator here to avoid circular dependencies if it's in a utils file
    // Or just inline the logic as it's simple enough and we want to keep model self-contained
    const yearlyGratuity = (basicSalary * 15) / 26;
    const monthlyGratuity = Math.round(yearlyGratuity / 12);

    // We add this as a deduction with 0 employee contribution but with employer contribution
    // This allows it to show up in salary slips/reports as a component without deducting from Net Salary
    // OR we can just track it. Keka usually shows it as part of CTC but not in-hand.

    // OPTION: Add to "Deductions" with 0 amount to show in payslip structure?
    // Better: Add it to a new array or just handle it as a deduction with 0 employee share

    calculatedDeductions.push({
      name: 'Gratuity (Provision)',
      calculatedAmount: 0, // Not deducted from employee
      autoCalculated: true,
      employerContribution: monthlyGratuity,
      isGratuity: true
    });
  }

  // ============================================================================

  const totalEarnings = grossSalary;
  const totalDeductions = calculatedDeductions.reduce((sum, d) => sum + d.calculatedAmount, 0);
  const netSalary = Math.round(totalEarnings - totalDeductions);

  return {
    basicSalary,
    standardBasic,
    earnings: calculatedEarnings,
    deductions: calculatedDeductions,
    totalEarnings,
    totalDeductions,
    netSalary,
    salaryType: structure.salaryType,
    lopAmount: Math.round(standardBasic - basicSalary) // LOP = Standard Basic minus Prorated Basic
  };
};

// Method to update computed salary fields
employeeSchema.methods.updateComputedSalary = function (statutoryConfig = null) {
  const calculated = this.calculateSalaryComponents(statutoryConfig);
  this.payslipStructure.totalEarnings = calculated.totalEarnings;
  // IMPORTANT: Don't overwrite grossSalary - it represents CTC entered by user
  // grossSalary is set by the form and should be preserved
  // this.payslipStructure.grossSalary remains as the user-entered CTC value
  this.payslipStructure.totalDeductions = calculated.totalDeductions;
  this.payslipStructure.netSalary = calculated.netSalary;
  if (this.payslipStructure.salaryType === 'perday') {
    this.payslipStructure.perDaySalary = this.payslipStructure.basicSalary;
  }
};

// Pre-save middleware
employeeSchema.pre('save', async function (next) {
  if (!this.workingHr) {
    this.workingHr = 9;
  }

  // Update computed salary fields if payslip structure changed
  if (this.isModified('payslipStructure') || this.isModified('jobDetails.workState')) {
    try {
      // Fetch statutory config if workState is defined
      let statutoryConfig = null;
      if (this.jobDetails && this.jobDetails.workState) {
        const StatutoryConfig = mongoose.models.StatutoryConfig || mongoose.model('StatutoryConfig');
        statutoryConfig = await StatutoryConfig.findOne({
          state: { $regex: new RegExp(`^${this.jobDetails.workState}$`, 'i') }
        });
      }
      this.updateComputedSalary(statutoryConfig);
    } catch (error) {
      console.error("Error fetching statutory config in pre-save:", error);
      // Proceed with default/fallback calculation
      this.updateComputedSalary(null);
    }
  }

  // Hash password if modified (only if not already a bcrypt hash to prevent double-hashing)
  if (this.isModified("password") && this.password) {
    const isBcrypt = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(this.password);
    if (!isBcrypt) {
      this.password = await bcrypt.hash(this.password, 10);
    }
  }

  next();
});

// Method to compare password
employeeSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to get JWT token
employeeSchema.methods.getJwtToken = function (role) {
  return jwt.sign({ id: this._id, role: role || this.role }, process.env.JWT_SECRET || "fallback_secret_key_change_me", {
    expiresIn: process.env.JWT_EXPIRE || "30d",
  });
};


// Delete existing model
if (mongoose.models.Employee) {
  delete mongoose.models.Employee;
}

export default mongoose.models.Employee || mongoose.model("Employee", employeeSchema);
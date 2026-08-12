import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Candidate from "@/lib/db/models/recruitment/Candidate";
import OfferLetter from "@/lib/db/models/recruitment/OfferLetter";
import Employee from "@/lib/db/models/payroll/Employee";
import User from "@/lib/db/models/User";
import { withAuth } from "@/lib/auth/withAuth";
import crypto from "crypto";
import { logActivity } from "@/lib/logger";
import { sendOnboardingEmail } from "@/lib/email/sendActivationEmail";

async function acceptOffer(req) {
    try {
        await dbConnect();
        
        const { searchParams } = new URL(req.url);
        const candidateId = searchParams.get("candidateId");

        if (!candidateId) {
            return NextResponse.json({ message: "Candidate ID required" }, { status: 400 });
        }

        const candidate = await Candidate.findById(candidateId).populate('jobRequisition');
        if (!candidate) {
            return NextResponse.json({ message: "Candidate not found" }, { status: 404 });
        }

        const offer = await OfferLetter.findOne({ candidate: candidateId });
        if (!offer) {
            return NextResponse.json({ message: "No offer letter found for this candidate. Please generate an offer first." }, { status: 400 });
        }

        // 1. Update Candidate Status to Hired
        candidate.status = "Hired";
        await candidate.save();

        offer.status = "Accepted";
        await offer.save();

        // 2. Generate Employee ID
        const lastEmp = await Employee.findOne().sort({ createdAt: -1 });
        let nextNumber = 1001;
        if (lastEmp && lastEmp.employeeId) {
            const match = lastEmp.employeeId.match(/\d+$/);
            if (match) {
                nextNumber = parseInt(match[0], 10) + 1;
            }
        }
        const employeeId = `EMP${String(nextNumber).padStart(4, "0")}`;

        // 3. Create PRE_ONBOARDING Employee Record with HR's rules & salary
        const newEmployee = await Employee.create({
            employeeId,
            personalDetails: {
                firstName: candidate.name.split(" ")[0],
                lastName: candidate.name.split(" ").slice(1).join(" ") || " ",
                email: candidate.email.toLowerCase(),
                phone: candidate.phone || "",
                dateOfJoining: offer.joiningDate || new Date()
            },
            jobDetails: {
                organizationId: req.orgId || req.session.organizationId || req.session.organization,
                department: offer.department || candidate.jobRequisition?.department || "Unassigned",
                designation: offer.jobTitle || "Employee"
            },
            salaryDetails: {
                basic: offer.salary?.breakdown?.basic || 0,
                hra: offer.salary?.breakdown?.hra || 0,
                travelAllowance: offer.salary?.breakdown?.travelAllowance || 0,
                otherAllowance: offer.salary?.breakdown?.otherAllowance || 0,
                totalCTC: offer.salary?.amount || 0,
                bankAccount: {
                    accountNumber: "PENDING",
                    bankName: "PENDING",
                    ifscCode: "PENDING"
                }
            },
            payslipStructure: {
                salaryType: 'monthly',
                basicSalary: offer.salary?.breakdown?.basic || 0,
                earnings: [
                    { name: "HRA", enabled: true, calculationType: 'fixed', fixedAmount: offer.salary?.breakdown?.hra || 0 },
                    { name: "Travel Allowance", enabled: true, calculationType: 'fixed', fixedAmount: offer.salary?.breakdown?.travelAllowance || 0 },
                    { name: "Other Allowance", enabled: true, calculationType: 'fixed', fixedAmount: offer.salary?.breakdown?.otherAllowance || 0 }
                ],
                deductions: [],
                additionalFields: []
            },
            workingHr: offer.preOnboardingRules?.workingHours || 9,
            // Store leave quotas temporarily or map them if model supports it
            status: "PRE_ONBOARDING",
            pfApplicable: offer.salary?.breakdown?.pfApplicable ? "yes" : "no",
            isCompliant: false
        });

        if (offer.salary?.breakdown?.ptApplicable) {
            newEmployee.payslipStructure.deductions.push({
                name: "Professional Tax",
                enabled: true,
                editable: true,
                calculationType: "fixed",
                percentage: 0,
                fixedAmount: 200,
            });
        }
        await newEmployee.save();

        // 4. Generate Magic Link Token
        const onboardingToken = crypto.randomBytes(32).toString("hex");

        // 5. Create or Update Pending User Account with Token
        const newUser = await User.findOneAndUpdate(
            { email: candidate.email.toLowerCase() },
            {
                name: candidate.name,
                password: employeeId, // Will be changed by candidate during self-onboarding
                role: "employee",
                organizationId: req.orgId || req.session.organizationId || req.session.organization,
                status: "pending_activation",
                activationToken: onboardingToken,
                activationTokenExpiry: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days valid
                createdBy: req.session.id
            },
            { new: true, upsert: true }
        );

        await logActivity({
            action: "created",
            entity: "Employee",
            entityId: newEmployee._id,
            description: `Candidate Hired & Self-Onboarding Link generated for ${candidate.name}`,
            req
        });

        // Send Email
        const appUrl = process.env.NEXT_PUBLIC_APP_URL || `http://${req.headers.get('host')}`;
        const onboardingUrl = `${appUrl}/onboarding?token=${onboardingToken}`;
        
        await sendOnboardingEmail({
            to: candidate.email,
            name: candidate.name,
            companyName: candidate.jobRequisition?.organizationId?.companyName || "Our Company",
            onboardingUrl
        });

        return NextResponse.json({ 
            message: "Candidate Hired. Onboarding Link sent.",
            onboardingLink: `/onboarding?token=${onboardingToken}` // Send back for debugging
        });

    } catch (error) {
        console.error("Accept Offer API Error:", error);
        return NextResponse.json({ message: "Server Error", error: error.message }, { status: 500 });
    }
}

export const POST = withAuth(acceptOffer, { roles: ["hr", "org_admin", "super_admin"] });

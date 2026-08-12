import { NextResponse } from "next/server";
import dbConnect from "@/lib/db/connect";
import Candidate from "@/lib/db/models/recruitment/Candidate";
import OfferLetter from "@/lib/db/models/recruitment/OfferLetter";
import { withAuth } from "@/lib/auth/withAuth";
import { logActivity } from "@/lib/logger";
import { sendOfferEmail } from "@/lib/email/sendActivationEmail";

async function generateOffer(req, context) {
    try {
        await dbConnect();
        
        // Ensure params are correctly awaited if needed by Next.js 15
        const params = await context.params;
        const candidateId = params.id;
        
        const body = await req.json();
        const { jobTitle, department, joiningDate, salary, preOnboardingRules } = body;

        if (!candidateId || !salary || !joiningDate) {
            return NextResponse.json({ message: "Missing required offer fields" }, { status: 400 });
        }

        const candidate = await Candidate.findById(candidateId);
        if (!candidate) {
            return NextResponse.json({ message: "Candidate not found" }, { status: 404 });
        }

        // Create or update Offer Letter
        let offer = await OfferLetter.findOne({ candidate: candidateId });
        
        if (offer) {
            offer.jobTitle = jobTitle;
            offer.department = department;
            offer.joiningDate = joiningDate;
            offer.salary = salary;
            offer.preOnboardingRules = preOnboardingRules;
            offer.status = 'Sent';
            await offer.save();
        } else {
            offer = await OfferLetter.create({
                candidate: candidateId,
                jobTitle,
                department,
                joiningDate,
                salary,
                preOnboardingRules,
                status: 'Sent',
                sentBy: req.session?.id
            });
        }

        // Update Candidate Status to Offer Sent
        candidate.status = 'Offer Sent';
        await candidate.save();

        await logActivity({
            action: "created",
            entity: "OfferLetter",
            entityId: offer._id,
            description: `Generated offer letter for candidate: ${candidate.name}`,
            req
        });

        // Send Email
        await sendOfferEmail({
            to: candidate.email,
            name: candidate.name,
            companyName: candidate.jobRequisition?.organizationId?.companyName || "Our Company",
            jobTitle,
            salary
        });

        return NextResponse.json({ message: "Offer created successfully", offerId: offer._id });

    } catch (error) {
        console.error("Generate Offer API Error:", error);
        return NextResponse.json({ message: "Server Error", error: error.message }, { status: 500 });
    }
}

export const POST = withAuth(generateOffer, { roles: ["hr", "org_admin", "super_admin"] });

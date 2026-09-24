import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db/connect';
import Project from '@/lib/db/models/tasks/Project';
import Notification from '@/lib/db/models/notifications/Notification';
import { logActivity } from '@/lib/logger';

export async function GET(request) {
    try {
        await dbConnect();

        const { searchParams } = new URL(request.url);
        const status = searchParams.get('status');
        const memberId = searchParams.get('memberId');
        const managerId = searchParams.get('managerId');

        let query = {};
        if (status) query.status = status;
        if (memberId) query.$or = [{ members: memberId }, { projectManager: memberId }];
        if (managerId) query.projectManager = managerId;

        const projects = await Project.find(query)
            .populate('projectManager', 'personalDetails.firstName personalDetails.lastName employeeId')
            .populate('members', 'personalDetails.firstName personalDetails.lastName employeeId')
            .sort({ createdAt: -1 });

        return NextResponse.json({ success: true, projects });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        await dbConnect();
        const body = await request.json();

        const { name, client, description, projectManager, members, startDate, endDate, status, budget, currency, isInternal } = body;

        if (!name || !client || !projectManager || !startDate) {
            return NextResponse.json({ success: false, error: 'name, client, projectManager, and startDate are required' }, { status: 400 });
        }

        const project = await Project.create({ name, client, description, projectManager, members: members || [], startDate, endDate, status, budget, currency, isInternal });

        await logActivity({
            action: "created",
            entity: "Project",
            entityId: project._id,
            description: `Created project: ${project.name}`,
            req: request
        });

        // Notify members and PM
        const allMembers = [...new Set([projectManager, ...(members || [])])];
        for (const memberId of allMembers) {
            try {
                await Notification.create({
                    recipient: memberId,
                    title: 'New Project Assignment',
                    message: `You have been assigned to a new project: ${project.name}`,
                    type: 'project-assignment',
                    details: { projectId: project._id, url: '/ess?tab=timesheet' }
                });
            } catch (err) {
                console.error("Failed to notify user:", memberId, err);
            }
        }

        const populated = await Project.findById(project._id)
            .populate('projectManager', 'personalDetails.firstName personalDetails.lastName employeeId')
            .populate('members', 'personalDetails.firstName personalDetails.lastName employeeId');

        return NextResponse.json({ success: true, project: populated }, { status: 201 });
    } catch (error) {
        return NextResponse.json({ success: false, error: error.message }, { status: 500 });
    }
}

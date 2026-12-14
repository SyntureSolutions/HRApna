import mongoose from 'mongoose';
import Employee from '@/lib/db/models/payroll/Employee';
import User from '@/lib/db/models/User';

/**
 * Returns the Employee document _id (string) for an id that may be either an
 * Employee _id or a login User _id. Self-service pages sometimes send the User id
 * (session user.id), which breaks links to payroll. Matching mirrors the session
 * route: User.employeeId or email -> Employee.
 */
export async function resolveEmployeeId(id) {
    if (!id || !mongoose.Types.ObjectId.isValid(id)) return null;

    if (await Employee.exists({ _id: id })) return id.toString();

    const user = await User.findById(id).lean();
    if (!user) return null;

    const or = [];
    if (user.employeeId) or.push({ employeeId: { $regex: new RegExp(`^${String(user.employeeId).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } });
    if (user.email) {
        const email = user.email.toLowerCase();
        or.push({ email }, { 'personalDetails.email': email });
    }
    if (or.length === 0) return null;

    const employee = await Employee.findOne({ $or: or }, { _id: 1 }).lean();
    return employee ? employee._id.toString() : null;
}

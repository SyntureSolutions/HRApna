import mongoose from 'mongoose';

const rolePermissionSchema = new mongoose.Schema({
    role: {
        type: String,
        required: true,
        unique: true,
        enum: ['org_admin', 'hr', 'supervisor', 'employee']
    },
    allowedModules: [{
        type: String,
        required: true
    }]
}, { timestamps: true });

// Check if model already exists
const RolePermission = mongoose.models.RolePermission || mongoose.model('RolePermission', rolePermissionSchema);

export default RolePermission;
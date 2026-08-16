const User = require("../Models/User");
const Flat = require("../Models/Flat");


// =====================================================
// Get All Users
// Admin only
// =====================================================

const getAllUsers = async (req, res) => {
    try {

        const users = await User.find()
            .select("-password")
            .populate("flat");

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {

        console.error("Get All Users Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching users",
            error: error.message
        });
    }
};


// =====================================================
// Get Single User
// Admin / Staff
// =====================================================

const getUserById = async (req, res) => {
    try {

        const user = await User.findById(req.params.id)
            .select("-password")
            .populate("flat");


        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }


        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {

        console.error("Get User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching user",
            error: error.message
        });
    }
};


// =====================================================
// Get Users By Role
// Admin only
// =====================================================

const getUsersByRole = async (req, res) => {
    try {

        const { role } = req.params;


        const allowedRoles = [
            "Admin",
            "Resident",
            "Guard",
            "Staff"
        ];


        if (!allowedRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role"
            });
        }


        const users = await User.find({ role })
            .select("-password")
            .populate("flat");


        return res.status(200).json({
            success: true,
            role,
            count: users.length,
            users
        });

    } catch (error) {

        console.error("Get Users By Role Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching users by role",
            error: error.message
        });
    }
};


// =====================================================
// Update User
// Admin only
// =====================================================

const updateUser = async (req, res) => {
    try {

        const {
    name,
    username,
    email,
    phone,
    role,
    flat
} = req.body;


        const user = await User.findById(req.params.id);


        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }


        // Username uniqueness
        if (username && username.toLowerCase() !== user.username) {

            const existingUsername = await User.findOne({
                username: username.toLowerCase(),
                _id: { $ne: user._id }
            });

            if (existingUsername) {
                return res.status(400).json({
                    success: false,
                    message: "Username is already taken"
                });
            }

            user.username = username.toLowerCase();
        }


        // Email uniqueness
        if (email && email.toLowerCase() !== user.email) {

            const existingEmail = await User.findOne({
                email: email.toLowerCase(),
                _id: { $ne: user._id }
            });

            if (existingEmail) {
                return res.status(400).json({
                    success: false,
                    message: "Email is already registered"
                });
            }

            user.email = email.toLowerCase();
        }


        if (name !== undefined) {
            user.name = name;
        }

        if (phone !== undefined) {
            user.phone = phone;
        }

        if (role !== undefined) {
            user.role = role;
        }

        if (flat !== undefined) {
            user.flat = flat;
        }
if (req.file) {
    user.profileImage = `/uploads/${req.file.filename}`;
}


        await user.save();


        return res.status(200).json({
            success: true,
            message: "User updated successfully",
            user: {
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
                phone: user.phone,
                role: user.role,
                flat: user.flat,
                profileImage: user.profileImage,
                isActive: user.isActive
            }
        });

    } catch (error) {

        console.error("Update User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating user",
            error: error.message
        });
    }
};


// =====================================================
// Activate / Deactivate User
// Admin only
// =====================================================

const toggleUserStatus = async (req, res) => {
    try {

        const user = await User.findById(req.params.id);


        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }


        // Prevent admin from accidentally deactivating himself
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own account"
            });
        }


        user.isActive = !user.isActive;

        await user.save();


        return res.status(200).json({
            success: true,
            message: user.isActive
                ? "User account activated successfully"
                : "User account deactivated successfully",
            isActive: user.isActive
        });

    } catch (error) {

        console.error("Toggle User Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while changing user status",
            error: error.message
        });
    }
};


// =====================================================
// Delete User
// Admin only
// =====================================================

const deleteUser = async (req, res) => {
    try {

        const user = await User.findById(req.params.id);


        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }


        // Prevent admin from deleting himself
        if (user._id.toString() === req.user._id.toString()) {
            return res.status(400).json({
                success: false,
                message: "You cannot delete your own account"
            });
        }


        await User.findByIdAndDelete(req.params.id);


        return res.status(200).json({
            success: true,
            message: "User deleted successfully"
        });

    } catch (error) {

        console.error("Delete User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting user",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    getAllUsers,
    getUserById,
    getUsersByRole,
    updateUser,
    toggleUserStatus,
    deleteUser
};
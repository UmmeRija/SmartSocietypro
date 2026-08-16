const jwt = require("jsonwebtoken");
const User = require("../Models/User");


// =====================================================
// Generate JWT Token
// =====================================================

const generateToken = (userId) => {
    return jwt.sign(
        { id: userId },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRE || "7d"
        }
    );
};


// =====================================================
// Register User
// =====================================================

const registerUser = async (req, res) => {
    try {

        const {
    name,
    username,
    email,
    password,
    phone,
    flat
} = req.body;

        // Required fields
        if (!name || !username || !email || !password || !phone) {
            return res.status(400).json({
                success: false,
                message: "Name, username, email, password and phone are required"
            });
        }


        // Check existing email
        const existingEmail = await User.findOne({
            email: email.toLowerCase()
        });

        if (existingEmail) {
            return res.status(400).json({
                success: false,
                message: "Email is already registered"
            });
        }


        // Check existing username
        const existingUsername = await User.findOne({
            username: username.toLowerCase()
        });

        if (existingUsername) {
            return res.status(400).json({
                success: false,
                message: "Username is already taken"
            });
        }


        /*
         * IMPORTANT:
         *
         * Password ko yahan manually hash nahi karna.
         *
         * User.js ke pre('save') middleware mein
         * password automatically bcrypt se hash hoga.
         */


        // Create user
        const user = await User.create({
    name,
    username: username.toLowerCase(),
    email: email.toLowerCase(),
    password,
    phone,
    role: "Resident",
    flat: flat || null
});

        // Generate JWT
        const token = generateToken(user._id);


        // Response
        return res.status(201).json({
            success: true,
            message: "User registered successfully",
            token,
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

        console.error("Register Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during registration",
            error: error.message
        });
    }
};


// =====================================================
// Login User
// =====================================================

const loginUser = async (req, res) => {
    try {

        const {
            email,
            password
        } = req.body;


        // Validate fields
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }


        /*
         * password has select:false in User.js.
         *
         * Isliye login ke waqt explicitly password
         * select karna zaroori hai.
         */

        const user = await User.findOne({
            email: email.toLowerCase()
        }).select("+password");


        // User not found
        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }


        // Check account status
        if (!user.isActive) {
            return res.status(403).json({
                success: false,
                message: "Your account is deactivated. Please contact society administration."
            });
        }


        // Compare password
        const isPasswordCorrect = await user.matchPassword(password);


        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }


        // Generate JWT
        const token = generateToken(user._id);


        return res.status(200).json({
            success: true,
            message: "Login successful",
            token,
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

        console.error("Login Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error during login",
            error: error.message
        });
    }
};


// =====================================================
// Get Current Logged-in User
// =====================================================

const getMe = async (req, res) => {
    try {

        /*
         * authMiddleware already finds the user
         * and attaches it to req.user.
         */

        const user = await User.findById(req.user._id)
            .populate("flat")
            .select("-password");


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

        console.error("Get Me Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching user",
            error: error.message
        });
    }
};


// =====================================================
// Update Profile
// =====================================================

const updateProfile = async (req, res) => {
    try {

        const {
            name,
            phone,
            profileImage
        } = req.body;


        const user = await User.findById(req.user._id);


        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }


        // Update allowed fields only

        if (name !== undefined) {
            user.name = name;
        }

        if (phone !== undefined) {
            user.phone = phone;
        }

        if (profileImage !== undefined) {
            user.profileImage = profileImage;
        }


        await user.save();


        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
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

        console.error("Update Profile Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating profile",
            error: error.message
        });
    }
};


// =====================================================
// Change Password
// =====================================================

const changePassword = async (req, res) => {
    try {

        const {
            currentPassword,
            newPassword
        } = req.body;


        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Current password and new password are required"
            });
        }


        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "New password must be at least 6 characters long"
            });
        }


        const user = await User.findById(req.user._id)
            .select("+password");


        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }


        // Verify current password
        const isPasswordCorrect = await user.matchPassword(
            currentPassword
        );


        if (!isPasswordCorrect) {
            return res.status(400).json({
                success: false,
                message: "Current password is incorrect"
            });
        }


        /*
         * IMPORTANT:
         *
         * Yahan bhi password manually hash nahi karna.
         *
         * Sirf new password assign karenge.
         * User.js ka pre-save middleware automatically hash karega.
         */

        user.password = newPassword;


        await user.save();


        return res.status(200).json({
            success: true,
            message: "Password changed successfully"
        });

    } catch (error) {

        console.error("Change Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while changing password",
            error: error.message
        });
    }
};


// =====================================================
// Forgot Password
// =====================================================

const forgotPassword = async (req, res) => {
    try {

        const {
            email
        } = req.body;


        if (!email) {
            return res.status(400).json({
                success: false,
                message: "Email is required"
            });
        }


        const user = await User.findOne({
            email: email.toLowerCase()
        });


        /*
         * Security:
         *
         * Email exist karta hai ya nahi,
         * hum publicly reveal nahi karenge.
         */

        if (!user) {
            return res.status(200).json({
                success: true,
                message: "If an account exists with this email, password reset instructions will be sent."
            });
        }


        // Generate temporary reset token
        const resetToken = jwt.sign(
            {
                id: user._id
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "15m"
            }
        );


        /*
         * DEVELOPMENT ONLY
         *
         * Final production version mein ye token
         * emailService.js ke through email par jayega.
         */

        return res.status(200).json({
            success: true,
            message: "Password reset request created",
            resetToken
        });

    } catch (error) {

        console.error("Forgot Password Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while processing password reset"
        });
    }
};


// =====================================================
// Reset Password
// =====================================================

const resetPassword = async (req, res) => {
    try {

        const {
            token,
            newPassword
        } = req.body;


        if (!token || !newPassword) {
            return res.status(400).json({
                success: false,
                message: "Reset token and new password are required"
            });
        }


        if (newPassword.length < 6) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 6 characters long"
            });
        }


        // Verify reset token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );


        // Find user
        const user = await User.findById(decoded.id);


        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found"
            });
        }


        /*
         * Password manually hash nahi karna.
         * User.js pre-save middleware automatically hash karega.
         */

        user.password = newPassword;


        await user.save();


        return res.status(200).json({
            success: true,
            message: "Password reset successfully"
        });

    } catch (error) {

        console.error("Reset Password Error:", error);

        return res.status(400).json({
            success: false,
            message: "Invalid or expired reset token"
        });
    }
};


// =====================================================
// Export Controllers
// =====================================================

module.exports = {
    registerUser,
    loginUser,
    getMe,
    updateProfile,
    changePassword,
    forgotPassword,
    resetPassword
};
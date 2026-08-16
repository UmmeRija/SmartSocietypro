const express = require("express");
const upload = require("../middleware/uploadMiddleware");

const router = express.Router();

const {
    getAllUsers,
    getUserById,
    getUsersByRole,
    updateUser,
    toggleUserStatus,
    deleteUser
} = require("../Controllers/UserController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// User Management Routes
// =====================================================

// Get all users
// Admin only
router.get(
    "/",
    protect,
    authorize("Admin"),
    getAllUsers
);


// Get users by role
// Admin only
router.get(
    "/role/:role",
    protect,
    authorize("Admin"),
    getUsersByRole
);


// Get single user
// Admin / Staff
router.get(
    "/:id",
    protect,
    authorize("Admin", "Staff"),
    getUserById
);


// Update user
// Admin only
router.put(
    "/:id",
    protect,
    authorize("Admin"),
    upload.single("profileImage"),
    updateUser
);;


// Activate / Deactivate user
// Admin only
router.patch(
    "/:id/status",
    protect,
    authorize("Admin"),
    toggleUserStatus
);


// Delete user
// Admin only
router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deleteUser
);


module.exports = router;
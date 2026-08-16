const express = require("express");

const router = express.Router();

const {
    createNotification,
    getMyNotifications,
    getUnreadNotifications,
    markAsRead,
    markAllAsRead,
    getAllNotifications,
    deleteNotification
} = require("../Controllers/NotificationController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Notification Routes
// =====================================================


// Create notification
// Admin / Staff
router.post(
    "/",
    protect,
    authorize("Admin", "Staff"),
    createNotification
);


// Get my notifications
// All users
router.get(
    "/my",
    protect,
    authorize("Admin", "Staff", "Resident", "Guard"),
    getMyNotifications
);


// Get unread notifications
// All users
router.get(
    "/unread",
    protect,
    authorize("Admin", "Staff", "Resident", "Guard"),
    getUnreadNotifications
);


// Mark all as read
// All users
router.patch(
    "/read-all",
    protect,
    authorize("Admin", "Staff", "Resident", "Guard"),
    markAllAsRead
);


// Mark single notification as read
// All users
router.patch(
    "/:id/read",
    protect,
    authorize("Admin", "Staff", "Resident", "Guard"),
    markAsRead
);


// Get all notifications
// Admin only
router.get(
    "/",
    protect,
    authorize("Admin"),
    getAllNotifications
);


// Delete notification
// All users (own) / Admin (any)
router.delete(
    "/:id",
    protect,
    authorize("Admin", "Staff", "Resident", "Guard"),
    deleteNotification
);


module.exports = router;
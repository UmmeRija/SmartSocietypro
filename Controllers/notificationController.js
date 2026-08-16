const Notification = require("../Models/Notification");
const mongoose = require("mongoose");


// =====================================================
// Create Notification
// Admin / Staff
// =====================================================

const createNotification = async (req, res) => {
    try {
        const {
            user,
            title,
            message,
            type,
            referenceId
        } = req.body;

        if (!user || !title || !message) {
            return res.status(400).json({
                success: false,
                message: "User, title and message are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(user)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        if (referenceId && !mongoose.Types.ObjectId.isValid(referenceId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid reference ID"
            });
        }

        const notification = await Notification.create({
            user,
            title: title.trim(),
            message,
            type: type || "System",
            referenceId: referenceId || null
        });

        const populatedNotification = await Notification.findById(
            notification._id
        ).populate("user", "name username email role");

        return res.status(201).json({
            success: true,
            message: "Notification created successfully",
            notification: populatedNotification
        });

    } catch (error) {
        console.error("Create Notification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating notification",
            error: error.message
        });
    }
};


// =====================================================
// Get My Notifications
// All Authenticated Users
// =====================================================

const getMyNotifications = async (req, res) => {
    try {

        const notifications = await Notification.find({
            user: req.user._id
        })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        console.error("Get My Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching notifications",
            error: error.message
        });
    }
};


// =====================================================
// Get Unread Notifications
// All Authenticated Users
// =====================================================

const getUnreadNotifications = async (req, res) => {
    try {

        const notifications = await Notification.find({
            user: req.user._id,
            isRead: false
        })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        console.error("Get Unread Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching unread notifications",
            error: error.message
        });
    }
};


// =====================================================
// Mark Notification As Read
// User Only
// =====================================================

const markAsRead = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID"
            });
        }

        const notification = await Notification.findOne({
            _id: id,
            user: req.user._id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        notification.isRead = true;

        await notification.save();

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification
        });

    } catch (error) {
        console.error("Mark Notification Read Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while marking notification as read",
            error: error.message
        });
    }
};


// =====================================================
// Mark All Notifications As Read
// User Only
// =====================================================

const markAllAsRead = async (req, res) => {
    try {

        const result = await Notification.updateMany(
            {
                user: req.user._id,
                isRead: false
            },
            {
                $set: {
                    isRead: true
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read",
            modifiedCount: result.modifiedCount
        });

    } catch (error) {
        console.error("Mark All Notifications Read Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while marking notifications as read",
            error: error.message
        });
    }
};


// =====================================================
// Get All Notifications
// Admin Only
// =====================================================

const getAllNotifications = async (req, res) => {
    try {

        const notifications = await Notification.find()
            .populate("user", "name username email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: notifications.length,
            notifications
        });

    } catch (error) {
        console.error("Get All Notifications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching all notifications",
            error: error.message
        });
    }
};


// =====================================================
// Delete Notification
// User can delete own notification
// Admin can delete any notification
// =====================================================

const deleteNotification = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID"
            });
        }

        let notification;

        if (req.user.role === "Admin") {
            notification = await Notification.findById(id);
        } else {
            notification = await Notification.findOne({
                _id: id,
                user: req.user._id
            });
        }

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found"
            });
        }

        await Notification.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Notification deleted successfully"
        });

    } catch (error) {
        console.error("Delete Notification Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting notification",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createNotification,
    getMyNotifications,
    getUnreadNotifications,
    markAsRead,
    markAllAsRead,
    getAllNotifications,
    deleteNotification
};
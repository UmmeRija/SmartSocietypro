const EmergencyAlert = require("../Models/EmergencyAlert");
const mongoose = require("mongoose");


// =====================================================
// Create Emergency Alert
// Admin only
// =====================================================

const createEmergencyAlert = async (req, res) => {
    try {
        const {
            title,
            message,
            alertType,
            priority,
            expiresAt
        } = req.body;


        if (!title || !message) {
            return res.status(400).json({
                success: false,
                message: "Title and message are required"
            });
        }


        const alert = await EmergencyAlert.create({
            title: title.trim(),
            message,
            createdBy: req.user._id,
            alertType: alertType || "Security",
            priority: priority || "Critical",
            expiresAt: expiresAt || null
        });


        const populatedAlert = await EmergencyAlert.findById(alert._id)
            .populate("createdBy", "name username email role");


        return res.status(201).json({
            success: true,
            message: "Emergency alert created successfully",
            alert: populatedAlert
        });

    } catch (error) {

        console.error("Create Emergency Alert Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating emergency alert",
            error: error.message
        });
    }
};


// =====================================================
// Get All Emergency Alerts
// Admin / Staff
// =====================================================

const getAllEmergencyAlerts = async (req, res) => {
    try {

        const alerts = await EmergencyAlert.find()
            .populate("createdBy", "name username email role")
            .sort({ createdAt: -1 });


        return res.status(200).json({
            success: true,
            count: alerts.length,
            alerts
        });

    } catch (error) {

        console.error("Get All Emergency Alerts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching emergency alerts",
            error: error.message
        });
    }
};


// =====================================================
// Get Active Emergency Alerts
// All authenticated users
// =====================================================

const getActiveEmergencyAlerts = async (req, res) => {
    try {

        const now = new Date();

        const alerts = await EmergencyAlert.find({
            isActive: true,
            $or: [
                { expiresAt: null },
                { expiresAt: { $gt: now } }
            ]
        })
            .populate("createdBy", "name username role")
            .sort({
                priority: -1,
                createdAt: -1
            });


        return res.status(200).json({
            success: true,
            count: alerts.length,
            alerts
        });

    } catch (error) {

        console.error("Get Active Emergency Alerts Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching active emergency alerts",
            error: error.message
        });
    }
};


// =====================================================
// Get Single Emergency Alert
// All authenticated users
// =====================================================

const getEmergencyAlertById = async (req, res) => {
    try {

        const { id } = req.params;


        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid emergency alert ID"
            });
        }


        const alert = await EmergencyAlert.findById(id)
            .populate("createdBy", "name username email role");


        if (!alert) {
            return res.status(404).json({
                success: false,
                message: "Emergency alert not found"
            });
        }


        return res.status(200).json({
            success: true,
            alert
        });

    } catch (error) {

        console.error("Get Emergency Alert Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching emergency alert",
            error: error.message
        });
    }
};


// =====================================================
// Update Emergency Alert
// Admin only
// =====================================================

const updateEmergencyAlert = async (req, res) => {
    try {

        const {
            title,
            message,
            alertType,
            priority,
            expiresAt
        } = req.body;


        const alert = await EmergencyAlert.findById(req.params.id);


        if (!alert) {
            return res.status(404).json({
                success: false,
                message: "Emergency alert not found"
            });
        }


        if (title !== undefined) {
            alert.title = title.trim();
        }

        if (message !== undefined) {
            alert.message = message;
        }

        if (alertType !== undefined) {
            alert.alertType = alertType;
        }

        if (priority !== undefined) {
            alert.priority = priority;
        }

        if (expiresAt !== undefined) {
            alert.expiresAt = expiresAt || null;
        }


        await alert.save();


        const updatedAlert = await EmergencyAlert.findById(alert._id)
            .populate("createdBy", "name username email role");


        return res.status(200).json({
            success: true,
            message: "Emergency alert updated successfully",
            alert: updatedAlert
        });

    } catch (error) {

        console.error("Update Emergency Alert Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating emergency alert",
            error: error.message
        });
    }
};


// =====================================================
// Toggle Emergency Alert
// Admin only
// =====================================================

const toggleEmergencyAlert = async (req, res) => {
    try {

        const alert = await EmergencyAlert.findById(req.params.id);


        if (!alert) {
            return res.status(404).json({
                success: false,
                message: "Emergency alert not found"
            });
        }


        alert.isActive = !alert.isActive;

        await alert.save();


        return res.status(200).json({
            success: true,
            message: alert.isActive
                ? "Emergency alert activated successfully"
                : "Emergency alert deactivated successfully",
            isActive: alert.isActive
        });

    } catch (error) {

        console.error("Toggle Emergency Alert Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while changing emergency alert status",
            error: error.message
        });
    }
};


// =====================================================
// Delete Emergency Alert
// Admin only
// =====================================================

const deleteEmergencyAlert = async (req, res) => {
    try {

        const alert = await EmergencyAlert.findById(req.params.id);


        if (!alert) {
            return res.status(404).json({
                success: false,
                message: "Emergency alert not found"
            });
        }


        await EmergencyAlert.findByIdAndDelete(req.params.id);


        return res.status(200).json({
            success: true,
            message: "Emergency alert deleted successfully"
        });

    } catch (error) {

        console.error("Delete Emergency Alert Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting emergency alert",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createEmergencyAlert,
    getAllEmergencyAlerts,
    getActiveEmergencyAlerts,
    getEmergencyAlertById,
    updateEmergencyAlert,
    toggleEmergencyAlert,
    deleteEmergencyAlert
};
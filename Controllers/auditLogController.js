const AuditLog = require("../Models/AuditLog");
const mongoose = require("mongoose");

// =====================================================
// Get All Audit Logs
// Admin Only
// =====================================================

const getAllAuditLogs = async (req, res) => {
    try {
        const logs = await AuditLog.find()
            .populate("user", "name username email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: logs.length,
            logs
        });

    } catch (error) {
        console.error("Get All Audit Logs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching audit logs",
            error: error.message
        });
    }
};


// =====================================================
// Get Single Audit Log
// Admin Only
// =====================================================

const getAuditLogById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid audit log ID"
            });
        }

        const log = await AuditLog.findById(id)
            .populate("user", "name username email role");

        if (!log) {
            return res.status(404).json({
                success: false,
                message: "Audit log not found"
            });
        }

        return res.status(200).json({
            success: true,
            log
        });

    } catch (error) {
        console.error("Get Audit Log Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching audit log",
            error: error.message
        });
    }
};


// =====================================================
// Get Audit Logs By Module
// Admin Only
// =====================================================

const getAuditLogsByModule = async (req, res) => {
    try {
        const { module } = req.params;

        const logs = await AuditLog.find({
            module: module
        })
            .populate("user", "name username email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            module,
            count: logs.length,
            logs
        });

    } catch (error) {
        console.error("Get Audit Logs By Module Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching module audit logs",
            error: error.message
        });
    }
};


// =====================================================
// Get Audit Logs By User
// Admin Only
// =====================================================

const getAuditLogsByUser = async (req, res) => {
    try {
        const { userId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID"
            });
        }

        const logs = await AuditLog.find({
            user: userId
        })
            .populate("user", "name username email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            userId,
            count: logs.length,
            logs
        });

    } catch (error) {
        console.error("Get Audit Logs By User Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching user audit logs",
            error: error.message
        });
    }
};


// =====================================================
// Get Audit Logs By Action
// Admin Only
// =====================================================

const getAuditLogsByAction = async (req, res) => {
    try {
        const { action } = req.params;

        const logs = await AuditLog.find({
            action: action
        })
            .populate("user", "name username email role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            action,
            count: logs.length,
            logs
        });

    } catch (error) {
        console.error("Get Audit Logs By Action Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching action audit logs",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    getAllAuditLogs,
    getAuditLogById,
    getAuditLogsByModule,
    getAuditLogsByUser,
    getAuditLogsByAction
};
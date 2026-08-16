const Notice = require("../Models/Notice");
const mongoose = require("mongoose");

// =====================================================
// Create Notice
// Admin / Staff
// =====================================================

const createNotice = async (req, res) => {
    try {

        const {
            title,
            description,
            noticeType,
            priority,
            expiresAt
        } = req.body;


        const attachments = req.files
            ? req.files.map(file => `/uploads/${file.filename}`)
            : [];


        const notice = await Notice.create({
            title,
            description,
            createdBy: req.user._id,
            noticeType,
            priority,
            attachments,
            expiresAt: expiresAt || null
        });


        const populatedNotice = await Notice.findById(notice._id)
            .populate("createdBy", "name username role");


        return res.status(201).json({
            success: true,
            message: "Notice created successfully",
            notice: populatedNotice
        });


    } catch (error) {

        console.error("Create Notice Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating notice",
            error: error.message
        });
    }
};
    

// =====================================================
// Get All Notices
// Admin / Staff
// =====================================================

const getAllNotices = async (req, res) => {
    try {
        const notices = await Notice.find()
            .populate("createdBy", "name username email role")
            .sort({ publishedAt: -1 });

        return res.status(200).json({
            success: true,
            count: notices.length,
            notices
        });

    } catch (error) {
        console.error("Get All Notices Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching notices",
            error: error.message
        });
    }
};


// =====================================================
// Get Active Notices
// All Authenticated Users
// =====================================================

const getActiveNotices = async (req, res) => {
    try {
        const now = new Date();

        const notices = await Notice.find({
            isActive: true,
            publishedAt: { $lte: now },
            $or: [
                { expiresAt: null },
                { expiresAt: { $gt: now } }
            ]
        })
            .populate("createdBy", "name username role")
            .sort({ priority: -1, publishedAt: -1 });

        return res.status(200).json({
            success: true,
            count: notices.length,
            notices
        });

    } catch (error) {
        console.error("Get Active Notices Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching active notices",
            error: error.message
        });
    }
};


// =====================================================
// Get Single Notice
// All Authenticated Users
// =====================================================

const getNoticeById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notice ID"
            });
        }

        const notice = await Notice.findById(id)
            .populate("createdBy", "name username email role");

        if (!notice) {
            return res.status(404).json({
                success: false,
                message: "Notice not found"
            });
        }

        return res.status(200).json({
            success: true,
            notice
        });

    } catch (error) {
        console.error("Get Notice Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching notice",
            error: error.message
        });
    }
};


// =====================================================
// Update Notice
// Admin / Staff
// =====================================================

const updateNotice = async (req, res) => {
    try {
        const {
            title,
            description,
            noticeType,
            priority,
            attachments,
            publishedAt,
            expiresAt
        } = req.body;

        const notice = await Notice.findById(req.params.id);

        if (!notice) {
            return res.status(404).json({
                success: false,
                message: "Notice not found"
            });
        }

        if (title !== undefined) {
            notice.title = title.trim();
        }

        if (description !== undefined) {
            notice.description = description;
        }

        if (noticeType !== undefined) {
            notice.noticeType = noticeType;
        }

        if (priority !== undefined) {
            notice.priority = priority;
        }

        if (attachments !== undefined) {
            notice.attachments = attachments;
        }

        if (publishedAt !== undefined) {
            notice.publishedAt = publishedAt;
        }

        if (expiresAt !== undefined) {
            notice.expiresAt = expiresAt || null;
        }

        await notice.save();

        const updatedNotice = await Notice.findById(notice._id)
            .populate("createdBy", "name username email role");

        return res.status(200).json({
            success: true,
            message: "Notice updated successfully",
            notice: updatedNotice
        });

    } catch (error) {
        console.error("Update Notice Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating notice",
            error: error.message
        });
    }
};


// =====================================================
// Toggle Notice Status
// Admin / Staff
// =====================================================

const toggleNoticeStatus = async (req, res) => {
    try {
        const notice = await Notice.findById(req.params.id);

        if (!notice) {
            return res.status(404).json({
                success: false,
                message: "Notice not found"
            });
        }

        notice.isActive = !notice.isActive;

        await notice.save();

        return res.status(200).json({
            success: true,
            message: notice.isActive
                ? "Notice activated successfully"
                : "Notice deactivated successfully",
            isActive: notice.isActive
        });

    } catch (error) {
        console.error("Toggle Notice Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while changing notice status",
            error: error.message
        });
    }
};


// =====================================================
// Delete Notice
// Admin Only
// =====================================================

const deleteNotice = async (req, res) => {
    try {
        const notice = await Notice.findById(req.params.id);

        if (!notice) {
            return res.status(404).json({
                success: false,
                message: "Notice not found"
            });
        }

        await Notice.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Notice deleted successfully"
        });

    } catch (error) {
        console.error("Delete Notice Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting notice",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createNotice,
    getAllNotices,
    getActiveNotices,
    getNoticeById,
    updateNotice,
    toggleNoticeStatus,
    deleteNotice
};
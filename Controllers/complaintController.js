const Complaint = require("../Models/Complaint");
const Flat = require("../Models/Flat");
const mongoose = require("mongoose");
const upload = require("../middleware/uploadMiddleware");


// =====================================================
// Create Complaint
// Resident Only
// =====================================================

const createComplaint = async (req, res) => {
    try {
        const {
            category,
            title,
            description,
            priority
        } = req.body;


        // Resident ka flat automatically find karo
        const flat = await Flat.findOne({
            residents: req.user._id
        });


        if (!flat) {
            return res.status(400).json({
                success: false,
                message: "You are not assigned to any flat"
            });
        }


        // Uploaded images ke paths
        const images = req.files
            ? req.files.map(file => `/uploads/${file.filename}`)
            : [];


        const complaint = await Complaint.create({
            resident: req.user._id,
            flat: flat._id,
            category,
            title,
            description,
            images,
            priority: priority || "Medium"
        });


        const populatedComplaint = await Complaint.findById(complaint._id)
            .populate("resident", "name username email phone")
            .populate("flat", "blockName flatNumber floor")
            .populate("assignedTo", "name username role");


        return res.status(201).json({
            success: true,
            message: "Complaint submitted successfully",
            complaint: populatedComplaint
        });


    } catch (error) {

        console.error("Create Complaint Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating complaint",
            error: error.message
        });
    }
};


// =====================================================
// Get My Complaints
// Resident Only
// =====================================================

const getMyComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find({
            resident: req.user._id
        })
            .populate("flat", "blockName flatNumber floor")
            .populate("assignedTo", "name username role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: complaints.length,
            complaints
        });

    } catch (error) {
        console.error("Get My Complaints Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching complaints",
            error: error.message
        });
    }
};


// =====================================================
// Get All Complaints
// Admin / Staff
// =====================================================

const getAllComplaints = async (req, res) => {
    try {
        const complaints = await Complaint.find()
            .populate("resident", "name username email phone")
            .populate("flat", "blockName flatNumber floor")
            .populate("assignedTo", "name username role")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: complaints.length,
            complaints
        });

    } catch (error) {
        console.error("Get All Complaints Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching complaints",
            error: error.message
        });
    }
};


// =====================================================
// Get Single Complaint
// Admin / Staff / Complaint Owner
// =====================================================

const getComplaintById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint ID"
            });
        }

        const complaint = await Complaint.findById(id)
            .populate("resident", "name username email phone")
            .populate("flat", "blockName flatNumber floor")
            .populate("assignedTo", "name username role");

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found"
            });
        }

        // Resident sirf apni complaint dekh sakta hai
        if (
            req.user.role === "Resident" &&
            complaint.resident._id.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view this complaint"
            });
        }

        return res.status(200).json({
            success: true,
            complaint
        });

    } catch (error) {
        console.error("Get Complaint Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching complaint",
            error: error.message
        });
    }
};


// =====================================================
// Update Complaint Status
// Admin / Staff
// =====================================================

const updateComplaintStatus = async (req, res) => {
    try {
        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "In-Progress",
            "Resolved",
            "Rejected"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid complaint status"
            });
        }

        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found"
            });
        }

        complaint.status = status;

        if (status === "Resolved") {
            complaint.resolvedAt = new Date();
        } else {
            complaint.resolvedAt = null;
        }

        await complaint.save();

        const updatedComplaint = await Complaint.findById(complaint._id)
            .populate("resident", "name username email phone")
            .populate("flat", "blockName flatNumber floor")
            .populate("assignedTo", "name username role");

        return res.status(200).json({
            success: true,
            message: "Complaint status updated successfully",
            complaint: updatedComplaint
        });

    } catch (error) {
        console.error("Update Complaint Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating complaint status",
            error: error.message
        });
    }
};


// =====================================================
// Assign Complaint
// Admin / Staff
// =====================================================

const assignComplaint = async (req, res) => {
    try {
        const { assignedTo } = req.body;

        if (!assignedTo) {
            return res.status(400).json({
                success: false,
                message: "Assigned user ID is required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(assignedTo)) {
            return res.status(400).json({
                success: false,
                message: "Invalid assigned user ID"
            });
        }

        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found"
            });
        }

        const assignedUser = await mongoose.model("User").findById(assignedTo);

        if (!assignedUser) {
            return res.status(404).json({
                success: false,
                message: "Assigned user not found"
            });
        }

        complaint.assignedTo = assignedTo;

        if (complaint.status === "Pending") {
            complaint.status = "In-Progress";
        }

        await complaint.save();

        const updatedComplaint = await Complaint.findById(complaint._id)
            .populate("resident", "name username email phone")
            .populate("flat", "blockName flatNumber floor")
            .populate("assignedTo", "name username role");

        return res.status(200).json({
            success: true,
            message: "Complaint assigned successfully",
            complaint: updatedComplaint
        });

    } catch (error) {
        console.error("Assign Complaint Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while assigning complaint",
            error: error.message
        });
    }
};


// =====================================================
// Delete Complaint
// Admin Only
// =====================================================

const deleteComplaint = async (req, res) => {
    try {
        const complaint = await Complaint.findById(req.params.id);

        if (!complaint) {
            return res.status(404).json({
                success: false,
                message: "Complaint not found"
            });
        }

        await Complaint.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Complaint deleted successfully"
        });

    } catch (error) {
        console.error("Delete Complaint Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting complaint",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createComplaint,
    getMyComplaints,
    getAllComplaints,
    getComplaintById,
    updateComplaintStatus,
    assignComplaint,
    deleteComplaint
};
const Visitor = require("../Models/Visitor");
const Flat = require("../Models/Flat");
const mongoose = require("mongoose");
const crypto = require("crypto");


// =====================================================
// Generate Unique Gate Pass Code
// =====================================================

const generateGatePassCode = async () => {

    let code;
    let exists = true;

    while (exists) {

        code =
            "GP-" +
            crypto.randomBytes(4)
                .toString("hex")
                .toUpperCase();

        exists = await Visitor.exists({
            gatePassCode: code
        });
    }

    return code;
};


// =====================================================
// Create Visitor
// Resident Only
// =====================================================

const createVisitor = async (req, res) => {
    try {

        const {
            visitorName,
            phone,
            visitorType,
            vehicleNumber,
            validFrom,
            validUntil
        } = req.body;


        if (!visitorName || !phone || !validUntil) {
            return res.status(400).json({
                success: false,
                message: "Visitor name, phone and valid until are required"
            });
        }


        const startDate = validFrom
            ? new Date(validFrom)
            : new Date();

        const endDate = new Date(validUntil);


        if (
            isNaN(startDate.getTime()) ||
            isNaN(endDate.getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid visitor validity dates"
            });
        }


        if (endDate <= startDate) {
            return res.status(400).json({
                success: false,
                message: "Valid until must be after valid from"
            });
        }


        // Find resident's active flat
        const flat = await Flat.findOne({
            residents: req.user._id,
            isActive: true
        });


        if (!flat) {
            return res.status(400).json({
                success: false,
                message: "You are not assigned to an active flat"
            });
        }


        // Generate unique gate pass
        const gatePassCode = await generateGatePassCode();


        const visitor = await Visitor.create({
            flat: flat._id,
            visitorName: visitorName.trim(),
            phone: phone.trim(),
            visitorType: visitorType || "Guest",
            vehicleNumber: vehicleNumber
                ? vehicleNumber.trim().toUpperCase()
                : "",
            gatePassCode,
            qrCode,
            photo,
            validFrom: startDate,
            validUntil: endDate,
            status: "Approved",
            createdBy: req.user._id
        });


        const populatedVisitor = await Visitor.findById(visitor._id)
            .populate(
                "flat",
                "blockName flatNumber floor"
            )
            .populate(
                "createdBy",
                "name username email phone"
            );


        return res.status(201).json({
            success: true,
            message: "Visitor registered successfully",
            visitor: populatedVisitor
        });

    } catch (error) {

        console.error("Create Visitor Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating visitor",
            error: error.message
        });
    }
};


// =====================================================
// Get My Visitors
// Resident Only
// =====================================================

const getMyVisitors = async (req, res) => {
    try {

        const flat = await Flat.findOne({
            residents: req.user._id
        });


        if (!flat) {
            return res.status(400).json({
                success: false,
                message: "You are not assigned to any flat"
            });
        }


        const visitors = await Visitor.find({
            flat: flat._id,
            createdBy: req.user._id
        })
            .populate(
                "flat",
                "blockName flatNumber floor"
            )
            .sort({ createdAt: -1 });


        return res.status(200).json({
            success: true,
            count: visitors.length,
            visitors
        });

    } catch (error) {

        console.error("Get My Visitors Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching visitors",
            error: error.message
        });
    }
};


// =====================================================
// Get All Visitors
// Admin / Guard / Staff
// =====================================================

const getAllVisitors = async (req, res) => {
    try {

        const visitors = await Visitor.find()
            .populate(
                "flat",
                "blockName flatNumber floor"
            )
            .populate(
                "createdBy",
                "name username email phone role"
            )
            .sort({ createdAt: -1 });


        return res.status(200).json({
            success: true,
            count: visitors.length,
            visitors
        });

    } catch (error) {

        console.error("Get All Visitors Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching visitors",
            error: error.message
        });
    }
};


// =====================================================
// Get Visitor By ID
// =====================================================

const getVisitorById = async (req, res) => {
    try {

        const { id } = req.params;


        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid visitor ID"
            });
        }


        const visitor = await Visitor.findById(id)
            .populate(
                "flat",
                "blockName flatNumber floor"
            )
            .populate(
                "createdBy",
                "name username email phone role"
            );


        if (!visitor) {
            return res.status(404).json({
                success: false,
                message: "Visitor not found"
            });
        }


        // Resident can only view own visitors
        if (
            req.user.role === "Resident" &&
            visitor.createdBy._id.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view this visitor"
            });
        }


        return res.status(200).json({
            success: true,
            visitor
        });

    } catch (error) {

        console.error("Get Visitor Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching visitor",
            error: error.message
        });
    }
};


// =====================================================
// Search Visitor By Gate Pass Code
// Guard / Admin / Staff
// =====================================================

const searchByGatePass = async (req, res) => {
    try {

        const { gatePassCode } = req.params;


        if (!gatePassCode) {
            return res.status(400).json({
                success: false,
                message: "Gate pass code is required"
            });
        }


        const visitor = await Visitor.findOne({
            gatePassCode: gatePassCode.trim().toUpperCase()
        })
            .populate(
                "flat",
                "blockName flatNumber floor"
            )
            .populate(
                "createdBy",
                "name username email phone"
            );


        if (!visitor) {
            return res.status(404).json({
                success: false,
                message: "Visitor not found"
            });
        }


        const now = new Date();


        // Automatically expire visitor
        if (
            visitor.status !== "Exited" &&
            visitor.status !== "Cancelled" &&
            now > visitor.validUntil
        ) {
            visitor.status = "Expired";
            await visitor.save();
        }


        return res.status(200).json({
            success: true,
            visitor
        });

    } catch (error) {

        console.error("Search Gate Pass Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while searching gate pass",
            error: error.message
        });
    }
};


// =====================================================
// Verify Visitor At Gate
// Guard Only
// =====================================================

const verifyVisitor = async (req, res) => {
    try {

        const { gatePassCode } = req.body;


        if (!gatePassCode) {
            return res.status(400).json({
                success: false,
                message: "Gate pass code is required"
            });
        }


        const visitor = await Visitor.findOne({
            gatePassCode: gatePassCode.trim().toUpperCase()
        })
            .populate(
                "flat",
                "blockName flatNumber floor"
            )
            .populate(
                "createdBy",
                "name username phone"
            );


        if (!visitor) {
            return res.status(404).json({
                success: false,
                message: "Invalid gate pass"
            });
        }


        const now = new Date();


        // Check expiry
        if (now > visitor.validUntil) {

            visitor.status = "Expired";
            await visitor.save();

            return res.status(400).json({
                success: false,
                message: "Gate pass has expired",
                visitor
            });
        }


        // Check cancelled
        if (visitor.status === "Cancelled") {
            return res.status(400).json({
                success: false,
                message: "This visitor pass has been cancelled"
            });
        }


        // Check already exited
        if (visitor.status === "Exited") {
            return res.status(400).json({
                success: false,
                message: "Visitor has already exited"
            });
        }


        // Check validity start
        if (now < visitor.validFrom) {
            return res.status(400).json({
                success: false,
                message: "Visitor pass is not valid yet",
                validFrom: visitor.validFrom
            });
        }


        // Mark visitor as entered
        if (
            visitor.status === "Approved" ||
            visitor.status === "Pending"
        ) {
            visitor.status = "Entered";
            await visitor.save();
        }


        return res.status(200).json({
            success: true,
            message: "Visitor verified successfully",
            visitor
        });

    } catch (error) {

        console.error("Verify Visitor Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while verifying visitor",
            error: error.message
        });
    }
};


// =====================================================
// Mark Visitor Exit
// Guard Only
// =====================================================

const markVisitorExit = async (req, res) => {
    try {

        const { id } = req.params;


        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid visitor ID"
            });
        }


        const visitor = await Visitor.findById(id);


        if (!visitor) {
            return res.status(404).json({
                success: false,
                message: "Visitor not found"
            });
        }


        if (visitor.status === "Exited") {
            return res.status(400).json({
                success: false,
                message: "Visitor has already exited"
            });
        }


        if (visitor.status === "Cancelled") {
            return res.status(400).json({
                success: false,
                message: "Cancelled visitor cannot be marked as exited"
            });
        }


        visitor.status = "Exited";

        await visitor.save();


        return res.status(200).json({
            success: true,
            message: "Visitor exit recorded successfully",
            visitor
        });

    } catch (error) {

        console.error("Visitor Exit Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while recording visitor exit",
            error: error.message
        });
    }
};


// =====================================================
// Cancel Visitor
// Resident / Admin
// =====================================================

const cancelVisitor = async (req, res) => {
    try {

        const { id } = req.params;


        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid visitor ID"
            });
        }


        const visitor = await Visitor.findById(id);


        if (!visitor) {
            return res.status(404).json({
                success: false,
                message: "Visitor not found"
            });
        }


        // Resident can only cancel own visitor
        if (
            req.user.role === "Resident" &&
            visitor.createdBy.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to cancel this visitor"
            });
        }


        if (visitor.status === "Exited") {
            return res.status(400).json({
                success: false,
                message: "Exited visitor cannot be cancelled"
            });
        }


        visitor.status = "Cancelled";

        await visitor.save();


        return res.status(200).json({
            success: true,
            message: "Visitor cancelled successfully",
            visitor
        });

    } catch (error) {

        console.error("Cancel Visitor Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while cancelling visitor",
            error: error.message
        });
    }
};


// =====================================================
// Delete Visitor
// Admin / Owner
// =====================================================

const deleteVisitor = async (req, res) => {
    try {

        const { id } = req.params;


        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid visitor ID"
            });
        }


        const visitor = await Visitor.findById(id);


        if (!visitor) {
            return res.status(404).json({
                success: false,
                message: "Visitor not found"
            });
        }


        // Resident can only delete own visitor
        if (
            req.user.role === "Resident" &&
            visitor.createdBy.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to delete this visitor"
            });
        }


        await Visitor.findByIdAndDelete(id);


        return res.status(200).json({
            success: true,
            message: "Visitor deleted successfully"
        });

    } catch (error) {

        console.error("Delete Visitor Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting visitor",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createVisitor,
    getMyVisitors,
    getAllVisitors,
    getVisitorById,
    searchByGatePass,
    verifyVisitor,
    markVisitorExit,
    cancelVisitor,
    deleteVisitor
};
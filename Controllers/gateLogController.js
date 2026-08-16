const GateLog = require("../Models/GateLog");
const Visitor = require("../Models/Visitor");
const Flat = require("../Models/Flat");
const mongoose = require("mongoose");


// =====================================================
// Create Gate Log / Visitor Entry
// Guard Only
// =====================================================

const createGateLog = async (req, res) => {
    try {
        const {
            visitor,
            flat,
            gateNumber,
            vehicleNumber,
            verificationMethod,
            photo
        } = req.body;

        if (!visitor || !flat) {
            return res.status(400).json({
                success: false,
                message: "Visitor and flat are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(visitor)) {
            return res.status(400).json({
                success: false,
                message: "Invalid visitor ID"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(flat)) {
            return res.status(400).json({
                success: false,
                message: "Invalid flat ID"
            });
        }

        const visitorExists = await Visitor.findById(visitor);

        if (!visitorExists) {
            return res.status(404).json({
                success: false,
                message: "Visitor not found"
            });
        }

        const flatExists = await Flat.findById(flat);

        if (!flatExists) {
            return res.status(404).json({
                success: false,
                message: "Flat not found"
            });
        }

        // Check whether visitor is already inside
        const existingInsideLog = await GateLog.findOne({
            visitor,
            status: "Inside"
        });

        if (existingInsideLog) {
            return res.status(400).json({
                success: false,
                message: "This visitor is already inside the society"
            });
        }

        const gateLog = await GateLog.create({
            visitor,
            flat,
            guard: req.user._id,
            gateNumber: gateNumber || "Gate 1",
            vehicleNumber: vehicleNumber || "",
            verificationMethod: verificationMethod || "QR",
            photo: photo || "",
            status: "Inside"
        });

        const populatedGateLog = await GateLog.findById(gateLog._id)
            .populate("visitor")
            .populate("flat", "blockName flatNumber floor")
            .populate("guard", "name username role");

        return res.status(201).json({
            success: true,
            message: "Visitor entry recorded successfully",
            gateLog: populatedGateLog
        });

    } catch (error) {
        console.error("Create Gate Log Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating gate log",
            error: error.message
        });
    }
};


// =====================================================
// Get All Gate Logs
// Admin / Guard / Staff
// =====================================================

const getAllGateLogs = async (req, res) => {
    try {
        const logs = await GateLog.find()
            .populate("visitor")
            .populate("flat", "blockName flatNumber floor")
            .populate("guard", "name username role")
            .sort({ entryTime: -1 });

        return res.status(200).json({
            success: true,
            count: logs.length,
            logs
        });

    } catch (error) {
        console.error("Get All Gate Logs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching gate logs",
            error: error.message
        });
    }
};


// =====================================================
// Get Active Visitors / Currently Inside
// Admin / Guard / Staff
// =====================================================

const getActiveGateLogs = async (req, res) => {
    try {
        const logs = await GateLog.find({
            status: "Inside"
        })
            .populate("visitor")
            .populate("flat", "blockName flatNumber floor")
            .populate("guard", "name username role")
            .sort({ entryTime: -1 });

        return res.status(200).json({
            success: true,
            count: logs.length,
            logs
        });

    } catch (error) {
        console.error("Get Active Gate Logs Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching active gate logs",
            error: error.message
        });
    }
};


// =====================================================
// Get Gate Log By ID
// Admin / Guard / Staff
// =====================================================

const getGateLogById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid gate log ID"
            });
        }

        const log = await GateLog.findById(id)
            .populate("visitor")
            .populate("flat", "blockName flatNumber floor")
            .populate("guard", "name username role");

        if (!log) {
            return res.status(404).json({
                success: false,
                message: "Gate log not found"
            });
        }

        return res.status(200).json({
            success: true,
            gateLog: log
        });

    } catch (error) {
        console.error("Get Gate Log Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching gate log",
            error: error.message
        });
    }
};


// =====================================================
// Record Visitor Exit
// Guard Only
// =====================================================

const recordVisitorExit = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid gate log ID"
            });
        }

        const gateLog = await GateLog.findById(id);

        if (!gateLog) {
            return res.status(404).json({
                success: false,
                message: "Gate log not found"
            });
        }

        if (gateLog.status === "Exited") {
            return res.status(400).json({
                success: false,
                message: "Visitor has already exited"
            });
        }

        gateLog.exitTime = new Date();
        gateLog.status = "Exited";

        await gateLog.save();

        const updatedGateLog = await GateLog.findById(gateLog._id)
            .populate("visitor")
            .populate("flat", "blockName flatNumber floor")
            .populate("guard", "name username role");

        return res.status(200).json({
            success: true,
            message: "Visitor exit recorded successfully",
            gateLog: updatedGateLog
        });

    } catch (error) {
        console.error("Record Visitor Exit Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while recording visitor exit",
            error: error.message
        });
    }
};


// =====================================================
// Get Gate Logs By Flat
// Admin / Guard / Staff
// =====================================================

const getGateLogsByFlat = async (req, res) => {
    try {
        const { flatId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(flatId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid flat ID"
            });
        }

        const logs = await GateLog.find({
            flat: flatId
        })
            .populate("visitor")
            .populate("flat", "blockName flatNumber floor")
            .populate("guard", "name username role")
            .sort({ entryTime: -1 });

        return res.status(200).json({
            success: true,
            count: logs.length,
            logs
        });

    } catch (error) {
        console.error("Get Gate Logs By Flat Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching flat gate logs",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createGateLog,
    getAllGateLogs,
    getActiveGateLogs,
    getGateLogById,
    recordVisitorExit,
    getGateLogsByFlat
};
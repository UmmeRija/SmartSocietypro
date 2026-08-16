const Vehicle = require("../Models/Vehicle");
const Flat = require("../Models/Flat");
const mongoose = require("mongoose");


// =====================================================
// Create Vehicle
// Resident Only
// =====================================================

const createVehicle = async (req, res) => {
    try {
        const {
            vehicleNumber,
            vehicleType,
            brand,
            model,
            color,
            rfidTag
        } = req.body;

        if (!vehicleNumber || !vehicleType) {
            return res.status(400).json({
                success: false,
                message: "Vehicle number and vehicle type are required"
            });
        }

        const normalizedVehicleNumber = vehicleNumber
            .trim()
            .toUpperCase();

        // Check duplicate vehicle number
        const existingVehicle = await Vehicle.findOne({
            vehicleNumber: normalizedVehicleNumber
        });

        if (existingVehicle) {
            return res.status(400).json({
                success: false,
                message: "Vehicle number is already registered"
            });
        }

        // Find logged-in resident's flat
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

        const vehicle = await Vehicle.create({
            user: req.user._id,
            flat: flat._id,
            vehicleNumber: normalizedVehicleNumber,
            vehicleType,
            brand,
            model,
            color,
            rfidTag: rfidTag || null
        });

        const populatedVehicle = await Vehicle.findById(vehicle._id)
            .populate("user", "name username email phone")
            .populate("flat", "blockName flatNumber floor");

        return res.status(201).json({
            success: true,
            message: "Vehicle registered successfully",
            vehicle: populatedVehicle
        });

    } catch (error) {
        console.error("Create Vehicle Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while registering vehicle",
            error: error.message
        });
    }
};


// =====================================================
// Get My Vehicles
// Resident Only
// =====================================================

const getMyVehicles = async (req, res) => {
    try {

        const vehicles = await Vehicle.find({
            user: req.user._id
        })
            .populate("flat", "blockName flatNumber floor")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: vehicles.length,
            vehicles
        });

    } catch (error) {
        console.error("Get My Vehicles Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching your vehicles",
            error: error.message
        });
    }
};


// =====================================================
// Get All Vehicles
// Admin / Guard / Staff
// =====================================================

const getAllVehicles = async (req, res) => {
    try {

        const vehicles = await Vehicle.find()
            .populate("user", "name username email phone role")
            .populate("flat", "blockName flatNumber floor")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: vehicles.length,
            vehicles
        });

    } catch (error) {
        console.error("Get All Vehicles Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching vehicles",
            error: error.message
        });
    }
};


// =====================================================
// Get Vehicle By ID
// Admin / Guard / Staff / Owner
// =====================================================

const getVehicleById = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle ID"
            });
        }

        const vehicle = await Vehicle.findById(id)
            .populate("user", "name username email phone role")
            .populate("flat", "blockName flatNumber floor");

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        // Resident can only view own vehicle
        if (
            req.user.role === "Resident" &&
            vehicle.user._id.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to view this vehicle"
            });
        }

        return res.status(200).json({
            success: true,
            vehicle
        });

    } catch (error) {
        console.error("Get Vehicle Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching vehicle",
            error: error.message
        });
    }
};


// =====================================================
// Update Vehicle
// Owner / Admin
// =====================================================

const updateVehicle = async (req, res) => {
    try {

        const { id } = req.params;

        const {
            vehicleNumber,
            vehicleType,
            brand,
            model,
            color,
            rfidTag
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle ID"
            });
        }

        const vehicle = await Vehicle.findById(id);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        // Resident can update only own vehicle
        if (
            req.user.role === "Resident" &&
            vehicle.user.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to update this vehicle"
            });
        }

        // Vehicle number update
        if (vehicleNumber !== undefined) {

            const normalizedVehicleNumber = vehicleNumber
                .trim()
                .toUpperCase();

            const existingVehicle = await Vehicle.findOne({
                vehicleNumber: normalizedVehicleNumber,
                _id: { $ne: vehicle._id }
            });

            if (existingVehicle) {
                return res.status(400).json({
                    success: false,
                    message: "Vehicle number is already registered"
                });
            }

            vehicle.vehicleNumber = normalizedVehicleNumber;
        }

        if (vehicleType !== undefined) {
            vehicle.vehicleType = vehicleType;
        }

        if (brand !== undefined) {
            vehicle.brand = brand;
        }

        if (model !== undefined) {
            vehicle.model = model;
        }

        if (color !== undefined) {
            vehicle.color = color;
        }

        if (rfidTag !== undefined) {
            vehicle.rfidTag = rfidTag || null;
        }

        await vehicle.save();

        const updatedVehicle = await Vehicle.findById(vehicle._id)
            .populate("user", "name username email phone")
            .populate("flat", "blockName flatNumber floor");

        return res.status(200).json({
            success: true,
            message: "Vehicle updated successfully",
            vehicle: updatedVehicle
        });

    } catch (error) {
        console.error("Update Vehicle Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating vehicle",
            error: error.message
        });
    }
};


// =====================================================
// Toggle Vehicle Status
// Owner / Admin
// =====================================================

const toggleVehicleStatus = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle ID"
            });
        }

        const vehicle = await Vehicle.findById(id);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        // Resident can only change own vehicle
        if (
            req.user.role === "Resident" &&
            vehicle.user.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to change this vehicle status"
            });
        }

        vehicle.isActive = !vehicle.isActive;

        await vehicle.save();

        return res.status(200).json({
            success: true,
            message: vehicle.isActive
                ? "Vehicle activated successfully"
                : "Vehicle deactivated successfully",
            isActive: vehicle.isActive
        });

    } catch (error) {
        console.error("Toggle Vehicle Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while changing vehicle status",
            error: error.message
        });
    }
};


// =====================================================
// Search Vehicle By Number
// Guard / Admin / Staff
// =====================================================

const searchVehicle = async (req, res) => {
    try {

        const { vehicleNumber } = req.params;

        if (!vehicleNumber) {
            return res.status(400).json({
                success: false,
                message: "Vehicle number is required"
            });
        }

        const normalizedVehicleNumber = vehicleNumber
            .trim()
            .toUpperCase();

        const vehicle = await Vehicle.findOne({
            vehicleNumber: normalizedVehicleNumber,
            isActive: true
        })
            .populate("user", "name username phone email role")
            .populate("flat", "blockName flatNumber floor");

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Active vehicle not found"
            });
        }

        return res.status(200).json({
            success: true,
            vehicle
        });

    } catch (error) {
        console.error("Search Vehicle Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while searching vehicle",
            error: error.message
        });
    }
};


// =====================================================
// Delete Vehicle
// Owner / Admin
// =====================================================

const deleteVehicle = async (req, res) => {
    try {

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid vehicle ID"
            });
        }

        const vehicle = await Vehicle.findById(id);

        if (!vehicle) {
            return res.status(404).json({
                success: false,
                message: "Vehicle not found"
            });
        }

        // Resident can delete only own vehicle
        if (
            req.user.role === "Resident" &&
            vehicle.user.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not allowed to delete this vehicle"
            });
        }

        await Vehicle.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Vehicle deleted successfully"
        });

    } catch (error) {
        console.error("Delete Vehicle Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting vehicle",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createVehicle,
    getMyVehicles,
    getAllVehicles,
    getVehicleById,
    updateVehicle,
    toggleVehicleStatus,
    searchVehicle,
    deleteVehicle
};
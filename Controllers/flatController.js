const Flat = require("../Models/Flat");
const User = require("../Models/User");

// =====================================================
// Create Flat
// Admin only
// =====================================================

const createFlat = async (req, res) => {
    try {
        const {
            blockName,
            flatNumber,
            floor,
            occupancyType,
            owner,
            residents
        } = req.body;

        // Required fields
        if (!blockName || !flatNumber || floor === undefined) {
            return res.status(400).json({
                success: false,
                message: "Block name, flat number and floor are required"
            });
        }

        // Check duplicate flat
        const existingFlat = await Flat.findOne({
            blockName: blockName.trim().toUpperCase(),
            flatNumber: flatNumber.trim()
        });

        if (existingFlat) {
            return res.status(400).json({
                success: false,
                message: "This flat already exists in this block"
            });
        }

        // Validate owner if provided
        if (owner) {
            const ownerUser = await User.findById(owner);

            if (!ownerUser) {
                return res.status(404).json({
                    success: false,
                    message: "Owner user not found"
                });
            }
        }

        // Validate residents if provided
        if (residents && residents.length > 0) {
            const residentCount = await User.countDocuments({
                _id: { $in: residents }
            });

            if (residentCount !== residents.length) {
                return res.status(404).json({
                    success: false,
                    message: "One or more resident users not found"
                });
            }
        }

        const flat = await Flat.create({
            blockName: blockName.trim().toUpperCase(),
            flatNumber: flatNumber.trim(),
            floor,
            occupancyType: occupancyType || "Vacant",
            owner: owner || null,
            residents: residents || []
        });

        const populatedFlat = await Flat.findById(flat._id)
            .populate("owner", "name username email phone role")
            .populate("residents", "name username email phone role");

        return res.status(201).json({
            success: true,
            message: "Flat created successfully",
            flat: populatedFlat
        });

    } catch (error) {
        console.error("Create Flat Error:", error);

        // MongoDB duplicate key protection
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "This flat already exists in this block"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while creating flat",
            error: error.message
        });
    }
};


// =====================================================
// Get All Flats
// Admin / Staff
// =====================================================

const getAllFlats = async (req, res) => {
    try {

        const flats = await Flat.find()
            .populate("owner", "name username email phone role")
            .populate("residents", "name username email phone role")
            .sort({ blockName: 1, flatNumber: 1 });

        return res.status(200).json({
            success: true,
            count: flats.length,
            flats
        });

    } catch (error) {
        console.error("Get All Flats Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching flats",
            error: error.message
        });
    }
};


// =====================================================
// Get Single Flat
// Admin / Staff
// =====================================================

const getFlatById = async (req, res) => {
    try {

        const flat = await Flat.findById(req.params.id)
            .populate("owner", "name username email phone role")
            .populate("residents", "name username email phone role");

        if (!flat) {
            return res.status(404).json({
                success: false,
                message: "Flat not found"
            });
        }

        return res.status(200).json({
            success: true,
            flat
        });

    } catch (error) {
        console.error("Get Flat Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching flat",
            error: error.message
        });
    }
};


// =====================================================
// Get Flats By Block
// Admin / Staff
// =====================================================

const getFlatsByBlock = async (req, res) => {
    try {

        const blockName = req.params.blockName.trim().toUpperCase();

        const flats = await Flat.find({ blockName })
            .populate("owner", "name username email phone role")
            .populate("residents", "name username email phone role")
            .sort({ flatNumber: 1 });

        return res.status(200).json({
            success: true,
            blockName,
            count: flats.length,
            flats
        });

    } catch (error) {
        console.error("Get Flats By Block Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching block flats",
            error: error.message
        });
    }
};


// =====================================================
// Update Flat
// Admin only
// =====================================================

const updateFlat = async (req, res) => {
    try {

        const {
            blockName,
            flatNumber,
            floor,
            occupancyType,
            owner,
            residents,
            isActive
        } = req.body;

        const flat = await Flat.findById(req.params.id);

        if (!flat) {
            return res.status(404).json({
                success: false,
                message: "Flat not found"
            });
        }

        const newBlockName = blockName
            ? blockName.trim().toUpperCase()
            : flat.blockName;

        const newFlatNumber = flatNumber
            ? flatNumber.trim()
            : flat.flatNumber;

        // Duplicate check
        const duplicateFlat = await Flat.findOne({
            blockName: newBlockName,
            flatNumber: newFlatNumber,
            _id: { $ne: flat._id }
        });

        if (duplicateFlat) {
            return res.status(400).json({
                success: false,
                message: "Another flat with this number already exists in this block"
            });
        }

        // Validate owner
        if (owner) {
            const ownerUser = await User.findById(owner);

            if (!ownerUser) {
                return res.status(404).json({
                    success: false,
                    message: "Owner user not found"
                });
            }
        }

        // Validate residents
        if (residents) {
            const residentCount = await User.countDocuments({
                _id: { $in: residents }
            });

            if (residentCount !== residents.length) {
                return res.status(404).json({
                    success: false,
                    message: "One or more resident users not found"
                });
            }
        }

        flat.blockName = newBlockName;
        flat.flatNumber = newFlatNumber;

        if (floor !== undefined) {
            flat.floor = floor;
        }

        if (occupancyType !== undefined) {
            flat.occupancyType = occupancyType;
        }

        if (owner !== undefined) {
            flat.owner = owner || null;
        }

        if (residents !== undefined) {
            flat.residents = residents;
        }

        if (isActive !== undefined) {
            flat.isActive = isActive;
        }

        await flat.save();

        const updatedFlat = await Flat.findById(flat._id)
            .populate("owner", "name username email phone role")
            .populate("residents", "name username email phone role");

        return res.status(200).json({
            success: true,
            message: "Flat updated successfully",
            flat: updatedFlat
        });

    } catch (error) {
        console.error("Update Flat Error:", error);

        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "This flat already exists in this block"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error while updating flat",
            error: error.message
        });
    }
};


// =====================================================
// Toggle Flat Status
// Admin only
// =====================================================

const toggleFlatStatus = async (req, res) => {
    try {

        const flat = await Flat.findById(req.params.id);

        if (!flat) {
            return res.status(404).json({
                success: false,
                message: "Flat not found"
            });
        }

        flat.isActive = !flat.isActive;

        await flat.save();

        return res.status(200).json({
            success: true,
            message: flat.isActive
                ? "Flat activated successfully"
                : "Flat deactivated successfully",
            isActive: flat.isActive
        });

    } catch (error) {
        console.error("Toggle Flat Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while changing flat status",
            error: error.message
        });
    }
};


// =====================================================
// Delete Flat
// Admin only
// =====================================================

const deleteFlat = async (req, res) => {
    try {

        const flat = await Flat.findById(req.params.id);

        if (!flat) {
            return res.status(404).json({
                success: false,
                message: "Flat not found"
            });
        }

        // Remove flat reference from users
        await User.updateMany(
            { flat: flat._id },
            { $set: { flat: null } }
        );

        await Flat.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Flat deleted successfully"
        });

    } catch (error) {
        console.error("Delete Flat Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting flat",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createFlat,
    getAllFlats,
    getFlatById,
    getFlatsByBlock,
    updateFlat,
    toggleFlatStatus,
    deleteFlat
};
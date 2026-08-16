const Amenity = require("../Models/Amenity");


// =====================================================
// Create Amenity
// Admin only
// =====================================================

const createAmenity = async (req, res) => {
    try {

        const {
            name,
            description,
            location,
            capacity,
            openingTime,
            closingTime,
            bookingDuration,
            bookingFee
        } = req.body;


        if (!name) {
            return res.status(400).json({
                success: false,
                message: "Amenity name is required"
            });
        }


        // Check duplicate amenity
        const existingAmenity = await Amenity.findOne({
            name: name.trim()
        });


        if (existingAmenity) {
            return res.status(400).json({
                success: false,
                message: "Amenity already exists"
            });
        }


        const amenity = await Amenity.create({
            name: name.trim(),
            description,
            location,
            capacity,
            openingTime,
            closingTime,
            bookingDuration,
            bookingFee
        });


        return res.status(201).json({
            success: true,
            message: "Amenity created successfully",
            amenity
        });

    } catch (error) {

        console.error("Create Amenity Error:", error);


        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Amenity already exists"
            });
        }


        return res.status(500).json({
            success: false,
            message: "Server error while creating amenity",
            error: error.message
        });
    }
};


// =====================================================
// Get All Amenities
// Admin / Staff / Resident
// =====================================================

const getAllAmenities = async (req, res) => {
    try {

        const amenities = await Amenity.find()
            .sort({ name: 1 });


        return res.status(200).json({
            success: true,
            count: amenities.length,
            amenities
        });

    } catch (error) {

        console.error("Get All Amenities Error:", error);


        return res.status(500).json({
            success: false,
            message: "Server error while fetching amenities",
            error: error.message
        });
    }
};


// =====================================================
// Get Active Amenities
// Resident / Staff / Admin
// =====================================================

const getActiveAmenities = async (req, res) => {
    try {

        const amenities = await Amenity.find({
            isActive: true
        }).sort({ name: 1 });


        return res.status(200).json({
            success: true,
            count: amenities.length,
            amenities
        });

    } catch (error) {

        console.error("Get Active Amenities Error:", error);


        return res.status(500).json({
            success: false,
            message: "Server error while fetching active amenities",
            error: error.message
        });
    }
};


// =====================================================
// Get Single Amenity
// Admin / Staff / Resident
// =====================================================

const getAmenityById = async (req, res) => {
    try {

        const amenity = await Amenity.findById(req.params.id);


        if (!amenity) {
            return res.status(404).json({
                success: false,
                message: "Amenity not found"
            });
        }


        return res.status(200).json({
            success: true,
            amenity
        });

    } catch (error) {

        console.error("Get Amenity Error:", error);


        return res.status(500).json({
            success: false,
            message: "Server error while fetching amenity",
            error: error.message
        });
    }
};


// =====================================================
// Update Amenity
// Admin only
// =====================================================

const updateAmenity = async (req, res) => {
    try {

        const {
            name,
            description,
            location,
            capacity,
            openingTime,
            closingTime,
            bookingDuration,
            bookingFee
        } = req.body;


        const amenity = await Amenity.findById(req.params.id);


        if (!amenity) {
            return res.status(404).json({
                success: false,
                message: "Amenity not found"
            });
        }


        // Check duplicate name
        if (
            name &&
            name.trim().toLowerCase() !== amenity.name.toLowerCase()
        ) {

            const duplicateAmenity = await Amenity.findOne({
                name: name.trim(),
                _id: { $ne: amenity._id }
            });


            if (duplicateAmenity) {
                return res.status(400).json({
                    success: false,
                    message: "Another amenity with this name already exists"
                });
            }


            amenity.name = name.trim();
        }


        if (description !== undefined) {
            amenity.description = description;
        }

        if (location !== undefined) {
            amenity.location = location;
        }

        if (capacity !== undefined) {
            amenity.capacity = capacity;
        }

        if (openingTime !== undefined) {
            amenity.openingTime = openingTime;
        }

        if (closingTime !== undefined) {
            amenity.closingTime = closingTime;
        }

        if (bookingDuration !== undefined) {
            amenity.bookingDuration = bookingDuration;
        }

        if (bookingFee !== undefined) {
            amenity.bookingFee = bookingFee;
        }


        await amenity.save();


        return res.status(200).json({
            success: true,
            message: "Amenity updated successfully",
            amenity
        });

    } catch (error) {

        console.error("Update Amenity Error:", error);


        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "Amenity name already exists"
            });
        }


        return res.status(500).json({
            success: false,
            message: "Server error while updating amenity",
            error: error.message
        });
    }
};


// =====================================================
// Toggle Amenity Status
// Admin only
// =====================================================

const toggleAmenityStatus = async (req, res) => {
    try {

        const amenity = await Amenity.findById(req.params.id);


        if (!amenity) {
            return res.status(404).json({
                success: false,
                message: "Amenity not found"
            });
        }


        amenity.isActive = !amenity.isActive;


        await amenity.save();


        return res.status(200).json({
            success: true,
            message: amenity.isActive
                ? "Amenity activated successfully"
                : "Amenity deactivated successfully",
            isActive: amenity.isActive
        });

    } catch (error) {

        console.error("Toggle Amenity Status Error:", error);


        return res.status(500).json({
            success: false,
            message: "Server error while changing amenity status",
            error: error.message
        });
    }
};


// =====================================================
// Delete Amenity
// Admin only
// =====================================================

const deleteAmenity = async (req, res) => {
    try {

        const amenity = await Amenity.findById(req.params.id);


        if (!amenity) {
            return res.status(404).json({
                success: false,
                message: "Amenity not found"
            });
        }


        await Amenity.findByIdAndDelete(req.params.id);


        return res.status(200).json({
            success: true,
            message: "Amenity deleted successfully"
        });

    } catch (error) {

        console.error("Delete Amenity Error:", error);


        return res.status(500).json({
            success: false,
            message: "Server error while deleting amenity",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createAmenity,
    getAllAmenities,
    getActiveAmenities,
    getAmenityById,
    updateAmenity,
    toggleAmenityStatus,
    deleteAmenity
};
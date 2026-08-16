const express = require("express");

const router = express.Router();

const {
    createAmenity,
    getAllAmenities,
    getActiveAmenities,
    getAmenityById,
    updateAmenity,
    toggleAmenityStatus,
    deleteAmenity
} = require("../Controllers/AmenityController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Amenity Management Routes
// =====================================================


// Create Amenity
// Admin only
router.post(
    "/",
    protect,
    authorize("Admin"),
    createAmenity
);


// Get All Amenities
// Admin / Staff / Resident
router.get(
    "/",
    protect,
    authorize("Admin", "Staff", "Resident"),
    getAllAmenities
);


// Get Active Amenities
// Admin / Staff / Resident
router.get(
    "/active",
    protect,
    authorize("Admin", "Staff", "Resident"),
    getActiveAmenities
);


// Get Single Amenity
// Admin / Staff / Resident
router.get(
    "/:id",
    protect,
    authorize("Admin", "Staff", "Resident"),
    getAmenityById
);


// Update Amenity
// Admin only
router.put(
    "/:id",
    protect,
    authorize("Admin"),
    updateAmenity
);


// Activate / Deactivate Amenity
// Admin only
router.patch(
    "/:id/status",
    protect,
    authorize("Admin"),
    toggleAmenityStatus
);


// Delete Amenity
// Admin only
router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deleteAmenity
);


module.exports = router;
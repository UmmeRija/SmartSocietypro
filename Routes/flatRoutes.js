const express = require("express");

const router = express.Router();

const {
    createFlat,
    getAllFlats,
    getFlatById,
    getFlatsByBlock,
    updateFlat,
    toggleFlatStatus,
    deleteFlat
} = require("../Controllers/FlatController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Flat Management Routes
// =====================================================

// Create Flat
// Admin only
router.post(
    "/",
    protect,
    authorize("Admin"),
    createFlat
);


// Get All Flats
// Admin / Staff
router.get(
    "/",
    protect,
    authorize("Admin", "Staff"),
    getAllFlats
);


// Get Flats By Block
// Admin / Staff
router.get(
    "/block/:blockName",
    protect,
    authorize("Admin", "Staff"),
    getFlatsByBlock
);


// Get Single Flat
// Admin / Staff
router.get(
    "/:id",
    protect,
    authorize("Admin", "Staff"),
    getFlatById
);


// Update Flat
// Admin only
router.put(
    "/:id",
    protect,
    authorize("Admin"),
    updateFlat
);


// Activate / Deactivate Flat
// Admin only
router.patch(
    "/:id/status",
    protect,
    authorize("Admin"),
    toggleFlatStatus
);


// Delete Flat
// Admin only
router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deleteFlat
);


module.exports = router;
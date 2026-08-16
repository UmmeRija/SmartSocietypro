const express = require("express");

const router = express.Router();

const {
    createVehicle,
    getMyVehicles,
    getAllVehicles,
    getVehicleById,
    updateVehicle,
    toggleVehicleStatus,
    searchVehicle,
    deleteVehicle
} = require("../Controllers/VehicleController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Vehicle Routes
// =====================================================


// Register vehicle
// Resident only
router.post(
    "/",
    protect,
    authorize("Resident"),
    createVehicle
);


// Get my vehicles
// Resident only
router.get(
    "/my",
    protect,
    authorize("Resident"),
    getMyVehicles
);


// Search vehicle by registration number
// Guard / Admin / Staff
router.get(
    "/search/:vehicleNumber",
    protect,
    authorize("Guard", "Admin", "Staff"),
    searchVehicle
);


// Get all vehicles
// Admin / Guard / Staff
router.get(
    "/",
    protect,
    authorize("Admin", "Guard", "Staff"),
    getAllVehicles
);


// Get single vehicle
// Admin / Guard / Staff / Resident
router.get(
    "/:id",
    protect,
    authorize("Admin", "Guard", "Staff", "Resident"),
    getVehicleById
);


// Update vehicle
// Admin / Resident
router.put(
    "/:id",
    protect,
    authorize("Admin", "Resident"),
    updateVehicle
);


// Activate / Deactivate vehicle
// Admin / Resident
router.patch(
    "/:id/status",
    protect,
    authorize("Admin", "Resident"),
    toggleVehicleStatus
);


// Delete vehicle
// Admin / Resident
router.delete(
    "/:id",
    protect,
    authorize("Admin", "Resident"),
    deleteVehicle
);


module.exports = router;
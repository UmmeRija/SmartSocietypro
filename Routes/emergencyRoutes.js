const express = require("express");

const router = express.Router();

const {
    createEmergencyAlert,
    getAllEmergencyAlerts,
    getActiveEmergencyAlerts,
    getEmergencyAlertById,
    updateEmergencyAlert,
    toggleEmergencyAlert,
    deleteEmergencyAlert
} = require("../Controllers/emergencyController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Emergency Alert Routes
// =====================================================


// Create emergency alert
// Admin only
router.post(
    "/",
    protect,
    authorize("Admin"),
    createEmergencyAlert
);


// Get all alerts
// Admin / Staff
router.get(
    "/",
    protect,
    authorize("Admin", "Staff"),
    getAllEmergencyAlerts
);


// Get active alerts
// All authenticated users
router.get(
    "/active",
    protect,
    authorize("Admin", "Staff", "Resident", "Guard"),
    getActiveEmergencyAlerts
);


// Get single alert
// All authenticated users
router.get(
    "/:id",
    protect,
    authorize("Admin", "Staff", "Resident", "Guard"),
    getEmergencyAlertById
);


// Update alert
// Admin only
router.put(
    "/:id",
    protect,
    authorize("Admin"),
    updateEmergencyAlert
);


// Activate / deactivate alert
// Admin only
router.patch(
    "/:id/status",
    protect,
    authorize("Admin"),
    toggleEmergencyAlert
);


// Delete alert
// Admin only
router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deleteEmergencyAlert
);


module.exports = router;
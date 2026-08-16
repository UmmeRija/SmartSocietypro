const express = require("express");

const router = express.Router();

const {
    createMaintenanceBill,
    getAllMaintenanceBills,
    getMyMaintenanceBills,
    getMaintenanceBillById,
    updatePaymentStatus,
    deleteMaintenanceBill
} = require("../Controllers/MaintenanceBillController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Maintenance Bill Routes
// =====================================================


// Create bill
// Admin only
router.post(
    "/",
    protect,
    authorize("Admin"),
    createMaintenanceBill
);


// Get all bills
// Admin / Staff
router.get(
    "/",
    protect,
    authorize("Admin", "Staff"),
    getAllMaintenanceBills
);


// Get my bills
// Resident only
router.get(
    "/my",
    protect,
    authorize("Resident"),
    getMyMaintenanceBills
);


// Get single bill
// Admin / Staff / Resident
router.get(
    "/:id",
    protect,
    authorize("Admin", "Staff", "Resident"),
    getMaintenanceBillById
);


// Update payment status
// Admin / Staff
router.patch(
    "/:id/payment-status",
    protect,
    authorize("Admin", "Staff"),
    updatePaymentStatus
);


// Delete bill
// Admin only
router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deleteMaintenanceBill
);


module.exports = router;
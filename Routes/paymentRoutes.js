const express = require("express");

const router = express.Router();

const {
    createPayment,
    getMyPayments,
    getAllPayments,
    getPaymentById,
    getPaymentsByBill,
    deletePayment
} = require("../Controllers/PaymentController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Payment Routes
// =====================================================


// Make payment
// Resident only
router.post(
    "/",
    protect,
    authorize("Resident"),
    createPayment
);


// Get my payments
// Resident only
router.get(
    "/my",
    protect,
    authorize("Resident"),
    getMyPayments
);


// Get all payments
// Admin / Staff
router.get(
    "/",
    protect,
    authorize("Admin", "Staff"),
    getAllPayments
);


// Get payments by bill
// Admin / Staff / Resident
router.get(
    "/bill/:billId",
    protect,
    authorize("Admin", "Staff", "Resident"),
    getPaymentsByBill
);


// Get single payment
// Admin / Staff / Resident
router.get(
    "/:id",
    protect,
    authorize("Admin", "Staff", "Resident"),
    getPaymentById
);


// Delete payment
// Admin only
router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deletePayment
);


module.exports = router;
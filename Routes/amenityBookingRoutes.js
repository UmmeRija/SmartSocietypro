const express = require("express");

const router = express.Router();

const {
    createBooking,
    getAllBookings,
    getMyBookings,
    getBookingById,
    updateBookingStatus,
    updatePaymentStatus,
    cancelBooking,
    deleteBooking
} = require("../Controllers/AmenityBookingController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Amenity Booking Routes
// =====================================================


// Create booking
// Resident / Admin
router.post(
    "/",
    protect,
    authorize("Resident", "Admin"),
    createBooking
);


// Get all bookings
// Admin / Staff
router.get(
    "/",
    protect,
    authorize("Admin", "Staff"),
    getAllBookings
);


// Get my bookings
// Resident
router.get(
    "/my",
    protect,
    authorize("Resident"),
    getMyBookings
);


// Get single booking
// Admin / Staff / Resident
router.get(
    "/:id",
    protect,
    authorize("Admin", "Staff", "Resident"),
    getBookingById
);


// Update booking status
// Admin / Staff
router.patch(
    "/:id/status",
    protect,
    authorize("Admin", "Staff"),
    updateBookingStatus
);


// Update payment status
// Admin / Staff
router.patch(
    "/:id/payment",
    protect,
    authorize("Admin", "Staff"),
    updatePaymentStatus
);


// Cancel booking
// Resident / Admin
router.patch(
    "/:id/cancel",
    protect,
    authorize("Resident", "Admin"),
    cancelBooking
);


// Delete booking
// Admin only
router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deleteBooking
);


module.exports = router;
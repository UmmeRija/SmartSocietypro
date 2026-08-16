const AmenityBooking = require("../Models/AmenityBooking");
const Amenity = require("../Models/Amenity");
const User = require("../Models/User");
const Flat = require("../Models/Flat");


// =====================================================
// Create Amenity Booking
// Resident / Admin
// =====================================================

const createBooking = async (req, res) => {
    try {

        const {
            amenity,
            bookingDate,
            startTime,
            endTime,
            purpose
        } = req.body;

        // Required fields
        if (!amenity || !bookingDate || !startTime || !endTime) {
            return res.status(400).json({
                success: false,
                message: "Amenity, booking date, start time and end time are required"
            });
        }

        // Check amenity
        const amenityData = await Amenity.findById(amenity);

        if (!amenityData) {
            return res.status(404).json({
                success: false,
                message: "Amenity not found"
            });
        }

        if (!amenityData.isActive) {
            return res.status(400).json({
                success: false,
                message: "This amenity is currently inactive"
            });
        }

        // Resident
        const resident = await User.findById(req.user._id);

        if (!resident) {
            return res.status(404).json({
                success: false,
                message: "Resident not found"
            });
        }

        if (!resident.flat) {
            return res.status(400).json({
                success: false,
                message: "You are not assigned to any flat"
            });
        }

        // Flat
        const flat = await Flat.findById(resident.flat);

        if (!flat) {
            return res.status(404).json({
                success: false,
                message: "Resident flat not found"
            });
        }

        // Validate time
        if (startTime >= endTime) {
            return res.status(400).json({
                success: false,
                message: "End time must be after start time"
            });
        }

        // Check overlapping booking
        const existingBooking = await AmenityBooking.findOne({
            amenity,
            bookingDate: new Date(bookingDate),
            status: {
                $in: ["Pending", "Approved"]
            },
            $or: [
                {
                    startTime: { $lt: endTime },
                    endTime: { $gt: startTime }
                }
            ]
        });

        if (existingBooking) {
            return res.status(400).json({
                success: false,
                message: "This amenity is already booked for the selected time"
            });
        }

        const booking = await AmenityBooking.create({
            amenity,
            resident: resident._id,
            flat: flat._id,
            bookingDate,
            startTime,
            endTime,
            purpose,
            status: "Approved",
            paymentStatus: amenityData.bookingFee > 0
                ? "Pending"
                : "Waived"
        });

        const populatedBooking = await AmenityBooking.findById(booking._id)
            .populate("amenity")
            .populate("resident", "name username email phone")
            .populate("flat", "blockName flatNumber floor");

        return res.status(201).json({
            success: true,
            message: "Amenity booked successfully",
            booking: populatedBooking
        });

    } catch (error) {

        console.error("Create Amenity Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating booking",
            error: error.message
        });
    }
};


// =====================================================
// Get All Bookings
// Admin / Staff
// =====================================================

const getAllBookings = async (req, res) => {
    try {

        const bookings = await AmenityBooking.find()
            .populate("amenity", "name location capacity bookingFee")
            .populate("resident", "name username email phone")
            .populate("flat", "blockName flatNumber floor")
            .sort({ bookingDate: -1, startTime: 1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {

        console.error("Get All Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching bookings",
            error: error.message
        });
    }
};


// =====================================================
// Get My Bookings
// Resident
// =====================================================

const getMyBookings = async (req, res) => {
    try {

        const bookings = await AmenityBooking.find({
            resident: req.user._id
        })
            .populate("amenity", "name location capacity bookingFee")
            .populate("flat", "blockName flatNumber floor")
            .sort({ bookingDate: -1, startTime: 1 });

        return res.status(200).json({
            success: true,
            count: bookings.length,
            bookings
        });

    } catch (error) {

        console.error("Get My Bookings Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching your bookings",
            error: error.message
        });
    }
};


// =====================================================
// Get Booking By ID
// Admin / Staff / Resident
// =====================================================

const getBookingById = async (req, res) => {
    try {

        const booking = await AmenityBooking.findById(req.params.id)
            .populate("amenity")
            .populate("resident", "name username email phone")
            .populate("flat", "blockName flatNumber floor");

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Resident can only view own booking
        if (
            req.user.role === "Resident" &&
            booking.resident._id.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this booking"
            });
        }

        return res.status(200).json({
            success: true,
            booking
        });

    } catch (error) {

        console.error("Get Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching booking",
            error: error.message
        });
    }
};


// =====================================================
// Update Booking Status
// Admin / Staff
// =====================================================

const updateBookingStatus = async (req, res) => {
    try {

        const { status } = req.body;

        const allowedStatuses = [
            "Pending",
            "Approved",
            "Rejected",
            "Cancelled",
            "Completed"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking status"
            });
        }

        const booking = await AmenityBooking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        booking.status = status;

        await booking.save();

        return res.status(200).json({
            success: true,
            message: "Booking status updated successfully",
            status: booking.status
        });

    } catch (error) {

        console.error("Update Booking Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating booking status",
            error: error.message
        });
    }
};


// =====================================================
// Update Payment Status
// Admin / Staff
// =====================================================

const updatePaymentStatus = async (req, res) => {
    try {

        const { paymentStatus } = req.body;

        const allowedStatuses = [
            "Pending",
            "Paid",
            "Waived"
        ];

        if (!allowedStatuses.includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
            });
        }

        const booking = await AmenityBooking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        booking.paymentStatus = paymentStatus;

        await booking.save();

        return res.status(200).json({
            success: true,
            message: "Payment status updated successfully",
            paymentStatus: booking.paymentStatus
        });

    } catch (error) {

        console.error("Update Payment Status Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating payment status",
            error: error.message
        });
    }
};


// =====================================================
// Cancel Booking
// Resident / Admin
// =====================================================

const cancelBooking = async (req, res) => {
    try {

        const booking = await AmenityBooking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        // Resident can cancel only own booking
        if (
            req.user.role === "Resident" &&
            booking.resident.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to cancel this booking"
            });
        }

        if (
            booking.status === "Cancelled" ||
            booking.status === "Completed"
        ) {
            return res.status(400).json({
                success: false,
                message: `Booking cannot be cancelled because it is already ${booking.status}`
            });
        }

        booking.status = "Cancelled";

        await booking.save();

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            status: booking.status
        });

    } catch (error) {

        console.error("Cancel Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while cancelling booking",
            error: error.message
        });
    }
};


// =====================================================
// Delete Booking
// Admin only
// =====================================================

const deleteBooking = async (req, res) => {
    try {

        const booking = await AmenityBooking.findById(req.params.id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Booking not found"
            });
        }

        await AmenityBooking.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Booking deleted successfully"
        });

    } catch (error) {

        console.error("Delete Booking Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting booking",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createBooking,
    getAllBookings,
    getMyBookings,
    getBookingById,
    updateBookingStatus,
    updatePaymentStatus,
    cancelBooking,
    deleteBooking
};
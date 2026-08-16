const express = require("express");
const upload = require("../middleware/uploadMiddleware");
const router = express.Router();

const {
    createComplaint,
    getMyComplaints,
    getAllComplaints,
    getComplaintById,
    updateComplaintStatus,
    assignComplaint,
    deleteComplaint
} = require("../Controllers/ComplaintController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Complaint Routes
// =====================================================


// Create complaint
// Resident only
router.post(
    "/",
    protect,
    authorize("Resident"),
    upload.array("images", 5),
    createComplaint
);


// Get my complaints
// Resident only
router.get(
    "/my",
    protect,
    authorize("Resident"),
    getMyComplaints
);


// Get all complaints
// Admin / Staff
router.get(
    "/",
    protect,
    authorize("Admin", "Staff"),
    getAllComplaints
);


// Get single complaint
// Admin / Staff / Resident
router.get(
    "/:id",
    protect,
    authorize("Admin", "Staff", "Resident"),
    getComplaintById
);


// Update complaint status
// Admin / Staff
router.patch(
    "/:id/status",
    protect,
    authorize("Admin", "Staff"),
    updateComplaintStatus
);


// Assign complaint
// Admin / Staff
router.patch(
    "/:id/assign",
    protect,
    authorize("Admin", "Staff"),
    assignComplaint
);


// Delete complaint
// Admin only
router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deleteComplaint
);


module.exports = router;
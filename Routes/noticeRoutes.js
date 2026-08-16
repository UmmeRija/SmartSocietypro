const express = require("express");
const upload = require("../middleware/uploadMiddleware");
const router = express.Router();

const {
    createNotice,
    getAllNotices,
    getActiveNotices,
    getNoticeById,
    updateNotice,
    toggleNoticeStatus,
    deleteNotice
} = require("../Controllers/NoticeController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Notice Routes
// =====================================================


// Create notice
// Admin / Staff
router.post(
    "/",
    protect,
    authorize("Admin", "Staff"),
    upload.array("attachments", 5),
    createNotice
);


// Get all notices
// Admin / Staff
router.get(
    "/",
    protect,
    authorize("Admin", "Staff"),
    getAllNotices
);


// Get active notices
// All authenticated users
router.get(
    "/active",
    protect,
    authorize("Admin", "Staff", "Resident", "Guard"),
    getActiveNotices
);


// Get single notice
// All authenticated users
router.get(
    "/:id",
    protect,
    authorize("Admin", "Staff", "Resident", "Guard"),
    getNoticeById
);


// Update notice
// Admin / Staff
router.put(
    "/:id",
    protect,
    authorize("Admin", "Staff"),
    updateNotice
);


// Activate / Deactivate notice
// Admin / Staff
router.patch(
    "/:id/status",
    protect,
    authorize("Admin", "Staff"),
    toggleNoticeStatus
);


// Delete notice
// Admin only
router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deleteNotice
);


module.exports = router;
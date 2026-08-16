const express = require("express");

const router = express.Router();

const {
    createPoll,
    getAllPolls,
    getActivePolls,
    getPollById,
    closePoll,
    updatePoll,
    deletePoll
} = require("../Controllers/PollController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Poll Routes
// =====================================================


// Create poll
// Admin only
router.post(
    "/",
    protect,
    authorize("Admin"),
    createPoll
);


// Get all polls
// Admin / Staff
router.get(
    "/",
    protect,
    authorize("Admin", "Staff"),
    getAllPolls
);


// Get active polls
// All authenticated users
router.get(
    "/active",
    protect,
    authorize("Admin", "Staff", "Resident", "Guard"),
    getActivePolls
);


// Get single poll
// All authenticated users
router.get(
    "/:id",
    protect,
    authorize("Admin", "Staff", "Resident", "Guard"),
    getPollById
);


// Update poll
// Admin only
router.put(
    "/:id",
    protect,
    authorize("Admin"),
    updatePoll
);


// Close poll
// Admin only
router.patch(
    "/:id/close",
    protect,
    authorize("Admin"),
    closePoll
);


// Delete poll
// Admin only
router.delete(
    "/:id",
    protect,
    authorize("Admin"),
    deletePoll
);


module.exports = router;
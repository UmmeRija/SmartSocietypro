const express = require("express");

const router = express.Router();

const {
    castVote,
    getMyVote,
    getPollResults,
    getAllVotesForPoll
} = require("../Controllers/VoteController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Vote Routes
// =====================================================


// Cast vote
// Resident only
router.post(
    "/",
    protect,
    authorize("Resident"),
    castVote
);


// Get my vote for a poll
// Resident only
router.get(
    "/my/:pollId",
    protect,
    authorize("Resident"),
    getMyVote
);


// Get poll results
// Admin / Staff
router.get(
    "/results/:pollId",
    protect,
    authorize("Admin", "Staff"),
    getPollResults
);


// Get all individual votes
// Admin only
router.get(
    "/poll/:pollId",
    protect,
    authorize("Admin"),
    getAllVotesForPoll
);


module.exports = router;
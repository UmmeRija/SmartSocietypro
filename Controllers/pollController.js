const Poll = require("../Models/Poll");
const mongoose = require("mongoose");


// =====================================================
// Create Poll
// Admin Only
// =====================================================

const createPoll = async (req, res) => {
    try {
        const {
            title,
            description,
            options,
            startDate,
            endDate
        } = req.body;


        if (!title || !endDate) {
            return res.status(400).json({
                success: false,
                message: "Title and end date are required"
            });
        }


        // Validate options
        if (!Array.isArray(options) || options.length < 2) {
            return res.status(400).json({
                success: false,
                message: "Poll must have at least two options"
            });
        }


        const cleanedOptions = options
            .map(option => ({
                optionText:
                    typeof option === "string"
                        ? option.trim()
                        : option.optionText?.trim()
            }))
            .filter(option => option.optionText);


        if (cleanedOptions.length < 2) {
            return res.status(400).json({
                success: false,
                message: "At least two valid poll options are required"
            });
        }


        const start = startDate
            ? new Date(startDate)
            : new Date();

        const end = new Date(endDate);


        if (isNaN(start.getTime()) || isNaN(end.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid start or end date"
            });
        }


        if (end <= start) {
            return res.status(400).json({
                success: false,
                message: "End date must be after start date"
            });
        }


        const poll = await Poll.create({
            title: title.trim(),
            description,
            createdBy: req.user._id,
            options: cleanedOptions,
            startDate: start,
            endDate: end,
            status: "Active"
        });


        const populatedPoll = await Poll.findById(poll._id)
            .populate("createdBy", "name username email role");


        return res.status(201).json({
            success: true,
            message: "Poll created successfully",
            poll: populatedPoll
        });

    } catch (error) {

        console.error("Create Poll Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while creating poll",
            error: error.message
        });
    }
};


// =====================================================
// Get All Polls
// Admin / Staff
// =====================================================

const getAllPolls = async (req, res) => {
    try {

        const polls = await Poll.find()
            .populate("createdBy", "name username email role")
            .sort({ createdAt: -1 });


        return res.status(200).json({
            success: true,
            count: polls.length,
            polls
        });

    } catch (error) {

        console.error("Get All Polls Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching polls",
            error: error.message
        });
    }
};


// =====================================================
// Get Active Polls
// All Authenticated Users
// =====================================================

const getActivePolls = async (req, res) => {
    try {

        const now = new Date();

        // Automatically close expired polls
        await Poll.updateMany(
            {
                status: "Active",
                endDate: { $lte: now }
            },
            {
                $set: {
                    status: "Closed"
                }
            }
        );


        const polls = await Poll.find({
            status: "Active",
            startDate: { $lte: now },
            endDate: { $gt: now }
        })
            .populate("createdBy", "name username role")
            .sort({ endDate: 1 });


        return res.status(200).json({
            success: true,
            count: polls.length,
            polls
        });

    } catch (error) {

        console.error("Get Active Polls Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching active polls",
            error: error.message
        });
    }
};


// =====================================================
// Get Single Poll
// All Authenticated Users
// =====================================================

const getPollById = async (req, res) => {
    try {

        const { id } = req.params;


        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid poll ID"
            });
        }


        const poll = await Poll.findById(id)
            .populate("createdBy", "name username email role");


        if (!poll) {
            return res.status(404).json({
                success: false,
                message: "Poll not found"
            });
        }


        // Automatically close expired poll
        if (
            poll.status === "Active" &&
            new Date() >= poll.endDate
        ) {
            poll.status = "Closed";
            await poll.save();
        }


        return res.status(200).json({
            success: true,
            poll
        });

    } catch (error) {

        console.error("Get Poll Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching poll",
            error: error.message
        });
    }
};


// =====================================================
// Close Poll
// Admin Only
// =====================================================

const closePoll = async (req, res) => {
    try {

        const poll = await Poll.findById(req.params.id);


        if (!poll) {
            return res.status(404).json({
                success: false,
                message: "Poll not found"
            });
        }


        if (poll.status === "Closed") {
            return res.status(400).json({
                success: false,
                message: "Poll is already closed"
            });
        }


        poll.status = "Closed";

        await poll.save();


        return res.status(200).json({
            success: true,
            message: "Poll closed successfully",
            poll
        });

    } catch (error) {

        console.error("Close Poll Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while closing poll",
            error: error.message
        });
    }
};


// =====================================================
// Update Poll
// Admin Only
// =====================================================

const updatePoll = async (req, res) => {
    try {

        const {
            title,
            description,
            options,
            startDate,
            endDate
        } = req.body;


        const poll = await Poll.findById(req.params.id);


        if (!poll) {
            return res.status(404).json({
                success: false,
                message: "Poll not found"
            });
        }


        if (poll.status === "Closed") {
            return res.status(400).json({
                success: false,
                message: "Closed poll cannot be updated"
            });
        }


        if (title !== undefined) {
            poll.title = title.trim();
        }


        if (description !== undefined) {
            poll.description = description;
        }


        if (options !== undefined) {

            if (!Array.isArray(options) || options.length < 2) {
                return res.status(400).json({
                    success: false,
                    message: "Poll must have at least two options"
                });
            }


            const cleanedOptions = options
                .map(option => ({
                    optionText:
                        typeof option === "string"
                            ? option.trim()
                            : option.optionText?.trim()
                }))
                .filter(option => option.optionText);


            if (cleanedOptions.length < 2) {
                return res.status(400).json({
                    success: false,
                    message: "At least two valid poll options are required"
                });
            }


            poll.options = cleanedOptions;
        }


        if (startDate !== undefined) {
            poll.startDate = startDate;
        }


        if (endDate !== undefined) {
            poll.endDate = endDate;
        }


        if (poll.endDate <= poll.startDate) {
            return res.status(400).json({
                success: false,
                message: "End date must be after start date"
            });
        }


        await poll.save();


        const updatedPoll = await Poll.findById(poll._id)
            .populate("createdBy", "name username email role");


        return res.status(200).json({
            success: true,
            message: "Poll updated successfully",
            poll: updatedPoll
        });

    } catch (error) {

        console.error("Update Poll Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while updating poll",
            error: error.message
        });
    }
};


// =====================================================
// Delete Poll
// Admin Only
// =====================================================

const deletePoll = async (req, res) => {
    try {

        const poll = await Poll.findById(req.params.id);


        if (!poll) {
            return res.status(404).json({
                success: false,
                message: "Poll not found"
            });
        }


        await Poll.findByIdAndDelete(req.params.id);


        return res.status(200).json({
            success: true,
            message: "Poll deleted successfully"
        });

    } catch (error) {

        console.error("Delete Poll Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while deleting poll",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    createPoll,
    getAllPolls,
    getActivePolls,
    getPollById,
    closePoll,
    updatePoll,
    deletePoll
};
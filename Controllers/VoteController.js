const Vote = require("../Models/Vote");
const Poll = require("../Models/Poll");
const mongoose = require("mongoose");


// =====================================================
// Cast Vote
// Resident Only
// =====================================================

const castVote = async (req, res) => {
    try {

        const { poll, selectedOption } = req.body;


        if (!poll || !selectedOption) {
            return res.status(400).json({
                success: false,
                message: "Poll ID and selected option are required"
            });
        }


        // Validate Poll ID
        if (!mongoose.Types.ObjectId.isValid(poll)) {
            return res.status(400).json({
                success: false,
                message: "Invalid poll ID"
            });
        }


        // Validate selected option ID
        if (!mongoose.Types.ObjectId.isValid(selectedOption)) {
            return res.status(400).json({
                success: false,
                message: "Invalid selected option ID"
            });
        }


        // Find poll
        const existingPoll = await Poll.findById(poll);


        if (!existingPoll) {
            return res.status(404).json({
                success: false,
                message: "Poll not found"
            });
        }


        // Check poll status
        if (existingPoll.status !== "Active") {
            return res.status(400).json({
                success: false,
                message: "This poll is closed"
            });
        }


        // Check poll dates
        const now = new Date();


        if (now < existingPoll.startDate) {
            return res.status(400).json({
                success: false,
                message: "This poll has not started yet"
            });
        }


        if (now >= existingPoll.endDate) {

            existingPoll.status = "Closed";
            await existingPoll.save();

            return res.status(400).json({
                success: false,
                message: "This poll has expired"
            });
        }


        // Check selected option belongs to this poll
        const optionExists = existingPoll.options.some(
            option =>
                option._id.toString() === selectedOption.toString()
        );


        if (!optionExists) {
            return res.status(400).json({
                success: false,
                message: "Selected option does not belong to this poll"
            });
        }


        // Check whether user already voted
        const existingVote = await Vote.findOne({
            poll: poll,
            user: req.user._id
        });


        if (existingVote) {
            return res.status(400).json({
                success: false,
                message: "You have already voted in this poll"
            });
        }


        // Create vote
        const vote = await Vote.create({
            poll: existingPoll._id,
            user: req.user._id,
            selectedOption
        });


        const populatedVote = await Vote.findById(vote._id)
            .populate("poll")
            .populate("user", "name username email role");


        return res.status(201).json({
            success: true,
            message: "Vote submitted successfully",
            vote: populatedVote
        });

    } catch (error) {

        // Duplicate index protection
        if (error.code === 11000) {
            return res.status(400).json({
                success: false,
                message: "You have already voted in this poll"
            });
        }


        console.error("Cast Vote Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while submitting vote",
            error: error.message
        });
    }
};


// =====================================================
// Get My Vote For A Poll
// Resident
// =====================================================

const getMyVote = async (req, res) => {
    try {

        const { pollId } = req.params;


        if (!mongoose.Types.ObjectId.isValid(pollId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid poll ID"
            });
        }


        const vote = await Vote.findOne({
            poll: pollId,
            user: req.user._id
        })
            .populate("poll")
            .populate("user", "name username email");


        if (!vote) {
            return res.status(404).json({
                success: false,
                message: "You have not voted in this poll"
            });
        }


        return res.status(200).json({
            success: true,
            vote
        });

    } catch (error) {

        console.error("Get My Vote Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching your vote",
            error: error.message
        });
    }
};


// =====================================================
// Get Poll Results
// Admin / Staff
// =====================================================

const getPollResults = async (req, res) => {
    try {

        const { pollId } = req.params;


        if (!mongoose.Types.ObjectId.isValid(pollId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid poll ID"
            });
        }


        const poll = await Poll.findById(pollId);


        if (!poll) {
            return res.status(404).json({
                success: false,
                message: "Poll not found"
            });
        }


        const results = await Vote.aggregate([
            {
                $match: {
                    poll: new mongoose.Types.ObjectId(pollId)
                }
            },
            {
                $group: {
                    _id: "$selectedOption",
                    votes: { $sum: 1 }
                }
            }
        ]);


        const totalVotes = results.reduce(
            (total, item) => total + item.votes,
            0
        );


        const formattedResults = poll.options.map(option => {

            const result = results.find(
                item =>
                    item._id.toString() ===
                    option._id.toString()
            );


            const voteCount = result ? result.votes : 0;


            const percentage =
                totalVotes > 0
                    ? Number(((voteCount / totalVotes) * 100).toFixed(2))
                    : 0;


            return {
                optionId: option._id,
                optionText: option.optionText,
                votes: voteCount,
                percentage
            };
        });


        return res.status(200).json({
            success: true,
            poll: {
                id: poll._id,
                title: poll.title,
                status: poll.status
            },
            totalVotes,
            results: formattedResults
        });

    } catch (error) {

        console.error("Get Poll Results Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching poll results",
            error: error.message
        });
    }
};


// =====================================================
// Get All Votes For Poll
// Admin Only
// =====================================================

const getAllVotesForPoll = async (req, res) => {
    try {

        const { pollId } = req.params;


        if (!mongoose.Types.ObjectId.isValid(pollId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid poll ID"
            });
        }


        const poll = await Poll.findById(pollId);


        if (!poll) {
            return res.status(404).json({
                success: false,
                message: "Poll not found"
            });
        }


        const votes = await Vote.find({
            poll: pollId
        })
            .populate("user", "name username email role")
            .populate("poll", "title options")
            .sort({ votedAt: -1 });


        return res.status(200).json({
            success: true,
            count: votes.length,
            votes
        });

    } catch (error) {

        console.error("Get All Votes Error:", error);

        return res.status(500).json({
            success: false,
            message: "Server error while fetching votes",
            error: error.message
        });
    }
};


// =====================================================
// Export
// =====================================================

module.exports = {
    castVote,
    getMyVote,
    getPollResults,
    getAllVotesForPoll
};
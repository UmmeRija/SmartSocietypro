const express = require("express");

const router = express.Router();

const {
    createGateLog,
    getAllGateLogs,
    getActiveGateLogs,
    getGateLogById,
    recordVisitorExit,
    getGateLogsByFlat
} = require("../Controllers/GateLogController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Gate Log Routes
// =====================================================


// Create visitor entry
// Guard only
router.post(
    "/",
    protect,
    authorize("Guard"),
    createGateLog
);


// Get all gate logs
// Admin / Guard / Staff
router.get(
    "/",
    protect,
    authorize("Admin", "Guard", "Staff"),
    getAllGateLogs
);


// Get currently inside visitors
// Admin / Guard / Staff
router.get(
    "/active",
    protect,
    authorize("Admin", "Guard", "Staff"),
    getActiveGateLogs
);


// Get logs by flat
// Admin / Guard / Staff
router.get(
    "/flat/:flatId",
    protect,
    authorize("Admin", "Guard", "Staff"),
    getGateLogsByFlat
);


// Record visitor exit
// Guard only
router.patch(
    "/:id/exit",
    protect,
    authorize("Guard"),
    recordVisitorExit
);


// Get single gate log
// Admin / Guard / Staff
router.get(
    "/:id",
    protect,
    authorize("Admin", "Guard", "Staff"),
    getGateLogById
);


module.exports = router;
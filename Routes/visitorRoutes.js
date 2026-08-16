const express = require("express");
const upload = require("../middleware/uploadMiddleware");
const router = express.Router();

const {
    createVisitor,
    getMyVisitors,
    getAllVisitors,
    getVisitorById,
    searchByGatePass,
    verifyVisitor,
    markVisitorExit,
    cancelVisitor,
    deleteVisitor
} = require("../Controllers/VisitorController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Visitor Routes
// =====================================================


// Create visitor
// Resident only
router.post(
    "/",
    protect,
    authorize("Resident"),
    upload.single("photo"),
    createVisitor
);

// Get my visitors
// Resident only
router.get(
    "/my",
    protect,
    authorize("Resident"),
    getMyVisitors
);


// Search visitor by gate pass
// Guard / Admin / Staff
router.get(
    "/gate-pass/:gatePassCode",
    protect,
    authorize("Guard", "Admin", "Staff"),
    searchByGatePass
);


// Verify visitor at gate
// Guard only
router.post(
    "/verify",
    protect,
    authorize("Guard"),
    verifyVisitor
);


// Mark visitor exit
// Guard only
router.patch(
    "/:id/exit",
    protect,
    authorize("Guard"),
    markVisitorExit
);


// Get all visitors
// Admin / Guard / Staff
router.get(
    "/",
    protect,
    authorize("Admin", "Guard", "Staff"),
    getAllVisitors
);


// Get single visitor
// Admin / Guard / Staff / Resident
router.get(
    "/:id",
    protect,
    authorize("Admin", "Guard", "Staff", "Resident"),
    getVisitorById
);


// Cancel visitor
// Resident / Admin
router.patch(
    "/:id/cancel",
    protect,
    authorize("Resident", "Admin"),
    cancelVisitor
);


// Delete visitor
// Resident / Admin
router.delete(
    "/:id",
    protect,
    authorize("Resident", "Admin"),
    deleteVisitor
);


module.exports = router;
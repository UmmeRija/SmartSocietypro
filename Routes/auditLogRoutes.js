const express = require("express");

const router = express.Router();

const {
    getAllAuditLogs,
    getAuditLogById,
    getAuditLogsByModule,
    getAuditLogsByUser,
    getAuditLogsByAction
} = require("../Controllers/AuditLogController");

const { protect } = require("../middleware/authMiddleware");
const { authorize } = require("../middleware/roleMiddleware");


// =====================================================
// Audit Log Routes
// Admin Only
// =====================================================


// Get all audit logs
router.get(
    "/",
    protect,
    authorize("Admin"),
    getAllAuditLogs
);


// Get audit logs by module
router.get(
    "/module/:module",
    protect,
    authorize("Admin"),
    getAuditLogsByModule
);


// Get audit logs by user
router.get(
    "/user/:userId",
    protect,
    authorize("Admin"),
    getAuditLogsByUser
);


// Get audit logs by action
router.get(
    "/action/:action",
    protect,
    authorize("Admin"),
    getAuditLogsByAction
);


// Get single audit log
router.get(
    "/:id",
    protect,
    authorize("Admin"),
    getAuditLogById
);


module.exports = router;
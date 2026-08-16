const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");

const ConnectDB = require("./config/db");

const notFound = require("./middleware/notFoundMiddleware");
const errorHandler = require("./middleware/errorMiddleware");


// =====================================================
// Environment Configuration
// =====================================================

dotenv.config();


// =====================================================
// App Initialization
// =====================================================

const app = express();


// =====================================================
// Database Connection
// =====================================================

ConnectDB();


// =====================================================
// Global Middleware
// =====================================================

app.use(
    cors({
        origin: "*",
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"]
    })
);

app.use(express.json());

app.use("/uploads", express.static("uploads"));
// =====================================================
// Health Check / Root Route
// =====================================================

app.get("/", (req, res) => {

    res.status(200).json({
        success: true,
        message: "SmartSociety Backend API is running...",
        version: "1.0.0"
    });

});


// =====================================================
// Authentication Routes
// =====================================================

app.use(
    "/api/auth",
    require("./Routes/AuthRoutes")
);


// =====================================================
// User & Society Management
// =====================================================

app.use(
    "/api/users",
    require("./Routes/UserRoutes")
);

app.use(
    "/api/flats",
    require("./Routes/FlatRoutes")
);


// =====================================================
// Amenities & Bookings
// =====================================================

app.use(
    "/api/amenities",
    require("./Routes/AmenityRoutes")
);

app.use(
    "/api/amenity-bookings",
    require("./Routes/AmenityBookingRoutes")
);


// =====================================================
// Complaints & Emergency
// =====================================================

app.use(
    "/api/complaints",
    require("./Routes/ComplaintRoutes")
);

app.use(
    "/api/emergency-alerts",
    require("./Routes/emergencyRoutes")
);


// =====================================================
// Gate Security & Visitors
// =====================================================

app.use(
    "/api/gate-logs",
    require("./Routes/GateLogRoutes")
);

app.use(
    "/api/visitors",
    require("./Routes/VisitorRoutes")
);

app.use(
    "/api/vehicles",
    require("./Routes/VehicleRoutes")
);


// =====================================================
// Billing & Payments
// =====================================================

app.use(
    "/api/maintenance-bills",
    require("./Routes/MaintenanceBillRoutes")
);

app.use(
    "/api/payments",
    require("./Routes/PaymentRoutes")
);


// =====================================================
// Notices & Notifications
// =====================================================

app.use(
    "/api/notices",
    require("./Routes/NoticeRoutes")
);

app.use(
    "/api/notifications",
    require("./Routes/NotificationRoutes")
);


// =====================================================
// Polls & Voting
// =====================================================

app.use(
    "/api/polls",
    require("./Routes/PollRoutes")
);

app.use(
    "/api/votes",
    require("./Routes/VoteRoutes")
);


// =====================================================
// Audit Logs
// =====================================================

app.use(
    "/api/audit-logs",
    require("./Routes/AuditLogRoutes")
);


// =====================================================
// 404 - Route Not Found
// IMPORTANT: Must be AFTER all routes
// =====================================================

app.use(notFound);


// =====================================================
// Global Error Handler
// IMPORTANT: Must be LAST middleware
// =====================================================

app.use(errorHandler);


// =====================================================
// Server
// =====================================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {

    console.log(
        `SmartSociety server is running on http://localhost:${PORT}`
    );

});
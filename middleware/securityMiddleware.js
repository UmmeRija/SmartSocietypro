const helmet = require("helmet");
const rateLimit = require("express-rate-limit");


// Security headers
const securityHeaders = helmet();


// General API rate limiter
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,

    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many requests. Please try again later."
    }
});


// Strict limiter for authentication
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 20,

    standardHeaders: true,
    legacyHeaders: false,

    message: {
        success: false,
        message: "Too many authentication attempts. Please try again later."
    }
});


module.exports = {
    securityHeaders,
    apiLimiter,
    authLimiter
};
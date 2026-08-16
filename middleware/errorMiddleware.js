const errorHandler = (err, req, res, next) => {

    console.error("=================================");
    console.error("SERVER ERROR");
    console.error("Message:", err.message);
    console.error("URL:", req.originalUrl);
    console.error("Method:", req.method);
    console.error("=================================");


    let statusCode = res.statusCode === 200
        ? 500
        : res.statusCode;


    // MongoDB CastError
    if (err.name === "CastError") {
        statusCode = 400;

        err.message = `Invalid ${err.path}: ${err.value}`;
    }


    // MongoDB Duplicate Key Error
    if (err.code === 11000) {
        statusCode = 400;

        const field = Object.keys(err.keyValue)[0];

        err.message = `${field} already exists`;
    }


    // Mongoose Validation Error
    if (err.name === "ValidationError") {
        statusCode = 400;

        const messages = Object.values(err.errors)
            .map(error => error.message);

        err.message = messages.join(", ");
    }


    // JWT errors
    if (err.name === "JsonWebTokenError") {
        statusCode = 401;
        err.message = "Invalid authentication token";
    }


    if (err.name === "TokenExpiredError") {
        statusCode = 401;
        err.message = "Authentication token has expired";
    }
    // Multer Errors
if (err.name === "MulterError") {

    statusCode = 400;

    if (err.code === "LIMIT_FILE_SIZE") {
        err.message = "File size cannot exceed 5MB";
    }
}


// Invalid File Type
if (
    err.message &&
    err.message.includes("Only JPG")
) {
    statusCode = 400;
}


    res.status(statusCode).json({
        success: false,
        message: err.message || "Internal Server Error",

        ...(process.env.NODE_ENV === "development" && {
            stack: err.stack
        })
    });
};

module.exports = errorHandler;
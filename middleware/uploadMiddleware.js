const multer = require("multer");
const path = require("path");
const fs = require("fs");


// =====================================================
// Upload Directory
// =====================================================

const uploadDir = path.join(__dirname, "../uploads");


// Agar uploads folder exist nahi karta to create kar do
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, {
        recursive: true
    });
}


// =====================================================
// Storage Configuration
// =====================================================

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },


    filename: (req, file, cb) => {

        const extension = path.extname(file.originalname);

        const uniqueName =
            `${file.fieldname}-${Date.now()}-${Math.round(Math.random() * 1E9)}${extension}`;

        cb(null, uniqueName);
    }

});


// =====================================================
// File Filter
// =====================================================

const fileFilter = (req, file, cb) => {

    const allowedTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp"
    ];


    if (allowedTypes.includes(file.mimetype)) {

        cb(null, true);

    } else {

        cb(
            new Error(
                "Only JPG, JPEG, PNG and WEBP images are allowed"
            ),
            false
        );

    }
};


// =====================================================
// Multer Configuration
// =====================================================

const upload = multer({

    storage,

    fileFilter,

    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    }

});


// =====================================================
// Export
// =====================================================

module.exports = upload;
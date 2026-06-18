const multer = require("multer");

let storage;

if (process.env.NODE_ENV === "test" || !process.env.CLOUDINARY_CLOUD_NAME || process.env.CLOUDINARY_CLOUD_NAME === "dummy_cloud_name") {
    storage = multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, "uploads/");
        },
        filename: (req, file, cb) => {
            cb(null, Date.now() + "-" + file.originalname);
        }
    });
} else {
    try {
        const { CloudinaryStorage } = require("multer-storage-cloudinary");
        const cloudinary = require("../config/cloudinary");
        storage = new CloudinaryStorage({
            cloudinary: cloudinary,
            params: {
                folder: "pokemon_uploads",
                allowed_formats: ["jpg", "jpeg", "png"]
            }
        });
    } catch (err) {
        console.warn("Cloudinary storage initialization failed, falling back to local storage:", err.message);
        storage = multer.diskStorage({
            destination: (req, file, cb) => {
                cb(null, "uploads/");
            },
            filename: (req, file, cb) => {
                cb(null, Date.now() + "-" + file.originalname);
            }
        });
    }
}

const upload = multer({ storage: storage });

module.exports = upload;
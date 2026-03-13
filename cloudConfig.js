// ============================================================
// cloudConfig.js — Cloudinary Image Upload Configuration
// ============================================================
// Sets up Cloudinary (cloud image hosting service) and creates
// a Multer storage engine that streams uploaded files directly
// to Cloudinary instead of saving them to the local disk.
// Used by the listing routes when users upload property images.
// ============================================================

const cloudinary = require('cloudinary').v2;                      // Cloudinary SDK v2 for image upload & management
const { CloudinaryStorage } = require('multer-storage-cloudinary'); // Multer storage adapter that sends files to Cloudinary
const multer = require('multer');                                  // Middleware for handling multipart/form-data (file uploads)

// Configure Cloudinary with credentials from .env file
// These values come from your Cloudinary dashboard:
//   CLOUD_NAME  — your account’s cloud name
//   CLOUD_API_KEY — API key for authentication
//   CLOUD_API_SECRET — API secret (keep private!)
cloudinary.config({
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});

// Create a Cloudinary-backed storage engine for Multer.
// When a file is uploaded, Multer passes it to this storage,
// which streams it to the "Wanderlust_DEV" folder on Cloudinary.
const storage = new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
        folder: 'Wanderlust_DEV',                  // Folder in Cloudinary to organize uploaded images
        allowed_formats: ['jpeg', 'png', 'jpg']    // Only accept these image formats
    }
});

// Export both the configured cloudinary instance and the storage engine
// - cloudinary: can be used to delete/transform images later
// - storage: passed to multer({ storage }) in routes to handle uploads
module.exports = {
    cloudinary,
    storage,
};
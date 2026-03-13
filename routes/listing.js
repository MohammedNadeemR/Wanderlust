// ============================================================
// routes/listing.js — Listing Routes
// ============================================================
// Defines all HTTP routes for property listings.
// Mounted at /listings in app.js, so:
//   "/"       → GET /listings       (index)
//   "/"       → POST /listings      (create)
//   "/new"    → GET /listings/new   (new form)
//   "/:id"    → GET /listings/:id   (show)
//   "/:id"    → PUT /listings/:id   (update)
//   "/:id"    → DELETE /listings/:id (delete)
//   "/:id/edit" → GET              (edit form)
//
// Middleware chain per route:
//   isLoggedIn → isOwner → upload → validateListing → controller
// ============================================================

const express = require('express');
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");           // Catches async errors and forwards to error handler
require("../schema.js");                                       // Ensure Joi schemas are loaded
const { isLoggedIn, isOwner, validateListing } = require('../middleware.js'); // Auth & validation middleware

const listingController = require("../controllers/listings.js"); // Controller with route handler logic
const multer = require('multer');                               // File upload middleware
const { storage } = require("../cloudConfig.js");               // Cloudinary storage engine
const upload = multer({ storage });                             // Configure multer to use Cloudinary storage


// --- GET /listings — Show all listings (with search/filter/sort) ---
// --- POST /listings — Create a new listing ---
router
    .route("/")
    .get(wrapAsync(listingController.index))
    .post( 
        isLoggedIn,                                // Must be logged in to create
        upload.single("image"),                     // Upload single image file (field name: "image")
        validateListing,                            // Validate form data with Joi schema
        wrapAsync(listingController.createListing)  // Create and save the listing
    );

// --- GET /listings/new — Show the "create new listing" form ---
// NOTE: This route MUST come before /:id, otherwise "new" would be treated as an :id
router.get("/new", isLoggedIn, listingController.renderNewForm);

// --- GET /listings/:id — Show a single listing ---
// --- PUT /listings/:id — Update a listing ---
// --- DELETE /listings/:id — Delete a listing ---
router.route("/:id")
    .get(wrapAsync(listingController.showListing))
    .put(
        isLoggedIn,                                // Must be logged in
        isOwner,                                   // Must be the listing owner
        upload.single("image"),                     // Handle optional new image upload
        validateListing,                            // Validate updated data
        wrapAsync(listingController.updateListing)
    )
    .delete(
        isLoggedIn,                                // Must be logged in
        isOwner,                                   // Must be the listing owner
        wrapAsync(listingController.deleteListing)
    );

// --- GET /listings/:id/edit — Show the edit form for a listing ---
router.get("/:id/edit", isLoggedIn, isOwner, wrapAsync(listingController.editListing));

// --- GET /listings/:id/favorite — Toggle save/unsave for current user ---
router.get("/:id/favorite", isLoggedIn, wrapAsync(listingController.toggleFavorite));

module.exports = router;
// ============================================================
// schema.js — Joi Validation Schemas
// ============================================================
// Defines server-side validation rules using the Joi library.
// These schemas are used by middleware (validateListing,
// validateReview) to ensure incoming request data is valid
// BEFORE it reaches the database. This prevents bad or
// malformed data from being saved.
// ============================================================

const joi = require('joi');

// --- Listing Validation Schema ---
// Validates the req.body when creating or updating a listing.
// The form sends data nested under "listing" (e.g., listing[title], listing[price]).
module.exports.listingSchema = joi.object({
    listing : joi.object({
        title : joi.string().required(),                    // Listing title — required string
        description : joi.string().required(),              // Description — required string
        price : joi.number().min(0).required(),             // Price per night — must be >= 0
        country: joi.string().required(),                   // Country name — required
        location : joi.string().required(),                 // City/area — required
        image : joi.object({                                // Image object (optional — may keep existing image on edit)
            url: joi.string().allow("", null)               // Image URL can be empty or null
        }).allow(null),
        category: joi.string().valid(                       // Must be one of the predefined categories, or empty
            "Trending", "Rooms", "Iconic Cities", "Mountains",
            "Castles", "Amazing Pools", "Camping", "Farms",
            "Arctic", "Domes", "Boats"
        ).allow("", null)
    }).required()                                           // The "listing" wrapper object itself is required
});

// --- Review Validation Schema ---
// Validates the req.body when creating a review.
// The form sends data nested under "review" (e.g., review[rating], review[comment]).
module.exports.reviewSchema = joi.object({
    review: joi.object({
        rating: joi.number().min(1).max(5).required(),      // Star rating — integer from 1 to 5
        comment: joi.string().min(1).max(500).required()    // Review text — 1 to 500 characters
    }).required()                                           // The "review" wrapper object itself is required
});
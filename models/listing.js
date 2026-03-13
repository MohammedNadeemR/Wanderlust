// ============================================================
// models/listing.js — Listing Mongoose Model
// ============================================================
// Defines the data structure for a property listing.
// Each listing has:
//   - Basic info: title, description, price, location, country, category
//   - Image: stored on Cloudinary (url + filename)
//   - Geometry: GeoJSON Point for map display
//   - Owner: reference to the User who created it
//   - Reviews: array of references to Review documents
// Includes a post-delete hook that cascades deletes all
// associated reviews when a listing is removed.
// ============================================================

const mongoose = require("mongoose");
const review = require("./review");
const Schema = mongoose.Schema;
const Review = require("./review.js");
const { schema } = require("./user.js");

// --- Listing Schema Definition ---
const listingSchema = new Schema({
    title: { type: String, require: true },     // Listing title (displayed on cards and detail page)
    description: String,                         // Full description of the property
    image: {
        url : String,                            // Cloudinary image URL
        filename : String                        // Cloudinary public ID (used to delete/transform)
    },
    price: Number,                               // Price per night (in INR)
    location: String,                            // City or area name
    country: String,                             // Country name
    reviews:[{                                   // Array of Review ObjectIDs (one-to-many relationship)
        type: Schema.Types.ObjectId,
        ref: "Review"                            // References the Review model
    }],
    owner:{                                      // The user who created this listing
        type: Schema.Types.ObjectId,
        ref: "User"                              // References the User model
    },
    geometry: {                                  // GeoJSON Point — used for Mapbox map display
        type: {
            type: String,
            enum: ["Point"],                     // Only "Point" geometry is allowed
            required: true
        },
        coordinates: {
            type: [Number],                      // [longitude, latitude]
            required: true
        }
    },
    category: {                                  // Listing category for filtering
        type: String,
        enum: [                                  // Must be one of these predefined values
            "Trending", "Rooms", "Iconic Cities", "Mountains",
            "Castles", "Amazing Pools", "Camping", "Farms",
            "Arctic", "Domes", "Boats"
        ]
    }
});

// Create a 2dsphere index on geometry for geospatial queries (e.g., "listings near me")
listingSchema.index({ geometry: "2dsphere" });

// --- Cascade Delete Hook ---
// After a listing is deleted (via findOneAndDelete), automatically
// delete ALL reviews that were associated with it.
// This prevents orphaned review documents in the database.
listingSchema.post("findOneAndDelete", async  (listing) => {
    if (listing) {
        await Review.deleteMany({ _id: { $in: listing.reviews } });
    }
});

// Create and export the Listing model
const Listing = mongoose.model("Listing", listingSchema);
module.exports = Listing;
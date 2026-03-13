// ============================================================
// models/review.js — Review Mongoose Model
// ============================================================
// Defines the data structure for a review on a listing.
// Each review has:
//   - comment: the review text (1–500 chars)
//   - rating: star rating (1–5)
//   - createdAt: auto-set timestamp
//   - author: reference to the User who wrote it
// ============================================================

const mongoose = require("mongoose");
const Schema = mongoose.Schema;

const reviewSchema = new Schema({
    comment: {
        type: String,
        required: true,
        minlength: 1,          // At least 1 character
        maxlength: 500         // Maximum 500 characters
    },
    rating: {
        type: Number,
        required: true,
        min: 1,                // Minimum 1 star
        max: 5                 // Maximum 5 stars
    },
    createdAt: {
        type: Date,
        default: Date.now      // Automatically set to current date/time when created
    },
    author:{                   // The user who wrote this review
        type: Schema.Types.ObjectId,
        ref: "User"            // References the User model
    }
});

module.exports = mongoose.model("Review", reviewSchema);
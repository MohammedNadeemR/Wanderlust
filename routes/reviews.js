// ============================================================
// routes/reviews.js — Review Routes
// ============================================================
// Defines routes for creating and deleting reviews on a listing.
// Mounted at /listings/:id/reviews in app.js, so:
//   POST /             → Create a new review on a listing
//   DELETE /:reviewId  → Delete a specific review from a listing
//
// mergeParams: true is required so we can access :id from the
// parent route (/listings/:id/reviews).
// ============================================================

const express = require("express");
const router = express.Router({ mergeParams: true });  // Merge params from parent route to access :id
const wrapAsync = require("../utils/wrapAsync.js")     // Catch async errors
const { validateReview, isLoggedIn, isReviewAuthor } = require("../middleware.js") // Auth & validation

const reviewController = require("../controllers/reviews.js");

// --- POST / — Create a new review ---
// Middleware: must be logged in + validate review data with Joi
router.post("/", isLoggedIn, validateReview, wrapAsync(reviewController.createReview));

// --- DELETE /:reviewId — Delete a review ---
// Middleware: must be logged in + must be the review’s author
router.delete("/:reviewId", isLoggedIn, isReviewAuthor, wrapAsync(reviewController.deleteReview));

module.exports = router;
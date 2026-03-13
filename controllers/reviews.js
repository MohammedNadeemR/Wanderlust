// ============================================================
// controllers/reviews.js — Review Controller (Business Logic)
// ============================================================
// Handles creating and deleting reviews on listings.
// Each review belongs to a listing (via reviews array) and
// has an author (the logged-in user who wrote it).
// ============================================================

const Listing = require('../models/listing');
const Review = require('../models/review');

// --- CREATE REVIEW ---
// Creates a new review and attaches it to the specified listing.
// Steps:
//   1. Find the listing by ID
//   2. Create a new Review from form data (rating + comment)
//   3. Set the author to the currently logged-in user
//   4. Push the review into the listing’s reviews array
//   5. Save both the review and the listing
module.exports.createReview = async (req, res) => {
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);          // Create review from form data
    newReview.author = req.user._id;                       // Assign current user as author
    listing.reviews.push(newReview);                        // Link review to listing
    await newReview.save();                                 // Save the review document
    await listing.save();                                   // Save the listing (with new review reference)

    req.flash("success", "Review Added Successfully!");
    res.redirect(`/listings/${listing._id}`);
}

// --- DELETE REVIEW ---
// Removes a review from both the listing’s reviews array and
// the Review collection itself.
// Uses MongoDB’s $pull operator to remove the review reference
// from the listing’s reviews array.
module.exports.deleteReview = async (req, res) => {
    let { id, reviewId } = req.params;
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } }); // Remove reference from listing
    await Review.findByIdAndDelete(reviewId);                               // Delete the review document

    req.flash("success", "Review Deleted Successfully!");
    res.redirect(`/listings/${id}`);
}
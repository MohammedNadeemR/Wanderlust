// ============================================================
// middleware.js — Custom Express Middleware Functions
// ============================================================
// Contains reusable middleware for:
//   - Authentication checks (isLoggedIn)
//   - Authorization checks (isOwner, isReviewAuthor)
//   - Redirect URL preservation (saveRedirectUrl)
//   - Request body validation (validateListing, validateReview)
// These are plugged into routes to protect actions like
// creating, editing, and deleting listings and reviews.
// ============================================================

const Listing = require("./models/listing.js");
const {listingSchema, reviewSchema} = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");


// --- isLoggedIn ---
// Checks if the user is authenticated (logged in via Passport).
// If NOT logged in:
//   1. Saves the URL they were trying to visit in the session (so we can redirect back after login)
//   2. Shows a flash error and redirects to /login
// If logged in: calls next() to proceed to the route handler.
module.exports.isLoggedIn =(req,res,next)=>{
    if(!req.isAuthenticated()){
        // For GET requests, save the current URL; for POST/PUT/DELETE, save the Referer header
        // (to avoid redirecting back to a POST-only route which would fail)
        req.session.redirect = req.method === "GET" ? req.originalUrl : req.get("Referer");
        req.flash("error","you must be logged in to create listing !")
        return res.redirect("/login")
    }
    next()
}

// --- isOwner ---
// Authorization middleware: checks if the currently logged-in user
// is the OWNER of the listing being accessed.
// Prevents users from editing/deleting other people’s listings.
module.exports.isOwner = async (req, res, next) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing.owner || !listing.owner.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not authorized to do that!");
        return res.redirect(`/listings/${id}`);
    }
    next();
}



// --- saveRedirectUrl ---
// After Passport’s authenticate() runs, the session is reset,
// so the saved redirect URL would be lost. This middleware copies
// it from the session into res.locals BEFORE authentication,
// so the login controller can redirect the user back to where
// they were trying to go.
module.exports.saveRedirectUrl = (req,res,next)=>{
    if(req.session.redirect){
        res.locals.redirectUrl = req.session.redirect;
        delete req.session.redirect;   // Clean up after copying
    }           
    next();
}

// --- validateListing ---
// Validates the request body against the Joi listingSchema.
// If validation fails, throws a 400 ExpressError with a
// human-readable message listing all validation issues.
module.exports.validateListing = (req, res, next) => {
    let { error } = listingSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map(el => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
}

// --- validateReview ---
// Validates the request body against the Joi reviewSchema.
// Same pattern as validateListing — rejects bad data with 400.
module.exports.validateReview = (req, res, next) => {
    let { error } = reviewSchema.validate(req.body);
    if (error) {
        let errMsg = error.details.map(el => el.message).join(", ");
        throw new ExpressError(400, errMsg);
    } else {
        next();
    }
}

const Review = require("./models/review.js");

// --- isReviewAuthor ---
// Authorization middleware: checks if the currently logged-in user
// is the AUTHOR of the review being accessed.
// Prevents users from deleting other people’s reviews.
module.exports.isReviewAuthor = async (req, res, next) => {
    let { id, reviewId } = req.params;
    const review = await Review.findById(reviewId);
    if (!review.author || !review.author.equals(res.locals.currUser._id)) {
        req.flash("error", "You are not authorized to do that!");
        return res.redirect(`/listings/${id}`);
    }
    next();
}
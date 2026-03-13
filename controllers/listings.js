// ============================================================
// controllers/listings.js — Listing Controller (Business Logic)
// ============================================================
// Handles all the logic for listing-related routes:
//   - index:        Display all listings (with search, filter, sort)
//   - showListing:  Display a single listing with reviews & map
//   - createListing: Create a new listing (with geocoding & image upload)
//   - editListing:  Render the edit form for a listing
//   - updateListing: Save changes to an existing listing
//   - deleteListing: Remove a listing from the database
// ============================================================

// Import the Listing model
const Listing = require('../models/listing');
const User = require('../models/user');

// Mapbox Geocoding SDK — converts addresses ("Paris, France") into
// geographic coordinates [longitude, latitude] for map display.
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding");
const mapToken = process.env.MAP_TOKEN;                    // Mapbox access token from .env
const geocodingClient = mbxGeocoding({ accessToken: mapToken }); // Initialize the geocoding client

// --- INDEX: Display all listings ---
// Supports: category filtering, text search (title/location/country),
// price range filtering (minPrice/maxPrice), and sorting.
// Passes all filter state back to the view so the UI stays in sync.
module.exports.index = async (req, res) => {
    let filter = {};  // MongoDB query filter object — built dynamically from query params

    // Filter by category (e.g., "Mountains", "Boats")
    if (req.query.category) {
        filter.category = req.query.category;
    }

    // Text search — case-insensitive regex across title, location, and country
    if (req.query.q) {
        const searchRegex = new RegExp(req.query.q, "i");
        filter.$or = [
            { title: searchRegex },
            { location: searchRegex },
            { country: searchRegex }
        ];
    }

    // Price range filters
    if (req.query.minPrice) {
        filter.price = { ...filter.price, $gte: Number(req.query.minPrice) }; // Greater than or equal
    }
    if (req.query.maxPrice) {
        filter.price = { ...filter.price, $lte: Number(req.query.maxPrice) }; // Less than or equal
    }

    // Sorting options
    let sortOption = {};
    if (req.query.sort === "price_asc") sortOption = { price: 1 };       // Cheapest first
    else if (req.query.sort === "price_desc") sortOption = { price: -1 }; // Most expensive first
    else if (req.query.sort === "newest") sortOption = { _id: -1 };       // Newest first (ObjectId contains timestamp)

    // Execute the query with filters and sorting
    const allListings = await Listing.find(filter).sort(sortOption);
    const favoriteListingIds = req.user && req.user.favorites
        ? req.user.favorites.map((id) => id.toString())
        : [];

    // Render the index page, passing listings and all current filter/sort state
    res.render("listings/index.ejs", {
        allListings,
        favoriteListingIds,
        currentPath: req.originalUrl,
        category: req.query.category || "",
        searchQuery: req.query.q || "",
        mapToken,
        currentSort: req.query.sort || "",
        minPrice: req.query.minPrice || "",
        maxPrice: req.query.maxPrice || ""
    });
}

// --- RENDER NEW FORM ---
// Simply renders the "create new listing" form page.
// The isLoggedIn middleware runs before this in the route definition.
module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs")
}

// --- SHOW: Display a single listing ---
// Populates (joins) the reviews array and each review’s author,
// plus the listing owner, so the view has all related data.
module.exports.showListing = async (req, res) => {
    let { id } = req.params;

    // Fetch listing and populate:
    //   - reviews → each review’s author (nested populate)
    //   - owner → the user who created this listing
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author"       // Populate the author field inside each review
            },
        })
        .populate("owner");          // Populate the listing’s owner field

    // If no listing found (invalid ID or deleted), flash error and redirect
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist");
        return res.redirect("/listings");
    }

    const isFavorite = req.user && req.user.favorites
        ? req.user.favorites.some((favId) => favId.equals(listing._id))
        : false;

    // Render the show page with the listing data and Mapbox token for the map
    res.render("listings/show.ejs", { listing, mapToken, isFavorite })
}

// --- TOGGLE FAVORITE ---
// Adds/removes a listing from the current user's saved favorites.
module.exports.toggleFavorite = async (req, res) => {
    const { id } = req.params;
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist");
        return res.redirect("/listings");
    }

    const user = await User.findById(req.user._id);

    const existingIndex = user.favorites.findIndex((favId) => favId.equals(id));
    if (existingIndex >= 0) {
        user.favorites.splice(existingIndex, 1);
        req.flash("success", "Listing removed from favorites");
    } else {
        user.favorites.push(id);
        req.flash("success", "Listing added to favorites");
    }

    await user.save();
    const redirectUrl = req.query.redirect && req.query.redirect.startsWith("/")
        ? req.query.redirect
        : `/listings/${id}`;
    res.redirect(redirectUrl);
}

// --- CREATE: Save a new listing to the database ---
// Steps:
//   1. Geocode the location to get coordinates (for the map)
//   2. Extract the uploaded image URL from Multer/Cloudinary
//   3. Create the Listing document with form data + owner + image + coordinates
//   4. Save and redirect
module.exports.createListing = async (req, res, next) => {
    // Convert "location, country" into geographic coordinates using Mapbox Geocoding API
    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location + ", " + req.body.listing.country,
        limit: 1  // We only need the top result
    }).send();

    // req.file is populated by Multer after Cloudinary upload
    let url = req.file.path;           // Cloudinary URL of the uploaded image
    let filename = req.file.filename;   // Cloudinary public ID of the image

    // Build the new listing from form data
    const newListing = new Listing(req.body.listing)
    newListing.owner = req.user._id;                              // Set current user as the owner
    newListing.image = { url, filename };                          // Attach the uploaded image
    newListing.geometry = response.body.features[0].geometry;      // Attach GeoJSON coordinates
    await newListing.save();                                       // Save to MongoDB

    req.flash("success", "New Listing Created!")
    res.redirect("/listings")
}

// --- EDIT FORM: Render the edit page for a listing ---
// Fetches the existing listing data and creates a low-res
// thumbnail URL (w_250) for preview in the edit form.
module.exports.editListing = async (req, res) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    // Create a smaller preview image by inserting Cloudinary transformation in the URL
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl })
}

// --- UPDATE: Save changes to an existing listing ---
// Steps:
//   1. Update the listing fields from the form
//   2. Re-geocode the new location
//   3. If a new image was uploaded, replace the old one
//   4. Save and redirect
module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    // Spread form data into the update — only fields present in the form are changed
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    // Re-geocode location in case the address was changed
    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location + ", " + req.body.listing.country,
        limit: 1
    }).send();
    listing.geometry = response.body.features[0].geometry;  // Update coordinates

    // If a new image was uploaded (file input was not empty), update the image
    if (typeof req.file !== "undefined") {
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = { url, filename };
    }
    await listing.save();  // Save all changes (geometry + possibly new image)

    req.flash("success", "Listing Updated Successfully!");
    res.redirect(`/listings/${id}`);
}

// --- DELETE: Remove a listing from the database ---
// The Mongoose post("findOneAndDelete") hook in the Listing model
// automatically deletes all associated reviews when this runs.
module.exports.deleteListing = async (req, res) => {
    let { id } = req.params;
    await Listing.findByIdAndDelete(id);  // Triggers cascade delete of reviews via hook

    req.flash("success", "Listing Deleted Successfully!");
    res.redirect("/listings")
}
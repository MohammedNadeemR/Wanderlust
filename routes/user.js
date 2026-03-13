// ============================================================
// routes/user.js — User Authentication Routes
// ============================================================
// Defines routes for signup, login, and logout.
// Mounted at / in app.js, so:
//   GET /signup   → Show signup form
//   POST /signup  → Register a new user
//   GET /login    → Show login form
//   POST /login   → Authenticate user via Passport
//   GET /logout   → Log the user out
// ============================================================

const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync");      // Catch async errors
const passport = require("passport");                  // Authentication framework
const { saveRedirectUrl } = require("../middleware.js"); // Preserves redirect URL across login
const { isLoggedIn } = require("../middleware.js");

const userController = require("../controllers/users.js");

// --- SIGNUP ROUTES ---
// GET  /signup → render the registration form
// POST /signup → create a new user account
router
    .route("/signup")
    .get(userController.renderSignupForm)
    .post(wrapAsync(userController.signup));

// --- LOGIN ROUTES ---
// GET  /login → render the login form
// POST /login → authenticate with username + password
//   saveRedirectUrl: copy saved URL from session to res.locals before Passport resets the session
//   passport.authenticate("local"): verify credentials; on failure, redirect back to /login with flash
//   userController.login: on success, redirect to saved URL or /listings
router
    .route("/login")
    .get(userController.renderLoginForm)
    .post(
        saveRedirectUrl,
        passport.authenticate("local", { failureRedirect: "/login", failureFlash: true }),
        userController.login
    );

// --- LOGOUT ROUTE ---
// GET /logout → end the user’s session and redirect to /listings
router.get("/logout", userController.logout);

// --- FAVORITES ROUTE ---
// GET /favorites → show all saved listings for current user
router.get("/favorites", isLoggedIn, wrapAsync(userController.renderFavorites));

module.exports = router;
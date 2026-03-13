// ============================================================
// controllers/users.js — User Controller (Auth Business Logic)
// ============================================================
// Handles user authentication actions:
//   - renderSignupForm / signup : New user registration
//   - renderLoginForm / login   : Existing user login
//   - logout                    : Log the user out
// Uses passport-local-mongoose’s User.register() for secure
// password hashing and Passport’s req.login()/req.logOut().
// ============================================================

const User = require('../models/user');

// --- RENDER SIGNUP FORM ---
module.exports.renderSignupForm = (req, res) => {
    res.render("users/signup.ejs");
}

// --- SIGNUP: Register a new user ---
// Steps:
//   1. Extract username, email, password from form
//   2. Create a User document (email + username only — no plaintext password)
//   3. User.register() hashes the password and saves the user
//   4. Automatically log the new user in via req.login()
//   5. Redirect to /listings with a welcome message
// If registration fails (e.g., duplicate username), catch the error
// and redirect back to /signup with a flash message.
module.exports.signup = async (req, res, next) => {
    try {
        let { username, email, password } = req.body;
        const newUser = new User({ email, username });
        const registeredUser = await User.register(newUser, password); // Hash & save

        // Auto-login after registration so user doesn’t have to log in again
        req.login(registeredUser, (err) => {
            if (err) {
                return next(err);
            }
            req.flash("success", "Welcome to Wanderlust");
            res.redirect("/listings");
        });
    } catch (e) {
        req.flash("error", e.message);
        res.redirect("/signup");
    }
}

// --- RENDER LOGIN FORM ---
module.exports.renderLoginForm = (req, res) => {
    res.render("users/login.ejs");
}

// --- LOGIN: Handle successful authentication ---
// This runs AFTER passport.authenticate("local") succeeds in the route.
// Redirects the user to the page they were trying to visit (saved by
// saveRedirectUrl middleware), or to /listings as the default.
module.exports.login = (req, res) => {
    req.flash("success", "Welcome back to Wanderlust! ");
    let redirectUrl = res.locals.redirectUrl || "/listings"; // Retrieve saved URL or default
    res.redirect(redirectUrl);
}

// --- LOGOUT: End the user’s session ---
// Passport’s req.logOut() clears the session and de-authenticates the user.
module.exports.logout = (req, res, next) => {
    req.logOut((err) => {
        if (err) {
            return next(err);
        }
        req.flash("success", "You are logged out!!");
        res.redirect("/listings");
    });
}

// --- FAVORITES PAGE ---
// Shows all listings saved by the currently logged-in user.
module.exports.renderFavorites = async (req, res) => {
    const user = await User.findById(req.user._id).populate("favorites");
    const favorites = user ? user.favorites : [];
    res.render("users/favorites.ejs", { favorites });
}
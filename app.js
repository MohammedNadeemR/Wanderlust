// ============================================================
// app.js — Main Entry Point for the Wanderlust Application
// ============================================================
// This file wires together all middleware, routes, session config,
// Passport authentication, and error handling. It starts the
// Express server on port 8080.
// ============================================================

// Load environment variables from .env file in development only.
// In production, env vars are set on the hosting platform directly.
if (process.env.NODE_ENV !== "production") {
    require("dotenv").config();
}

// --- Core Dependencies ---
const express = require("express");           // Web framework for routing & middleware
const app = express();                         // Create the Express application instance
const mongoose = require("mongoose");          // MongoDB ODM for schema-based data modelling
const path = require("path");                  // Node.js utility for resolving file paths
const methodOverride = require("method-override"); // Allows PUT & DELETE via HTML forms (which only support GET/POST)
const ejsMate = require("ejs-mate");           // Layout/boilerplate engine for EJS templates
const ExpressError = require("./utils/ExpressError.js") // Custom error class with statusCode & message
require("./schema.js")                         // Load Joi validation schemas (side-effect import)

// --- Route Modules ---
const listingRouter = require("./routes/listing.js");  // Routes for /listings (CRUD for property listings)
const reviewsRouter = require("./routes/reviews.js");  // Routes for /listings/:id/reviews (create & delete reviews)
const userRouter = require("./routes/user.js");        // Routes for /signup, /login, /logout

// --- Session & Auth Dependencies ---
const session = require("express-session");    // Server-side session management (stores session ID in cookie)
const { MongoStore } = require("connect-mongo");  // MongoDB session store for express-session (stores sessions in DB instead of memory)
const flash = require("connect-flash")         // Flash messages — temporary success/error alerts between redirects
const passport = require("passport")           // Authentication framework with pluggable strategies
const LocalStrategy = require("passport-local") // Username + password authentication strategy
const User = require("./models/user.js")       // User model (has passport-local-mongoose plugin for auth helpers)



// --- Database Connection ---
// Use Atlas URL from .env in production; fall back to local MongoDB in development.
const MONGO_URL = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";

// Connect to MongoDB when the app starts.
// .then() confirms success; .catch() logs connection errors.
main().then(() => {
    console.log("connected to DB");
}).catch(err => {
    console.log(err);

})

// Async function that establishes the Mongoose connection to MongoDB
async function main() {
    await mongoose.connect(MONGO_URL);
}

// --- Express Configuration ---
app.set("view engine", "ejs");                          // Use EJS as the templating engine
app.set("views", path.join(__dirname, "views"));          // Tell Express where to find view templates
app.use(express.urlencoded({ extended: true }));          // Parse URL-encoded form bodies (req.body)
app.use(methodOverride("_method"));                       // Override HTTP method via ?_method=PUT/DELETE query param
app.engine('ejs', ejsMate);                               // Use ejs-mate for layout support (boilerplate.ejs)
app.use(express.static(path.join(__dirname, "/public"))); // Serve static files (CSS, JS, images) from /public

// --- mongoDB Session Store Configuration ---
// Instead of storing session data in memory (default), we use MongoDB to persist sessions across server restarts and scale better.
// The same MongoDB connection URL is used for both the main app and session storage.   
const store = MongoStore.create({
    mongoUrl: MONGO_URL,                         // Use the same MongoDB connection for session storage
    crypto:{
        secret: process.env.SECRET                 // Secret for encrypting session data in the database (use env var in production!)
    },
    touchAfter: 24 * 60 * 60,                   // Only update session in DB once per day (if unchanged) to reduce overhead
});
// Log any errors that occur in the session store (e.g., DB connection issues)
store.on("error",(err)=>{
    console.log("ERROR in MONOGO SESSION STORE",err);
    
})

// --- Session Configuration ---
// Sessions store user login state on the server; a cookie with the session ID is sent to the browser.
const sessionOptions = {
    store: store,                                // Use MongoDB to store session data instead of memory
    secret: process.env.SECRET,                   // Secret used to sign the session cookie (use env var in production!)
    resave: false,                                // Don't re-save session if nothing changed
    saveUninitialized: true,                      // Save new sessions even if they haven't been modified
    cookie: {
        expires: Date.now() + 7 * 24 * 60 * 60 * 1000, // Cookie expires 7 days from now
        maxAge: 7 * 24 * 60 * 60 * 1000,               // Max cookie lifetime = 7 days (in ms)
        httpOnly : true                                  // Cookie can't be accessed via client-side JavaScript (XSS protection)
    },
};




// --- Root Route (Health Check) ---
// Simple route to verify the server is up — visit http://localhost:8080/
// app.get("/", (req, res) => {
//     res.send("Serving is running");
// });

// --- Register Session & Flash Middleware ---
app.use(session(sessionOptions));  // Enable session support for all routes
app.use(flash());                  // Enable flash messages (stored in session, shown once after redirect)

// --- Passport Authentication Setup ---
app.use(passport.initialize());                        // Initialize Passport on every request
app.use(passport.session());                           // Allow Passport to use express-session for persistent login
passport.use(new LocalStrategy(User.authenticate()))   // Use the local (username + password) strategy; authenticate() is provided by passport-local-mongoose
passport.serializeUser(User.serializeUser());           // Store user ID in session after login
passport.deserializeUser(User.deserializeUser());       // Retrieve full user object from session ID on each request


// --- Global Middleware: Make user & flash data available in all EJS templates ---
// res.locals variables are automatically accessible inside every rendered view.
app.use((req,res,next)=>{
    res.locals.currUser = req.user;              // The currently logged-in user (or undefined if guest)
    res.locals.success = req.flash("success");   // Success flash messages (e.g., "Listing Created!")
    res.locals.error = req.flash("error");       // Error flash messages (e.g., "You must be logged in!")
    next();
})

// demon user
// app.get("/demouser",async(req,res)=>{
//  let fakeUser = new User({
//     email: "student@gmail.com",
//     username: "Sigma-Student"
//  });
 // register method is provided by passport local mongoose and it takes care of hashing and salting the password and also save the user to the database
// let registeredUser = await User.register(fakeUser,"helloworld");
// res.send(registeredUser);
// })


// --- Mount Route Modules ---
app.use("/listings", listingRouter);              // All listing routes: GET/POST /listings, GET/PUT/DELETE /listings/:id
app.use("/listings/:id/reviews", reviewsRouter);  // Review routes nested under a listing: POST & DELETE reviews
app.use("/",userRouter)                           // User auth routes: /signup, /login, /logout




// --- 404 Catch-All Route ---
// In Express 5, the wildcard "*" is replaced by "*splat" syntax.
// Any request that doesn't match a defined route lands here → 404 error.
app.all("*splat", (req, res, next) => {
    next(new ExpressError(404, "Page Not Found!!!"))
})

// --- Global Error Handler ---
// Catches all errors thrown or passed via next(err) anywhere in the app.
// Renders a user-friendly error page with the status code and message.
app.use((err, req, res, next) => {
    let { statusCode = 500, message = "Something went wrong" } = err;
    res.status(statusCode).render("error.ejs", { err: { statusCode, message } });
})

// --- Start the Server ---
// Listen on port 8080 — access the app at http://localhost:8080
app.listen(8080, () => {
    console.log('app is running');

});

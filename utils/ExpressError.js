// ============================================================
// utils/ExpressError.js — Custom Error Class
// ============================================================
// Extends the built-in Error class to include an HTTP status code.
// Used throughout the app to throw meaningful errors that the
// global error handler in app.js can render with the correct
// status code and message.
//
// Usage: throw new ExpressError(404, "Page Not Found")
// ============================================================

class ExpressError extends Error{
    constructor(statusCode,message){
        super();                    // Call the parent Error constructor
        this.statusCode = statusCode; // HTTP status code (e.g., 400, 404, 500)
        this.message = message;       // Human-readable error message
    }
}

module.exports = ExpressError;
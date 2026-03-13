// ============================================================
// utils/wrapAsync.js — Async Error Wrapper
// ============================================================
// Wraps an async route handler function so that if it throws
// an error (or the Promise rejects), the error is automatically
// passed to Express’s next() → global error handler.
//
// Without this wrapper, async errors would cause unhandled
// Promise rejections and crash the server.
//
// Usage: router.get("/path", wrapAsync(async (req, res) => { ... }));
// ============================================================

module.exports = (fn)  => {
    return  (req, res, next) =>{
        fn(req, res, next).catch(next)  // If fn() rejects, catch the error and pass it to next()
    }
}
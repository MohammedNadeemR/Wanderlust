// ============================================================
// models/user.js — User Mongoose Model
// ============================================================
// Defines the user schema for authentication.
// Only the email field is defined manually — the
// passport-local-mongoose plugin automatically adds:
//   - username (String, unique)
//   - hash (hashed password)
//   - salt (random salt used for hashing)
// It also adds helper methods like:
//   - User.register(user, password)  — hash & save
//   - User.authenticate()  — for Passport strategy
//   - User.serializeUser() / deserializeUser() — for sessions
// ============================================================

const mongoose = require("mongoose");
const Schema = mongoose.Schema;
// Import passport-local-mongoose (handles both old & new export formats)
const passportLocalMongoose = require("passport-local-mongoose").default || require("passport-local-mongoose");

const userSchema = new Schema({
    email:{
        type:String,
        required:true    // Every user must have an email
    },
    favorites: [{
        type: Schema.Types.ObjectId,
        ref: "Listing"
    }]
});

// Plugin: adds username, hash, salt fields + auth methods to the schema
userSchema.plugin(passportLocalMongoose);

module.exports = mongoose.model("User",userSchema);
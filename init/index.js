// ============================================================
// init/index.js — Database Seed Script
// ============================================================
// Run this file with `node init/index.js` to populate the
// database with sample listing data from data.js.
// WARNING: This deletes ALL existing listings before inserting!
// Each seeded listing is assigned a hardcoded owner ID.
// ============================================================

const mongoose = require("mongoose");
const initData = require("./data.js");            // Sample listings data (array of listing objects)
const Listing = require("../models/listing.js");   // Listing model
const { init } = require("../models/user.js");

// MongoDB connection URL (same database as the main app)
const MONGO_URL = process.env.ATLASDB_URL || "mongodb://127.0.0.1:27017/wanderlust";

// Connect to MongoDB
main().then(()=>{
    console.log("connected to DB");
}).catch(err =>{
    console.log(err);
    
})

async function main() {
    await mongoose.connect(MONGO_URL);
}

// --- Seed Function ---
// 1. Deletes all existing listings from the database
// 2. Adds an "owner" field to each sample listing (a hardcoded User ObjectId)
// 3. Inserts all sample listings in bulk
const initDB = async () =>{
    await Listing.deleteMany({});                                                    // Clear all listings
    initData.data = initData.data.map((obj)=>({...obj, owner:"69a931ebc973edf97afd3c3f"}))  // Assign owner to each listing
    await Listing.insertMany(initData.data)                                          // Bulk insert
    console.log("data was initialized")
}

initDB();
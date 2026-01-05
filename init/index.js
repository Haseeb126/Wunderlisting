const mongoose = require("mongoose");
const { data } = require("./data.js");
const Listing = require("../Models/listing.js");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });
const dbUrl = process.env.ATLASDB_URL;

main().catch((err) => console.log(err));

async function main() {
  await mongoose.connect(dbUrl);
  console.log("Database connected");
}

const initDB = async () => {
  try {
    // Delete existing listings
    await Listing.deleteMany({});
    console.log("Existing listings deleted.");

    // Map data with owner field
    const listingsWithOwner = data.map((obj) => ({
      ...obj,
      owner: "695b72594ca1eb05725bfbdd",
    }));

    await Listing.insertMany(listingsWithOwner);
    console.log(
      `Database initialized with ${listingsWithOwner.length} sample listings.`
    );
    console.log("All listings assigned to owner ID: 695b72594ca1eb05725bfbdd");
  } catch (err) {
    console.log("Error initializing database:", err);
  }
};

initDB().then(() => {
  mongoose.connection.close();
  console.log("Database connection closed.");
});

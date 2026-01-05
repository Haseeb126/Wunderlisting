const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { isLoggedIn, isOwner, validateListing } = require("../middleware.js");
const listingController = require("../controllers/listing.js");

// Routes for listings
router
  .route("/")

  // Index: list all listings

  .get(wrapAsync(listingController.index))

  // Create: add a new listing

  .post(
    isLoggedIn,
    validateListing,
    wrapAsync(listingController.createListing)
  );

// New: render creation form
router.get("/new", isLoggedIn, listingController.renderNewForm);

router
  .route("/:id")

  // Show: single listing details

  .get(wrapAsync(listingController.showListing))

  // Update: modify an existing listing

  .put(
    isLoggedIn,
    isOwner,
    validateListing,
    wrapAsync(listingController.updateListing)
  )

  // Delete: remove a listing

  .delete(isLoggedIn, isOwner, wrapAsync(listingController.deleteListing));

// Edit: render edit form
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm)
);

// Delete: remove a listing
router;
module.exports = router;

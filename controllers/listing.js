// Controllers for listing-related routes
const Listing = require("../Models/listing");

// List all listings with average ratings and review counts
module.exports.index = async (req, res) => {
  const listings = await Listing.find({}).populate("reviews");
  listings.forEach((listing) => {
    const count = listing?.reviews?.length || 0;
    let avg = 0;
    if (count > 0) {
      avg =
        listing.reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / count;
    }
    listing.reviewCount = count;
    listing.avgRating = count > 0 ? avg : null;
  });
  res.render("listing/index", { listings });
};

// Render form to create a new listing
module.exports.renderNewForm = (req, res) => {
  res.render("listing/new");
};

// Create a new listing
module.exports.createListing = async (req, res) => {
  const newListing = new Listing(req.body.listing);
  const userId = req.user._id;
  newListing.owner = userId;
  await newListing.save();
  req.flash("success", "Successfully created a new listing!");
  res.redirect("/listings");
};

// Show details of a single listing
module.exports.showListing = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");
  const reviewCount = listing?.reviews?.length || 0;
  let avgRating = 0;
  if (reviewCount > 0) {
    avgRating =
      listing.reviews.reduce((sum, r) => sum + (r.rating || 0), 0) /
      reviewCount;
  }
  res.render("listing/show", { listing, avgRating, reviewCount });
};

// Render form to edit an existing listing
module.exports.renderEditForm = async (req, res) => {
  const { id } = req.params;
  const listing = await Listing.findById(id);
  res.render("listing/edit", { listing });
};

// Update an existing listing

module.exports.updateListing = async (req, res) => {
  const { id } = req.params;
  await Listing.findByIdAndUpdate(id, req.body.listing);
  req.flash("success", "Listing updated successfully!");
  res.redirect("/listings");
};

// Delete a listing
module.exports.deleteListing = async (req, res) => {
  const { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing deleted successfully!");
  res.redirect("/listings");
};

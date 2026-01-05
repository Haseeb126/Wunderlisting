const Listing = require("./Models/listing.js");
const { listingSchema } = require("./schema.js");
const { reviewSchema } = require("./schema.js");
const ExpressError = require("./utils/ExpressError.js");
const Review = require("./Models/review.js");

// Middleware to check if user is logged in
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    //redirect to login page
    req.session.returnTo = req.originalUrl;
    req.flash("error", "you must logged in create listing!!");
    return res.render("users/login");
  }
  next();
};

// Middleware to store returnTo URL for redirect after login
module.exports.returnTo = (req, res, next) => {
  if (req.session.returnTo) {
    res.locals.returnTo = req.session.returnTo;
  }
  next();
};

// Middleware to check if the current user is the owner of the listing
module.exports.isOwner = async (req, res, next) => {
  const { id } = req.params;
  let listing = await Listing.findById(id);
  if (listing.owner._id.toString() !== req.user._id.toString()) {
    req.flash("error", "You do not have permission to edit this listing!");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

// Listing validation middleware (Joi)
module.exports.validateListing = (req, res, next) => {
  const { error } = listingSchema.validate(req.body);
  if (error) {
    const errorMsg = error.details.map((el) => el.message).join(", ");
    req.flash("error", errorMsg);
    return res.redirect("/listings/new");
  } else {
    next();
  }
};

// Review validation middleware (Joi)
module.exports.validateReview = (req, res, next) => {
  const { error } = reviewSchema.validate(req.body);
  if (error) {
    next(
      new ExpressError(400, error.details.map((el) => el.message).join(", "))
    );
  } else {
    next();
  }
};

//Middleware to check the current user is the author of the review
module.exports.isReviewAuthor = async (req, res, next) => {
  const { id, reviewId } = req.params;
  const listing = await Listing.findById(id).populate("reviews");
  const review = listing.reviews.find(
    (rev) => rev._id.toString() === reviewId.toString()
  );
  if (!review) {
    req.flash("error", "Review not found!");
    return res.redirect(`/listings/${id}`);
  }
  if (review.author._id.toString() !== req.user._id.toString()) {
    req.flash("error", "You do not have permission to delete this review!");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

// Router-level 404 for unmatched routes
module.exports.notFound = (req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
};

// Router-level error handler (review-specific)
module.exports.errorHandler = (error, req, res, next) => {
  const { status = 500 } = error;
  if (!error.message) error.message = "Oh No, Something Went Wrong!";
  req.flash("error", error.message);
  res.status(status).redirect("/listings");
};

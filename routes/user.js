const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const passport = require("passport");
const { isLoggedIn, returnTo } = require("../middleware.js");
const userController = require("../controllers/user.js");
const review = require("../Models/review.js");

router
  .route("/signup")

  // Render signup form

  .get(userController.renderSignupForm)

  // Handle signup

  .post(wrapAsync(userController.handleSignup));

router
  .route("/login")

  // Render login form

  .get(userController.renderLoginForm)

  // Handle login

  .post(
    returnTo,
    passport.authenticate("local", {
      failureRedirect: "/login",
      failureFlash: true,
    }),
    userController.handleLogin
  );

// Handle logout
router.get("/logout", isLoggedIn, userController.handleLogout);

module.exports = router;

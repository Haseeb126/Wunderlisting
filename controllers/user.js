const User = require("../Models/user.js");

// Render signup form
module.exports.renderSignupForm = (req, res) => {
  res.render("users/signup");
};

// Handle signup
module.exports.handleSignup = async (req, res, next) => {
  const { email, username, password } = req.body;
  const user = new User({ email, username });
  const registeredUser = await User.register(user, password);

  req.login(registeredUser, (err) => {
    if (err) return next(err);
    req.flash("success", "Welcome to WunderLustt!");
    res.redirect("/listings");
  });
};

// Render login form
module.exports.renderLoginForm = (req, res) => {
  res.render("users/login");
};

// Handle login
module.exports.handleLogin = (req, res) => {
  req.flash("success", "Welcome back!");
  res.redirect(res.locals.returnTo || "/listings");
};

// Handle logout
module.exports.handleLogout = (req, res, next) => {
  req.logout((error) => {
    if (error) {
      return next(error);
    }
    req.flash("success", "Logged you out!");
    res.redirect("/listings");
  });
};

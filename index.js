const express = require("express");
const app = express();
const mongoose = require("mongoose");
const Listing = require("./Models/listing.js");
const Review = require("./Models/review.js");
const ejs = require("ejs");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const wrapAsync = require("./utils/wrapAsync.js");
const ExpressError = require("./utils/ExpressError.js");
const listingRoutes = require("./routes/listing.js");
const reviewRoutes = require("./routes/review.js");
const userRoutes = require("./routes/user.js");
const cookieParser = require("cookie-parser");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./Models/user.js");
const { data } = require("./init/data.js");
if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}
const dbUrl = process.env.ATLASDB_URL;

if (!dbUrl) {
  throw new Error(
    "Missing ATLASDB_URL. Fix your .env to: ATLASDB_URL=<mongodb connection string>"
  );
}

// Middleware Setup of sessions
const store = MongoStore.create({
  mongoUrl: dbUrl,
  touchAfter: 24 * 3600,
});

app.set("trust proxy", 1);

app.use(
  session({
    store,
    secret: process.env.SECRET || "dev-secret-change-this",
    resave: false,
    saveUninitialized: true,
    cookie: {
      secure: process.env.NODE_ENV === "production",
      expires: Date.now() + 1000 * 60 * 60 * 24 * 7, // 1 week
      maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
      httpOnly: true,
    },
  })
);
app.use(flash());
// Passport.js Configuration
app.use(passport.initialize());

app.use(passport.session());
// Use static authenticate method of model in LocalStrategy
passport.use(new LocalStrategy(User.authenticate()));
// Serialize user into the session
passport.serializeUser(User.serializeUser());
// Deserialize user from the session
passport.deserializeUser(User.deserializeUser());
app.use((req, res, next) => {
  res.locals.currUser = req.user;
  next();
});

// View Engine and Middleware Setup
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));
app.use(express.json());
app.use(methodOverride("_method"));
app.engine("ejs", ejsMate);
app.use(cookieParser());

// Database Connection
async function main() {
  await mongoose.connect(dbUrl);
}
main()
  .then((result) => {
    console.log("Connection Successfully!");
  })
  .catch((error) => console.log(error));

app.use((req, res, next) => {
  const successMsgs = req.flash("success");
  const errorMsgs = req.flash("error");
  res.locals.success = successMsgs.length > 0 ? successMsgs[0] : null;
  res.locals.error = errorMsgs.length > 0 ? errorMsgs[0] : null;
  next();
});

// Admin endpoint to reinitialize database
app.get("/admin/init", async (req, res) => {
  try {
    await Listing.deleteMany({});
    await User.deleteMany({});
    console.log("Database cleared and reinitializing...");

    // Create a sample user
    const user = new User({
      email: "demo@example.com",
      username: "demouser",
    });

    const registeredUser = await User.register(user, "password123");

    // Map data with owner field
    const listingsWithOwner = data.map((obj) => ({
      ...obj,
      owner: registeredUser._id,
    }));

    await Listing.insertMany(listingsWithOwner);
    res.send(`
      <h2>Database Reinitialized!</h2>
      <p>✓ Demo user created</p>
      <p>Username: <strong>demouser</strong></p>
      <p>Password: <strong>password123</strong></p>
      <p>✓ ${listingsWithOwner.length} sample listings created</p>
      <a href="/listings">View Listings</a>
    `);
  } catch (err) {
    res.status(500).send("Error reinitializing database: " + err.message);
  }
});

// Mount review router under /listings/:id/reviews
app.use("/listings/:id/reviews", reviewRoutes);
// Mount listing router under /listings
app.use("/listings", listingRoutes);
// Mount user router at root level
app.use("/", userRoutes);

// 404 Handler - Catch all unmatched routes
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});

//Error Handling Middleware

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const { status = 500 } = error;
  if (!error.message) error.message = "Oh No, Something Went Wrong!";
  req.flash("error", error.message);
  res.status(status).render("./error.ejs", { error });
});

const port = process.env.PORT || 8080;

if (!process.env.VERCEL) {
  const server = app.listen(port, () => {
    console.log(`Listening on port ${port}`);
  });

  server.on("error", (err) => {
    if (err && err.code === "EADDRINUSE") {
      console.error(
        `Port ${port} is already in use. Stop the other process or set PORT to a different value.`
      );
      process.exit(1);
    }
    throw err;
  });
}

module.exports = app;

const express = require('express');
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const ExpressError = require("../utils/ExpressError.js");
const { listingSchema } = require("../schema.js");
const Listing = require('../models/listing.js');
const mongoose = require('mongoose');
const { isLoggedIn, validateListing } = require("../middleware.js");//for checking logged in or not ,    Middleware to check if a user is logged in and validate listing data with Joi.
const listingControllers = require("../controllers/listings.js");  //MVC
const multer = require('multer'); //Uses Multer to handle file uploads, with files stored in Cloudinary using custom storage engine.
const { storage } = require('../cloudConfig.js');
const upload = multer({ storage });// const upload = multer({ dest: 'uploads/' });

// index route
router.route("/")
    .get(wrapAsync(listingControllers.index))
    .post(upload.single('listing[image]'),validateListing, wrapAsync(listingControllers.createListing));
 
// new route
router.get("/new", isLoggedIn, wrapAsync(listingControllers.renderNewForm));

// show, edit, update, and delete routes
router.route("/:id")
    .get(wrapAsync(listingControllers.showListing))
    .put(isLoggedIn,upload.single('listing[image]'), validateListing, wrapAsync(listingControllers.updateListing))
    .delete(isLoggedIn, wrapAsync(listingControllers.destroyListing));

// edit route
router.get("/:id/edit", isLoggedIn, wrapAsync(listingControllers.renderEditForm));

module.exports = router;


//edit route
// app.get("/listings/:id/edit", async (req, res) => {
//     const { id } = req.params;
//     if (!mongoose.Types.ObjectId.isValid(id)) {
//         return res.status(400).send("Invalid ID");
//     }
//     const listing = await Listing.findById(id);
//     if (!listing) {
//         return res.status(404).send("Listing not found");
//     }
//     res.render("listings/edit.ejs", { listing });
// })

//update route
// app.put("/listings/:id", async (req, res) => {
//     const { id } = req.params;
//     if (!mongoose.Types.ObjectId.isValid(id)) {
//         return res.status(400).send("Invalid ID");
//     }
//     await Listing.findByIdAndUpdate(id, { ...req.body.listing });
//     res.redirect("/listings"); // Correct redirect path
// }); chatgpt code is commented 

//chatgpt code with populate function 
// app.get('/listings/:id', async (req, res) => {
//     try {
//         const listing = await Listing.findById(req.params.id)
//             .populate('reviews');  // Populate reviews
//         if (!listing) {
//             return res.status(404).send("Listing not found");
//         }
//         // Render the show page with listing data
//         res.render('listings/show', { listing });
//     } catch (err) {
//         console.error(err);
//         res.status(500).send("Error fetching listing");
//     }
// });
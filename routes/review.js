const express = require('express');
const router = express.Router({mergeParams:true});
const wrapAsync = require("../utils/wrapAsync.js");
// const ExpressError = require("../utils/ExpressError.js");
// const {listingSchema,reviewSchema} = require("../schema.js");
const Listing = require('../models/listing.js');
const Review = require('../models/review.js');
const {validateReview,isLoggedIn, isReviewAuthor} = require("../middleware.js");
const reviewController = require("../controllers/reviews.js");

//create a review
router.post("/",isLoggedIn,validateReview,wrapAsync(reviewController.createReview));

//delete route for reviews
router.delete("/:reviewId",isLoggedIn,isReviewAuthor,wrapAsync(reviewController.destroyReview));

module.exports = router;

// app.post("/listings/:id/reviews",validateReview,wrapAsync(async (req,res)=>{
//     const id = req.params.id;
//     let listing = await Listing.findById(id);
//     let newReview = new Review(req.body.review);
//     listing.reviews.push(newReview);
//     await newReview.save();
//     await listing.save();
//     res.redirect(`/listings/${id}`);
//     console.log(req.body); //debugging
// }
// ));
// //delete route for reviews
// app.delete("/listings/:id/reviews/:reviewId",wrapAsync(async (req,res)=>
//     {
//         const {id,reviewId} = req.params;
//         await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});
//         await Review.findByIdAndDelete(reviewId);
//         res.redirect(`/listings/${id}`);
//         console.log("review deleted");
//     }
// ));
const Listing = require("../models/listing");
const Review = require("../models/review");

module.exports.createReview = async (req,res)=>{
    const id = req.params.id;
    let listing = await Listing.findById(id);// await pauses the exection of the function until the Promise is resolved.
    let newReview = new Review(req.body.review);
    newReview.author = req.user.id;
    console.log(newReview);
    listing.reviews.push(newReview);
    await newReview.save();
    await listing.save();
    req.flash("success","Successfully made a new review!");
    res.redirect(`/listings/${id}`);
    console.log(req.body); //debugging
}

module.exports.destroyReview = async (req,res)=>
    {
        const {id,reviewId} = req.params;
        await Listing.findByIdAndUpdate(id,{$pull:{reviews:reviewId}});//$pull is a MongoDB operator that removes a specific value from an array.
        await Review.findByIdAndDelete(reviewId);
        req.flash("success","Successfully deleted review!");
        res.redirect(`/listings/${id}`);
        console.log("review deleted");
    }
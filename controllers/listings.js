  const Listing = require("../models/listing");
const mongoose = require("mongoose");
// const mbxTilesets = require('@mapbox/mapbox-sdk/services/tilesets');
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapboxToken = process.env.MAPBOX_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapboxToken });//Mapbox Geocoding: Converts address (location) into coordinates.

module.exports.index = async (req,res)=>{
    const alllistings = await Listing.find({});
    res.render("listings/index.ejs",{alllistings})
}//for getting all the listings

module.exports.renderNewForm = async (req,res)=>{
    res.render("listings/new.ejs");
}

module.exports.showListing = async (req,res)=>{
    const id = req.params.id;
    let listing = await Listing.findById(id).populate({path:"reviews",populate : {path:"author"}})
    .populate('owner');
    if (!listing) {
        req.flash("error", "Cannot find that listing!");
        return res.redirect("/listings");
    }
    res.render("listings/show.ejs",{listing});
}

module.exports.createListing = async (req, res, next) => {
    try {
      //The response object will have the geocoded location.(latitude and longitude)
      let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 2
      }).send();
  
      const coordinates = response.body.features[0].geometry.coordinates;

      // const coordinates = response.body.features[0].geometry;
      //req.file comes from multer, which processes file uploads and values are set by CloudinaryStorage
      let url = req.file.path;
      let filename = req.file.filename;
  
      let listing = req.body.listing;
      const newListing = new Listing(listing); // Create a new instance of the Listing model
  
      newListing.owner = req.user._id;
      newListing.image = { url, filename };
      newListing.geometry = {
        type: "Point", // Explicitly set geometry type
        coordinates: coordinates
      };
  
      let savedListing = await newListing.save();
      console.log(savedListing);
  
      req.flash("success", "Successfully made a new listing!");
      res.redirect("/listings");
    } catch (err) {
      console.error(err);
      req.flash("error", "Failed to create a new listing.");
      res.redirect("/listings/new");
    }
  };
  
module.exports.renderEditForm = async (req,res)=>{
    const id = req.params.id;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash("error","No listing found");
        return res.redirect("/listings");
    }
    // change the resolution
    let originalImageUrl=listing.image.url;
    originalImageUrl=originalImageUrl.replace("/upload","/upload/h_300,w_250");//Cloudinary allows you to change image resolution on the fly via the URL.
    //This line rewrites the URL from:
    // https://res.cloudinary.com/demo/image/upload/v12345/myimage.jpg
    // to:
    // https://res.cloudinary.com/demo/image/upload/h_300,w_250/v12345/myimage.jpg


    res.render("listings/edit.ejs",{listing});
}

module.exports.updateListing = async (req,res)=>{
    const id = req.params.id;
    let listing = await Listing.findByIdAndUpdate(id,{...req.body.listing}); //js object 

    if( typeof req.file !== undefined){
        let url = req.file.path;
        let filename = req.file.filename;
        listing.image = {url,filename};
        await listing.save();
    }
    req.flash("success","Successfully updated listing!");
    res.redirect("/listings"); // Correct
}

module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
        return res.status(400).send("Invalid ID");
        }
        let dellisting = await Listing.findByIdAndDelete(id);
        res.redirect("/listings");
        req.flash("success", "Successfully deleted listing");
        console.log(dellisting);
        }
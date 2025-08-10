const mongoose = require('mongoose');
const initData = require('./data.js');
const Listing = require('../models/listing.js')
main().then(() => {console.log("connected to db")})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/airbnb');
}

const initDB = async ()=>{
    await Listing.deleteMany({});//for deleting before data
    initData.data = initData.data.map((obj)=> ({
        ...obj,
        owner: "677394782ffd3f58a5d8e205" //
    }))
    await Listing.insertMany(initData.data);
    console.log("data initilaized");
}
initDB();//calling function
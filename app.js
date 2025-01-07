require('dotenv').config();
const express = require('express');
const app = express();
const mongoose = require('mongoose');
// const Listing = require('./models/listing.js'); // see . and .. 
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require("./utils/ExpressError.js");
const listingRouter = require('./routes/listing.js'); //routes for listings
const reviewRouter = require('./routes/review.js'); //routes for reviews
const userRouter = require('./routes/user.js'); //routes for user
const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');

app.set("view engine","ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({extended:true}))
app.use(methodOverride("_method"));
app.engine("ejs",ejsMate);
app.use(express.static(path.join(__dirname,"/public")));
const dbUrl = process.env.ATLASDB_URL;

main().then(() => {console.log("connected to db")})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect(dbUrl);
}

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600
});

store.on("error",function(e){
    console.log("session store error",e);
})

const sessionOptions = {
    store,
    secret: process.env.SECRET,
    resave: false,
    saveUninitialized: true,
    cookie : {
        expires: Date.now() + 1000 * 60 * 60 * 24 * 7,
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true,
        },
}

// app.get('/',(req,res)=>{
//     res.send('Hello World!');
// })

app.use(session(sessionOptions));
app.use(flash());
app.use(passport.initialize());
app.use(passport.session()); //identify the user and store the user in the session
passport.use(new LocalStrategy(User.authenticate()));
passport.serializeUser(User.serializeUser()); //how to store a user in the session
passport.deserializeUser(User.deserializeUser()); //how to unstore a user from the session

app.use((req,res,next)=>{
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;
    next();
});

app.use("/listings",listingRouter); //routes for listings
app.use("/listings/:id/reviews",reviewRouter); //routes for reviews
app.use("/",userRouter); //routes for user

app.all("*",(req,res,next)=>{
    next(new ExpressError(404,"Page Not Found"));
})
app.use((err,req,res,next)=>{
    let {statusCode=500,message="something went wrong"} = err;
    res.status(statusCode).render("listings/error.ejs",{message});
    // res.status(statusCode).send(message);
})
app.listen(9090,()=>{
    console.log('server is running on port 9090');
})


// app.get('/fakeUser',async(req,res)=>{
//     let user = new User({
//         email:"sharvan@gmail.com",
//         username:"sharvan"
//     });
//     let newUser = await User.register(user,"123456");
//     res.send(newUser);
//     });


if(process.env.NODE_ENV!="production")
{
    require('dotenv').config();
}
const express = require('express');
const app = express();
const mongoose = require('mongoose');// const Listing = require('./models/listing.js'); // see . and .. 
const path = require('path');
const methodOverride = require('method-override');
const ejsMate = require('ejs-mate');
const ExpressError = require("./utils/ExpressError.js");
const listingRouter = require('./routes/listing.js'); //routes for listings
const reviewRouter = require('./routes/review.js'); //routes for reviews
const userRouter = require('./routes/user.js'); //routes for user
const session = require('express-session');// acts as middle ware
const MongoStore = require('connect-mongo');//used to store session data in MongoDB
const flash = require('connect-flash');
const passport = require('passport');
const LocalStrategy = require('passport-local');
const User = require('./models/user.js');
// const {listingSchema}=require("schema.js");

app.set("view engine","ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({extended:true}))//encode the url
app.use(methodOverride("_method"));//add the method override functionality

app.engine("ejs",ejsMate);//is used to tell Express to use ejs-mate as the engine for ".ejs" files instead of the default EJS renderer.
app.use(express.static(path.join(__dirname,"/public")));//This is a built-in middleware that tells Express:“Any file inside this folder is available publicly in the browser.”
// const dbUrl = process.env.ATLASDB_URL;// see it in .env file
const dbUrl = process.env.DB_URL;

main().then(() => {console.log("connected to db")})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect(dbUrl);
}

const store = MongoStore.create({
    mongoUrl: dbUrl,
    crypto: {// used to encrypt the session data
        secret: process.env.SECRET,
    },
    touchAfter: 24 * 3600// time in seconds, this is used to update the session data only after 24 hours(even if the user refreshes the page a lot.)
});

store.on("error",function(e){
    console.log("session store error",e);
})// This is used to handle the error in the session store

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
//is a configuration object used with express-session to control how sessions are stored and managed in your Express.js application.

// app.get('/',(req,res)=>{
//     res.send('Hello World!');
// })

app.use(session(sessionOptions));//is telling your Express app to enable session support using the configuration you defined earlier in sessionOptions
//🔍 What does this do? It uses the express-session middleware to:Create sessions for users when they visit your app.Store session data (like user info after login).Manage cookies for session tracking.Use your MongoStore to save sessions in MongoDB.
//🧱 Breakdown of What Happens:User sends a request → Express checks if they already have a session cookie.If not → A new session is created and a cookie is sent to the user.If yes → The session is restored from MongoDB using the session ID in the cookie.Session data is available via req.session.
app.use(flash());
app.use(passport.initialize());//It sets up Passport’s core functionality so it can begin handling authentication (e.g., login, logout).
app.use(passport.session()); //identify the user and store the user in the session
passport.use(new LocalStrategy(User.authenticate()));// used to authenticate the user using the local strategy, which is based on username and password.
passport.serializeUser(User.serializeUser()); //how to store a user in the session
passport.deserializeUser(User.deserializeUser()); //how to unstore a user from the session



app.use((req,res,next)=>{
    //locals is used to store the data which can be used in the views(all ejs)
    res.locals.success = req.flash("success");
    res.locals.error = req.flash("error");
    res.locals.currUser = req.user;  // it is passed to navbar.ejs file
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


const express = require('express');
const router = express.Router();
const User = require('../models/user.js');
const passport = require('passport');
const {saveRedirectUrl} = require('../middleware.js');
const wrapAsync = require('../utils/wrapAsync.js');
const userController = require('../controllers/users.js');

router.get('/signup',wrapAsync(userController.renderSignupForm));

router.post('/signup',wrapAsync(userController.signup))

router.get('/login',wrapAsync(userController.renderLoginForm));

router.post('/login',saveRedirectUrl,passport.authenticate('local',{failureFlash:true,failureRedirect:'/login'}),wrapAsync(userController.login));

router.get('/logout', wrapAsync(userController.logout));

module.exports = router;
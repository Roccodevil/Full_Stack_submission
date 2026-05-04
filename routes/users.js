const express = require('express');
const passport = require('passport');
const User = require('../models/user');
const router = express.Router();

router.get('/register', (req, res) => {
  res.render('register');
});

router.post('/register', async (req, res) => {
  try {
    const { username, password, fullName, country, dietaryPreference } = req.body;
    const user = new User({ username, password, fullName, country, dietaryPreference });
    await user.save();
    req.login(user, err => {
      // ignore auto-login errors, just redirect
      res.redirect('/recipes');
    });
  } catch (err) {
    console.error(err);
    res.redirect('/register');
  }
});

router.get('/login', (req, res) => {
  res.render('login');
});

router.post('/login', passport.authenticate('local', { failureRedirect: '/login' }), (req, res) => {
  res.redirect('/recipes');
});

router.get('/logout', (req, res, next) => {
  req.logout(function(err) {
    if (err) return next(err);
    res.redirect('/login');
  });
});

module.exports = router;

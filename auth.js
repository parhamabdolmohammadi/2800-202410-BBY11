/*

sso Implementation using passport-google-oauth2 library
   * @author  "Google Cloud console"
   * @see "https://console.cloud.google.com/apis/credentials/oauthclient/939315208905-mip1pa8mdl5faa7mept4d3u0hue8oodn.apps.googleusercontent.com?project=bby11-423421"
   */




const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth2').Strategy;

const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
const  GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;

// Google login is optional: without credentials the app still runs, just without SSO.
const googleEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

if (googleEnabled) {
  passport.use(new GoogleStrategy({
    clientID: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    callbackURL: process.env.GOOGLE_CALLBACK_URL || `http://localhost:${process.env.PORT || 3000}/google/callback`,
    passReqToCallback: true,
  },
  function(request, accessToken, refreshToken, profile, done) {
    return done(null, profile);
  }));
} else {
  console.warn('Google login disabled: set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in .env to enable it.');
}

module.exports = { googleEnabled };

passport.serializeUser(function(user, done) {
  done(null, user);
});

passport.deserializeUser(function(user, done) {
  done(null, user);
});









/* dashboard-secrets.example.js: TEMPLATE
   Copy it to dashboard-secrets.js and fill in the values. dashboard-secrets.js is never committed to GitHub (.gitignore).
   Anything left empty simply does not show. */
var SECRETS = {
  // Shared iCloud album: Photos > the album > Sharing > "Public Website". Format https://photos.icloud.com/shared/album/...
  ICLOUD_ALBUM_URL: "",
  // TomTom key (developer.tomtom.com > Dashboard > Keys), for the commute time
  TOMTOM_KEY: "",
  // Gemini key (aistudio.google.com/apikey), for chatting in Telegram. Empty = no AI
  GEMINI_KEY: ""
};

/* dashboard-secrets.example.js: ΠΡΟΤΥΠΟ
   Αντίγραψέ το ως dashboard-secrets.js και συμπλήρωσε τις τιμές. Το dashboard-secrets.js δεν ανεβαίνει ποτέ στο GitHub (.gitignore).
   Ό,τι μείνει κενό απλώς δεν εμφανίζεται.

   TEMPLATE. Copy it as dashboard-secrets.js and fill in the values. dashboard-secrets.js is never uploaded to GitHub (.gitignore).
   Anything left empty simply does not appear. */
var SECRETS = {
  // Κοινόχρηστο album iCloud: Φωτογραφίες > το album > Κοινή χρήση > "Δημόσιο link". Μορφή https://photos.icloud.com/shared/album/...
  // Shared iCloud album: Photos > the album > Share > "Public link"
  ICLOUD_ALBUM_URL: "",
  // Κλειδί TomTom (developer.tomtom.com > Dashboard > Keys), για τον χρόνο διαδρομής | TomTom key, for the commute time
  TOMTOM_KEY: "",
  // Κλειδί Gemini (aistudio.google.com/apikey), για συνομιλία στο Telegram. Κενό = χωρίς AI | Gemini key, for chat in Telegram. Empty = no AI
  GEMINI_KEY: ""
};

const multer = require("multer");
const path = require("path");
const crypto = require("crypto");

// Setup Disk Storage for Multer
// Setup of folder name
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "./public/images/uploads");
  },

  // Setup of file name
  filename: function (req, file, cb) {
    crypto.randomBytes(12, function (err, name) {
      const fn = name.toString("hex") + path.extname(file.originalname);
      cb(null, fn);
    });
  },
});

// export upload variable to be used in other files
const upload = multer({ storage: storage });
module.exports = upload;

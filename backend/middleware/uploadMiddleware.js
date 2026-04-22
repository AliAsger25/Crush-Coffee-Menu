const multer = require('multer');

// Use memory storage to avoid saving files to disk before uploading to Cloudinary
const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter(req, file, cb) {
    if (!file.originalname.match(/\.(jpg|jpeg|png|webp)$/)) {
      return cb(new Error('Please upload an image (jpg, jpeg, png, webp)'));
    }
    cb(undefined, true);
  },
});

module.exports = upload;

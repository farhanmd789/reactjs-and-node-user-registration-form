const multer = require('multer');
const path = require('path');
const fs = require('fs');
const {
  ALLOWED_IMAGE_TYPES,
  MAX_FILE_SIZE_BYTES,
  MAX_FILE_SIZE_MB,
} = require('../constants/formOptions');

const uploadDir = path.resolve(__dirname, '../../uploads');
fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, uploadDir);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    const safeName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;
    cb(null, safeName);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!ALLOWED_IMAGE_TYPES.includes(file.mimetype)) {
    const err = new Error('Profile picture must be a JPG, PNG, or WEBP image.');
    err.code = 'INVALID_FILE_TYPE';
    return cb(err, false);
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
  },
});

function handleProfilePictureUpload(req, res, next) {
  upload.single('profilePicture')(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        message: 'Validation failed',
        errors: {
          profilePicture: `Profile picture must be ${MAX_FILE_SIZE_MB}MB or smaller.`,
        },
      });
    }

    return res.status(400).json({
      message: 'Validation failed',
      errors: {
        profilePicture: err.message || 'Invalid profile picture upload.',
      },
    });
  });
}

module.exports = {
  handleProfilePictureUpload,
  uploadDir,
};

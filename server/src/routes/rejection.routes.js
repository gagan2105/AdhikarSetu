const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const rejectionController = require('../controllers/rejection.controller');
const { requireAuthOrGuest } = require('../middleware/auth.middleware');
const { llmRateLimiter } = require('../middleware/rateLimit.middleware');

// Configure temporary upload folder
const uploadDir = path.join(__dirname, '../../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const filetypes = /jpeg|jpg|png|webp/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images (jpg, jpeg, png, webp) are allowed for OCR'));
  }
});

// All endpoints require standard user auth or guest session
router.use(requireAuthOrGuest);

// Handles both JSON payloads (originalText) and multipart photo uploads
router.post(
  '/explain',
  llmRateLimiter,
  (req, res, next) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ success: false, message: err.message });
      }
      next();
    });
  },
  rejectionController.explain
);

router.get('/history', rejectionController.getHistory);

module.exports = router;

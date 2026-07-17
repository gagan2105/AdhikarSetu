const fs = require('fs');
const RejectionNotice = require('../models/RejectionNotice');
const { performOCR } = require('../services/ocr.service');
const { explainRejection } = require('../services/rejectionExplain.service');
const ApiError = require('../utils/ApiError');
const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Explain a rejection notice and draft an appeal letter.
 * Accepts copy-pasted text (originalText) or an uploaded photo file.
 */
const explain = asyncHandler(async (req, res) => {
  const user = req.user;
  let noticeText = '';
  let inputMethod = 'typed';

  // 1. Check if a photo notice was uploaded
  if (req.file) {
    inputMethod = 'upload';
    try {
      // Run OCR pipeline (Sharp preprocessing + Tesseract)
      noticeText = await performOCR(req.file.path);
      
      // Clean up uploaded file from local disk after extraction
      fs.unlink(req.file.path, (err) => {
        if (err) console.error(`Error deleting temp file: ${err.message}`);
      });

      if (!noticeText || noticeText.trim().length === 0) {
        throw new ApiError(400, 'OCR failed to extract any readable text from the uploaded photo. Please verify image quality.');
      }
    } catch (ocrError) {
      // Clean up temp file
      if (fs.existsSync(req.file.path)) {
        fs.unlinkSync(req.file.path);
      }
      throw new ApiError(400, `OCR processing failed: ${ocrError.message}`);
    }
  } else {
    // 2. Otherwise expect text in request body
    const { originalText, isVoice } = req.body;
    if (!originalText) {
      throw new ApiError(400, 'Please provide rejection notice text or upload a photo of the notice');
    }
    noticeText = originalText;
    inputMethod = isVoice ? 'voice' : 'typed';
  }

  // 3. Request explanation + appeal draft from Claude Service
  const explanation = await explainRejection(noticeText);

  // 4. Save to database
  const rejectionData = {
    originalText: noticeText,
    inputMethod,
    plainReason: explanation.plain_reason,
    nextStep: explanation.next_step,
    appealLetterDraft: explanation.appeal_letter,
    schemeGuess: explanation.scheme_guess
  };

  if (user.isGuest) {
    rejectionData.guestId = user.guestId;
  } else {
    rejectionData.userId = user._id;
  }

  const savedNotice = await RejectionNotice.create(rejectionData);

  res.status(200).json(
    new ApiResponse(200, savedNotice, 'Notice explained and appeal drafted successfully')
  );
});

/**
 * Retrieve past explained notices for the user/guest session
 */
const getHistory = asyncHandler(async (req, res) => {
  const user = req.user;
  const filter = {};

  if (user.isGuest) {
    filter.guestId = user.guestId;
  } else {
    filter.userId = user._id;
  }

  const history = await RejectionNotice.find(filter)
    .sort({ createdAt: -1 })
    .limit(30);

  res.status(200).json(
    new ApiResponse(200, history, 'Rejection explanation history retrieved successfully')
  );
});

module.exports = {
  explain,
  getHistory
};

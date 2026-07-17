const sharp = require('sharp');
const Tesseract = require('tesseract.js');
const fs = require('fs');
const pino = require('pino');

const logger = pino({
  transport: process.env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined
});

/**
 * Preprocess an image buffer using Sharp and extract text using Tesseract.js.
 *
 * @param {string} filePath - Path to the uploaded image file
 * @returns {Promise<string>} Extracted text
 */
async function performOCR(filePath) {
  try {
    logger.info(`Starting OCR on file: ${filePath}`);

    // Read the file buffer
    const fileBuffer = fs.readFileSync(filePath);

    // Preprocess the image using sharp: convert to grayscale, resize for clarity, increase contrast
    const processedBuffer = await sharp(fileBuffer)
      .resize({ width: 1600 }) // Upscale to improve OCR accuracy
      .greyscale() // Grayscale
      .normalize() // Enhances contrast
      .toBuffer();

    // Perform OCR using Tesseract.js
    const result = await Tesseract.recognize(processedBuffer, 'eng', {
      logger: m => logger.debug(`Tesseract: ${m.status} - ${(m.progress * 100).toFixed(1)}%`)
    });

    const text = result.data.text;
    logger.info(`OCR completed successfully. Extracted ${text.length} characters.`);
    return text.trim();

  } catch (error) {
    logger.error(`OCR processing failed: ${error.message}`);
    throw new Error(`Failed to extract text from image: ${error.message}`);
  }
}

module.exports = {
  performOCR
};

const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Scheme = require('../src/models/Scheme');
const seedData = require('../src/data/seedSchemes.json');
const pino = require('pino');

const logger = pino({
  transport: process.env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined
});

const seedSchemes = async () => {
  try {
    // Connect to database
    await connectDB();

    logger.info(`Starting seeding of ${seedData.length} schemes...`);

    let upsertCount = 0;
    for (const scheme of seedData) {
      await Scheme.findOneAndUpdate(
        { schemeId: scheme.schemeId },
        scheme,
        { upsert: true, new: true }
      );
      upsertCount++;
    }

    logger.info(`✅ Successfully seeded/updated ${upsertCount} schemes`);
    process.exit(0);
  } catch (error) {
    logger.error(`❌ Seeding failed: ${error.message}`);
    process.exit(1);
  }
};

seedSchemes();

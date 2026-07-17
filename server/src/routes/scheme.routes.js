const express = require('express');
const router = express.Router();
const schemeController = require('../controllers/scheme.controller');

router.get('/', schemeController.getSchemes);
router.get('/:schemeId', schemeController.getSchemeById);

module.exports = router;

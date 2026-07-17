const express = require('express');
const router = express.Router();
const adminController = require('../controllers/admin.controller');
const { requireUser } = require('../middleware/auth.middleware');
const { requireRole } = require('../middleware/role.middleware');

// Protect all routes with authentication and admin role requirement
router.use(requireUser);
router.use(requireRole('admin'));

router.post('/schemes', adminController.createScheme);
router.put('/schemes/:schemeId', adminController.updateScheme);
router.delete('/schemes/:schemeId', adminController.deleteScheme);

module.exports = router;

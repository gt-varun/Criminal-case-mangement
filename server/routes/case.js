const express = require('express');
const router = express.Router();
const { 
  createCase, 
  getCases, 
  getCase, 
  updateCase, 
  deleteCase,
  uploadFiles
} = require('../controllers/caseController');
const upload = require('../middleware/upload');

// All routes are public for testing purposes
// Base route is /api/cases
router.route('/')
  .get(getCases)
  .post(upload.any(), createCase);

router.route('/:id')
  .get(getCase)
  .put(upload.any(), updateCase)
  .delete(deleteCase);

router.route('/:id/upload')
  .post(upload.any(), uploadFiles);

// Export the router
module.exports = router; 
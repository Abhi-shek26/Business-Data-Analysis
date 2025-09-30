const express = require('express');
const router = express.Router();
const multer = require('multer');
const analysisController = require('../controllers/analysis.controller');

const upload = multer({ dest: 'uploads/' });

// Route to handle file uploads and start analysis
router.post('/analyze', upload.array('files'), analysisController.uploadAndAnalyze);

// Route to get the result of an analysis job
router.get('/result/:jobId', analysisController.getResult);

module.exports = router;

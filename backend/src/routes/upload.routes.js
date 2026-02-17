const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/upload.controller');

// Routes pour les uploads
router.post('/upload', uploadController.uploadFile);
router.post('/merge', uploadController.mergeFiles);
router.get('/files', uploadController.getUploadedFiles);  // ← DOIT ÊTRE ICI !
router.delete('/files/:filename', uploadController.deleteFile);

module.exports = router;
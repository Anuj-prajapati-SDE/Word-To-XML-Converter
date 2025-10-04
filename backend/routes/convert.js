const express = require('express');
const router = express.Router();
const upload = require('../utils/upload');
const { validateFileUpload } = require('../middleware/validation');
const { convertDocument, downloadXml, getConversionStatus } = require('../controllers/convertController');

// POST /api/convert - Convert Word document to XML
router.post('/', upload.single('document'), validateFileUpload, convertDocument);

// GET /api/convert/:conversionId/status - Get conversion status
router.get('/:conversionId/status', getConversionStatus);

module.exports = router;
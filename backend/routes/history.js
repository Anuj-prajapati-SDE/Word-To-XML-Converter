const express = require('express');
const router = express.Router();
const { getConversionHistory, getConversionStats, deleteConversion } = require('../controllers/historyController');
const { downloadXml } = require('../controllers/convertController');

// GET /api/history - Get conversion history with pagination
router.get('/', getConversionHistory);

// GET /api/history/stats - Get conversion statistics
router.get('/stats', getConversionStats);

// DELETE /api/history/:conversionId - Delete a conversion record
router.delete('/:conversionId', deleteConversion);

// GET /api/download/:conversionId - Download XML file
router.get('/download/:conversionId', downloadXml);

module.exports = router;
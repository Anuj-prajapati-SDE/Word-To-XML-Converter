const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs').promises;
const Conversion = require('../models/Conversion');
const WordToXmlConverter = require('../utils/WordToXmlConverter');

const convertDocument = async (req, res) => {
  const startTime = Date.now();
  let conversionRecord = null;

  try {
    console.log('Convert request received');
    console.log('File info:', req.file ? {
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    } : 'No file');

    // Create conversion record
    const conversionId = uuidv4();
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';
    const userAgent = req.get('User-Agent') || 'unknown';

    conversionRecord = new Conversion({
      id: conversionId,
      originalFileName: req.file.originalname,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      status: 'processing',
      clientIP,
      userAgent
    });

    await conversionRecord.save();

    // Initialize converter
    const converter = new WordToXmlConverter();

    // Convert document
    const result = await converter.convertToXml(req.file.buffer);

    // Generate XML filename
    const originalName = path.parse(req.file.originalname).name;
    const xmlFileName = `${originalName}_${conversionId}.xml`;

    // Ensure downloads directory exists
    const downloadDir = path.join(__dirname, '../downloads');
    await fs.mkdir(downloadDir, { recursive: true });

    // Save XML file
    const xmlFilePath = await converter.saveXmlFile(
      result.xml,
      xmlFileName,
      downloadDir
    );

    // Calculate processing time
    const processingTime = Date.now() - startTime;

    // Update conversion record
    conversionRecord.status = 'completed';
    conversionRecord.xmlContent = result.xml;
    conversionRecord.xmlFileName = xmlFileName;
    conversionRecord.downloadPath = xmlFilePath;
    conversionRecord.metadata = result.metadata;
    conversionRecord.processingTime = processingTime;

    await conversionRecord.save();

    // Send response
    res.status(200).json({
      success: true,
      message: 'Document converted successfully',
      data: {
        conversionId,
        originalFileName: req.file.originalname,
        xmlFileName,
        downloadUrl: `/api/download/${conversionId}`,
        metadata: result.metadata,
        warnings: result.warnings,
        processingTime,
        xmlPreview: result.xml.substring(0, 1000) + (result.xml.length > 1000 ? '...' : '')
      }
    });

  } catch (error) {
    console.error('Conversion error:', error);

    // Update conversion record with error
    if (conversionRecord) {
      conversionRecord.status = 'failed';
      conversionRecord.errorMessage = error.message;
      conversionRecord.processingTime = Date.now() - startTime;
      await conversionRecord.save();
    }

    res.status(500).json({
      success: false,
      message: 'Document conversion failed',
      error: error.message,
      conversionId: conversionRecord?.id
    });
  }
};

const downloadXml = async (req, res) => {
  try {
    const { conversionId } = req.params;

    // Find conversion record
    const conversion = await Conversion.findOne({ id: conversionId });

    if (!conversion) {
      return res.status(404).json({
        success: false,
        message: 'Conversion not found'
      });
    }

    if (conversion.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Conversion not completed yet',
        status: conversion.status
      });
    }

    // Check if file exists
    if (!conversion.downloadPath) {
      return res.status(404).json({
        success: false,
        message: 'XML file not found'
      });
    }

    // Send file
    res.setHeader('Content-Type', 'application/xml');
    res.setHeader('Content-Disposition', `attachment; filename="${conversion.xmlFileName}"`);
    res.sendFile(path.resolve(conversion.downloadPath));

  } catch (error) {
    console.error('Download error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to download file',
      error: error.message
    });
  }
};

const getConversionStatus = async (req, res) => {
  try {
    const { conversionId } = req.params;

    const conversion = await Conversion.findOne({ id: conversionId });

    if (!conversion) {
      return res.status(404).json({
        success: false,
        message: 'Conversion not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {
        id: conversion.id,
        status: conversion.status,
        originalFileName: conversion.originalFileName,
        xmlFileName: conversion.xmlFileName,
        metadata: conversion.metadata,
        processingTime: conversion.processingTime,
        createdAt: conversion.createdAt,
        downloadUrl: conversion.status === 'completed' ? `/api/download/${conversion.id}` : null,
        errorMessage: conversion.errorMessage
      }
    });

  } catch (error) {
    console.error('Status check error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to get conversion status',
      error: error.message
    });
  }
};

module.exports = {
  convertDocument,
  downloadXml,
  getConversionStatus
};
const Conversion = require('../models/Conversion');

const getConversionHistory = async (req, res) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';

    // Build query
    const query = { clientIP };
    if (status && ['processing', 'completed', 'failed'].includes(status)) {
      query.status = status;
    }

    // Execute query with pagination
    const conversions = await Conversion.find(query)
      .select('-xmlContent -clientIP -userAgent') // Exclude sensitive/large fields
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    // Get total count for pagination
    const total = await Conversion.countDocuments(query);

    // Add download URLs for completed conversions
    const conversionsWithUrls = conversions.map(conversion => ({
      ...conversion,
      downloadUrl: conversion.status === 'completed' 
        ? `/api/download/${conversion.id}` 
        : null
    }));

    res.status(200).json({
      success: true,
      data: {
        conversions: conversionsWithUrls,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(total / limit),
          totalItems: total,
          itemsPerPage: parseInt(limit),
          hasNextPage: page < Math.ceil(total / limit),
          hasPrevPage: page > 1
        }
      }
    });

  } catch (error) {
    console.error('History retrieval error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve conversion history',
      error: error.message
    });
  }
};

const getConversionStats = async (req, res) => {
  try {
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';

    // Get stats for this IP
    const stats = await Conversion.aggregate([
      { $match: { clientIP } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalSize: { $sum: '$fileSize' },
          avgProcessingTime: { $avg: '$processingTime' }
        }
      }
    ]);

    // Get recent activity (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentActivity = await Conversion.aggregate([
      { 
        $match: { 
          clientIP,
          createdAt: { $gte: sevenDaysAgo }
        }
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    // Format stats
    const formattedStats = {
      total: 0,
      completed: 0,
      failed: 0,
      processing: 0,
      totalSizeProcessed: 0,
      averageProcessingTime: 0
    };

    stats.forEach(stat => {
      formattedStats.total += stat.count;
      formattedStats[stat._id] = stat.count;
      formattedStats.totalSizeProcessed += stat.totalSize || 0;
      if (stat._id === 'completed' && stat.avgProcessingTime) {
        formattedStats.averageProcessingTime = Math.round(stat.avgProcessingTime);
      }
    });

    res.status(200).json({
      success: true,
      data: {
        stats: formattedStats,
        recentActivity
      }
    });

  } catch (error) {
    console.error('Stats retrieval error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve conversion statistics',
      error: error.message
    });
  }
};

const deleteConversion = async (req, res) => {
  try {
    const { conversionId } = req.params;
    const clientIP = req.ip || req.connection.remoteAddress || 'unknown';

    // Find and delete conversion (only if it belongs to this IP)
    const conversion = await Conversion.findOneAndDelete({
      id: conversionId,
      clientIP
    });

    if (!conversion) {
      return res.status(404).json({
        success: false,
        message: 'Conversion not found or access denied'
      });
    }

    // TODO: Delete the XML file from filesystem if needed
    // This could be implemented as a cleanup job

    res.status(200).json({
      success: true,
      message: 'Conversion deleted successfully'
    });

  } catch (error) {
    console.error('Delete error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete conversion',
      error: error.message
    });
  }
};

module.exports = {
  getConversionHistory,
  getConversionStats,
  deleteConversion
};
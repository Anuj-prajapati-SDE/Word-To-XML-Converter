const mongoose = require('mongoose');

const conversionSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
    unique: true
  },
  originalFileName: {
    type: String,
    required: true
  },
  fileSize: {
    type: Number,
    required: true
  },
  mimeType: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['processing', 'completed', 'failed'],
    default: 'processing'
  },
  xmlContent: {
    type: String,
    default: null
  },
  xmlFileName: {
    type: String,
    default: null
  },
  downloadPath: {
    type: String,
    default: null
  },
  errorMessage: {
    type: String,
    default: null
  },
  metadata: {
    wordCount: { type: Number, default: 0 },
    paragraphCount: { type: Number, default: 0 },
    headingCount: { type: Number, default: 0 },
    listCount: { type: Number, default: 0 },
    tableCount: { type: Number, default: 0 },
    imageCount: { type: Number, default: 0 }
  },
  clientIP: {
    type: String,
    required: true
  },
  userAgent: {
    type: String,
    default: null
  },
  processingTime: {
    type: Number, // in milliseconds
    default: null
  }
}, {
  timestamps: true
});

// Index for faster queries
conversionSchema.index({ createdAt: -1 });
conversionSchema.index({ clientIP: 1 });
conversionSchema.index({ status: 1 });

// Virtual for download URL
conversionSchema.virtual('downloadUrl').get(function() {
  if (this.downloadPath) {
    return `/downloads/${this.xmlFileName}`;
  }
  return null;
});

// Ensure virtual fields are serialized
conversionSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Conversion', conversionSchema);
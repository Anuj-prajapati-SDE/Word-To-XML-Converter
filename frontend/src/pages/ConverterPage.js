import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { 
  FileText, 
  Download, 
  Eye, 
  Copy, 
  CheckCircle,
  AlertTriangle,
  Clock,
  ArrowRight
} from 'lucide-react';

import FileUpload from '../components/FileUpload';
import { conversionAPI } from '../services/api';
import { formatFileSize, formatDuration, downloadFile, copyToClipboard } from '../utils/helpers';

const ConverterPage = () => {
  const navigate = useNavigate();
  const [selectedFile, setSelectedFile] = useState(null);
  const [isConverting, setIsConverting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [conversionResult, setConversionResult] = useState(null);
  const [showXmlPreview, setShowXmlPreview] = useState(false);

  const handleFileSelect = (file) => {
    setSelectedFile(file);
    setConversionResult(null);
  };

  const handleFileRemove = () => {
    setSelectedFile(null);
    setConversionResult(null);
  };

  const handleConvert = async () => {
    if (!selectedFile) {
      toast.error('Please select a file first');
      return;
    }

    setIsConverting(true);
    setUploadProgress(0);

    try {
      const result = await conversionAPI.convertDocument(
        selectedFile,
        (progress) => setUploadProgress(progress)
      );

      if (result.success) {
        setConversionResult(result.data);
        toast.success('Document converted successfully!');
      } else {
        throw new Error(result.message || 'Conversion failed');
      }
    } catch (error) {
      console.error('Conversion error:', error);
      toast.error(error.message || 'Failed to convert document');
    } finally {
      setIsConverting(false);
      setUploadProgress(0);
    }
  };

  const handleDownload = async () => {
    if (!conversionResult?.conversionId) return;

    try {
      toast.loading('Preparing download...');
      const response = await conversionAPI.downloadXML(conversionResult.conversionId);
      
      downloadFile(
        response.data,
        conversionResult.xmlFileName || 'converted.xml'
      );
      
      toast.dismiss();
      toast.success('File downloaded successfully!');
    } catch (error) {
      toast.dismiss();
      toast.error('Failed to download file');
    }
  };

  const handleCopyXml = async () => {
    if (!conversionResult?.xmlPreview) return;

    const success = await copyToClipboard(conversionResult.xmlPreview);
    if (success) {
      toast.success('XML copied to clipboard!');
    } else {
      toast.error('Failed to copy XML');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-success-500" />;
      case 'processing':
        return <Clock className="h-5 w-5 text-warning-500" />;
      case 'failed':
        return <AlertTriangle className="h-5 w-5 text-error-500" />;
      default:
        return <Clock className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Convert Word to XML
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Upload your Word document and convert it to structured XML format instantly.
            Supports headings, paragraphs, lists, tables, and more.
          </p>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Upload Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <FileText className="h-5 w-5 mr-2 text-primary-600" />
                Upload Document
              </h2>
              
              <FileUpload
                onFileSelect={handleFileSelect}
                onFileRemove={handleFileRemove}
                isUploading={isConverting}
                uploadProgress={uploadProgress}
                className="mb-6"
              />

              {selectedFile && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <button
                    onClick={handleConvert}
                    disabled={isConverting}
                    className="w-full btn-primary flex items-center justify-center"
                  >
                    {isConverting ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                        Converting...
                      </>
                    ) : (
                      <>
                        Convert to XML
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </button>

                  <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                    <div>
                      <span className="font-medium">File size:</span> {formatFileSize(selectedFile.size)}
                    </div>
                    <div>
                      <span className="font-medium">Type:</span> {selectedFile.type.includes('openxml') ? 'DOCX' : 'DOC'}
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>

          {/* Results Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="card p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
                <Download className="h-5 w-5 mr-2 text-primary-600" />
                Conversion Results
              </h2>

              <AnimatePresence mode="wait">
                {!conversionResult ? (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-center py-12"
                  >
                    <div className="text-gray-400 mb-4">
                      <FileText className="h-12 w-12 mx-auto" />
                    </div>
                    <p className="text-gray-600">
                      Upload and convert a document to see results here
                    </p>
                  </motion.div>
                ) : (
                  <motion.div
                    key="results"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    className="space-y-6"
                  >
                    {/* Status */}
                    <div className="flex items-center justify-between p-4 bg-success-50 rounded-lg border border-success-200">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon('completed')}
                        <div>
                          <p className="font-medium text-success-800">Conversion Complete</p>
                          <p className="text-sm text-success-600">
                            Processed in {formatDuration(conversionResult.processingTime)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Metadata */}
                    <div className="grid grid-cols-2 gap-4 p-4 bg-gray-50 rounded-lg">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary-600">
                          {conversionResult.metadata?.wordCount || 0}
                        </div>
                        <div className="text-sm text-gray-600">Words</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary-600">
                          {conversionResult.metadata?.paragraphCount || 0}
                        </div>
                        <div className="text-sm text-gray-600">Paragraphs</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary-600">
                          {conversionResult.metadata?.headingCount || 0}
                        </div>
                        <div className="text-sm text-gray-600">Headings</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-primary-600">
                          {conversionResult.metadata?.listCount || 0}
                        </div>
                        <div className="text-sm text-gray-600">Lists</div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="space-y-3">
                      <button
                        onClick={handleDownload}
                        className="w-full btn-primary flex items-center justify-center"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Download XML File
                      </button>
                      
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          onClick={() => setShowXmlPreview(!showXmlPreview)}
                          className="btn-outline flex items-center justify-center"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          {showXmlPreview ? 'Hide' : 'Preview'}
                        </button>
                        <button
                          onClick={handleCopyXml}
                          className="btn-outline flex items-center justify-center"
                        >
                          <Copy className="h-4 w-4 mr-2" />
                          Copy XML
                        </button>
                      </div>
                      
                      <button
                        onClick={() => navigate('/dashboard')}
                        className="w-full btn-secondary"
                      >
                        View in Dashboard
                      </button>
                    </div>

                    {/* XML Preview */}
                    <AnimatePresence>
                      {showXmlPreview && conversionResult.xmlPreview && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4"
                        >
                          <h3 className="font-medium text-gray-900 mb-2">XML Preview</h3>
                          <div className="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-x-auto">
                            <pre className="text-sm">
                              <code>{conversionResult.xmlPreview}</code>
                            </pre>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12 card p-6"
        >
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            What's Included in the XML Output?
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-gray-600">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Supported Elements</h4>
              <ul className="space-y-1">
                <li>• Headings (H1-H6) with proper levels</li>
                <li>• Paragraphs with text formatting</li>
                <li>• Ordered and unordered lists</li>
                <li>• Tables with headers and data cells</li>
                <li>• Images with metadata</li>
                <li>• Document metadata</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Formatting Preserved</h4>
              <ul className="space-y-1">
                <li>• Bold and italic text styling</li>
                <li>• Underlined text</li>
                <li>• List item structure</li>
                <li>• Table cell types (header/data)</li>
                <li>• Image dimensions and alt text</li>
                <li>• Word count and statistics</li>
              </ul>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ConverterPage;
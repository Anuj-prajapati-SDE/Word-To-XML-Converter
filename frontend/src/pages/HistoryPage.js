import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { 
  FileText, 
  Download, 
  Trash2, 
  Search, 
  Filter, 
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  RefreshCw
} from 'lucide-react';

import { conversionAPI } from '../services/api';
import { formatFileSize, formatDate, formatDuration, downloadFile } from '../utils/helpers';

const HistoryPage = () => {
  const [conversions, setConversions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [filters, setFilters] = useState({
    status: '',
    search: '',
    page: 1,
    limit: 10
  });
  const [showFilters, setShowFilters] = useState(false);
  const [selectedConversions, setSelectedConversions] = useState([]);

  useEffect(() => {
    fetchConversions();
  }, [filters.page, filters.status]);

  const fetchConversions = async () => {
    try {
      setLoading(true);
      const response = await conversionAPI.getHistory(
        filters.page,
        filters.limit,
        filters.status || null
      );

      if (response.success) {
        setConversions(response.data.conversions);
        setPagination(response.data.pagination);
      }
    } catch (error) {
      console.error('Failed to fetch conversions:', error);
      toast.error('Failed to load conversion history');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (conversion) => {
    try {
      toast.loading('Preparing download...');
      const response = await conversionAPI.downloadXML(conversion.id);
      
      downloadFile(
        response.data,
        conversion.xmlFileName || 'converted.xml'
      );
      
      toast.dismiss();
      toast.success('File downloaded successfully!');
    } catch (error) {
      toast.dismiss();
      toast.error('Failed to download file');
    }
  };

  const handleDelete = async (conversionId) => {
    if (!window.confirm('Are you sure you want to delete this conversion?')) {
      return;
    }

    try {
      await conversionAPI.deleteConversion(conversionId);
      toast.success('Conversion deleted successfully');
      setConversions(conversions.filter(c => c.id !== conversionId));
    } catch (error) {
      toast.error('Failed to delete conversion');
    }
  };

  const handleBulkDelete = async () => {
    if (selectedConversions.length === 0) return;
    
    if (!window.confirm(`Are you sure you want to delete ${selectedConversions.length} conversions?`)) {
      return;
    }

    try {
      await Promise.all(
        selectedConversions.map(id => conversionAPI.deleteConversion(id))
      );
      toast.success(`${selectedConversions.length} conversions deleted`);
      setConversions(conversions.filter(c => !selectedConversions.includes(c.id)));
      setSelectedConversions([]);
    } catch (error) {
      toast.error('Failed to delete some conversions');
    }
  };

  const toggleConversionSelection = (conversionId) => {
    setSelectedConversions(prev => 
      prev.includes(conversionId)
        ? prev.filter(id => id !== conversionId)
        : [...prev, conversionId]
    );
  };

  const selectAllConversions = () => {
    setSelectedConversions(
      selectedConversions.length === conversions.length 
        ? [] 
        : conversions.map(c => c.id)
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'text-success-600 bg-success-100';
      case 'processing':
        return 'text-warning-600 bg-warning-100';
      case 'failed':
        return 'text-error-600 bg-error-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4" />;
      case 'processing':
        return <Clock className="h-4 w-4" />;
      case 'failed':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const filteredConversions = conversions.filter(conversion =>
    conversion.originalFileName.toLowerCase().includes(filters.search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex flex-col md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                Conversion History
              </h1>
              <p className="text-gray-600">
                Track and manage all your document conversions
              </p>
            </div>
            
            <div className="mt-4 md:mt-0 flex items-center space-x-3">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="btn-outline flex items-center"
              >
                <Filter className="h-4 w-4 mr-2" />
                Filters
              </button>
              <button
                onClick={fetchConversions}
                className="btn-outline flex items-center"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </button>
            </div>
          </div>
        </motion.div>

        {/* Filters */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="card p-6 mb-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Search */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search Files
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by filename..."
                      className="input-field pl-10"
                      value={filters.search}
                      onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                    />
                  </div>
                </div>

                {/* Status Filter */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Status
                  </label>
                  <select
                    className="input-field"
                    value={filters.status}
                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value, page: 1 }))}
                  >
                    <option value="">All Statuses</option>
                    <option value="completed">Completed</option>
                    <option value="processing">Processing</option>
                    <option value="failed">Failed</option>
                  </select>
                </div>

                {/* Items per page */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Items per Page
                  </label>
                  <select
                    className="input-field"
                    value={filters.limit}
                    onChange={(e) => setFilters(prev => ({ 
                      ...prev, 
                      limit: parseInt(e.target.value),
                      page: 1 
                    }))}
                  >
                    <option value={10}>10</option>
                    <option value={25}>25</option>
                    <option value={50}>50</option>
                    <option value={100}>100</option>
                  </select>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bulk Actions */}
        <AnimatePresence>
          {selectedConversions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="card p-4 mb-6"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">
                  {selectedConversions.length} item(s) selected
                </span>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleBulkDelete}
                    className="btn-outline text-error-600 border-error-600 hover:bg-error-50 flex items-center"
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete Selected
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Conversions Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card overflow-hidden"
        >
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : filteredConversions.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 mb-4">
                {filters.search || filters.status 
                  ? 'No conversions match your filters'
                  : 'No conversions found'
                }
              </p>
              {!filters.search && !filters.status && (
                <button
                  onClick={() => window.location.href = '/convert'}
                  className="btn-primary"
                >
                  Convert Your First Document
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Table Header */}
              <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={selectedConversions.length === filteredConversions.length}
                    onChange={selectAllConversions}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <span className="ml-3 text-sm font-medium text-gray-900">
                    Select All
                  </span>
                </div>
              </div>

              {/* Table Body */}
              <div className="divide-y divide-gray-200">
                {filteredConversions.map((conversion, index) => (
                  <motion.div
                    key={conversion.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="p-6 hover:bg-gray-50 transition-colors duration-200"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <input
                          type="checkbox"
                          checked={selectedConversions.includes(conversion.id)}
                          onChange={() => toggleConversionSelection(conversion.id)}
                          className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                        />
                        
                        <div className="p-2 bg-gray-100 rounded-lg">
                          <FileText className="h-5 w-5 text-gray-600" />
                        </div>
                        
                        <div className="min-w-0 flex-1">
                          <h3 className="font-medium text-gray-900 truncate">
                            {conversion.originalFileName}
                          </h3>
                          <div className="flex items-center space-x-4 mt-1">
                            <span className="text-sm text-gray-500">
                              {formatFileSize(conversion.fileSize)}
                            </span>
                            <span className="text-sm text-gray-500">
                              {formatDate(conversion.createdAt)}
                            </span>
                            {conversion.processingTime && (
                              <span className="text-sm text-gray-500">
                                {formatDuration(conversion.processingTime)}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(conversion.status)}`}>
                          {getStatusIcon(conversion.status)}
                          <span className="ml-1 capitalize">{conversion.status}</span>
                        </span>
                        
                        <div className="flex items-center space-x-2">
                          {conversion.status === 'completed' && (
                            <button
                              onClick={() => handleDownload(conversion)}
                              className="p-2 text-gray-400 hover:text-primary-600 rounded-lg hover:bg-primary-50 transition-colors duration-200"
                              title="Download XML"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                          )}
                          
                          <button
                            onClick={() => handleDelete(conversion.id)}
                            className="p-2 text-gray-400 hover:text-error-600 rounded-lg hover:bg-error-50 transition-colors duration-200"
                            title="Delete Conversion"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Metadata */}
                    {conversion.metadata && (
                      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-500">
                        <div>Words: {conversion.metadata.wordCount || 0}</div>
                        <div>Paragraphs: {conversion.metadata.paragraphCount || 0}</div>
                        <div>Headings: {conversion.metadata.headingCount || 0}</div>
                        <div>Lists: {conversion.metadata.listCount || 0}</div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </>
          )}
        </motion.div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-6 flex items-center justify-between"
          >
            <div className="text-sm text-gray-600">
              Showing {((pagination.currentPage - 1) * pagination.itemsPerPage) + 1} to{' '}
              {Math.min(pagination.currentPage * pagination.itemsPerPage, pagination.totalItems)} of{' '}
              {pagination.totalItems} results
            </div>
            
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setFilters(prev => ({ ...prev, page: prev.page - 1 }))}
                disabled={!pagination.hasPrevPage}
                className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              
              <div className="flex items-center space-x-1">
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const page = i + 1;
                  return (
                    <button
                      key={page}
                      onClick={() => setFilters(prev => ({ ...prev, page }))}
                      className={`px-3 py-1 text-sm rounded ${
                        page === pagination.currentPage
                          ? 'bg-primary-600 text-white'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      {page}
                    </button>
                  );
                })}
              </div>
              
              <button
                onClick={() => setFilters(prev => ({ ...prev, page: prev.page + 1 }))}
                disabled={!pagination.hasNextPage}
                className="p-2 text-gray-400 hover:text-gray-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default HistoryPage;
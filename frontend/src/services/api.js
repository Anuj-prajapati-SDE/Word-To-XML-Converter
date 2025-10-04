import axios from 'axios';

// Use explicit backend URL in development, proxy in production
const API_BASE_URL = process.env.REACT_APP_API_URL || 
  (process.env.NODE_ENV === 'development' ? 'http://localhost:5001/api' : '/api');

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 300000, // 5 minutes for large file uploads
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Add any auth headers if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    
    // Handle common errors
    if (error.response?.status === 429) {
      throw new Error('Too many requests. Please try again later.');
    }
    if (error.response?.status >= 500) {
      throw new Error('Server error. Please try again later.');
    }
    if (error.response?.status === 400) {
      throw new Error(error.response?.data?.message || 'Bad request. Please check your input.');
    }
    throw error;
  }
);

export const conversionAPI = {
  // Convert Word document to XML
  convertDocument: async (file, onProgress) => {
    const formData = new FormData();
    formData.append('document', file);

    const response = await api.post('/convert', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress) {
          const percentCompleted = Math.round(
            (progressEvent.loaded * 100) / progressEvent.total
          );
          onProgress(percentCompleted);
        }
      },
    });

    return response.data;
  },

  // Get conversion status
  getConversionStatus: async (conversionId) => {
    const response = await api.get(`/convert/${conversionId}/status`);
    return response.data;
  },

  // Download XML file
  downloadXML: async (conversionId) => {
    const response = await api.get(`/history/download/${conversionId}`, {
      responseType: 'blob',
    });
    return response;
  },

  // Get conversion history
  getHistory: async (page = 1, limit = 10, status = null) => {
    const params = new URLSearchParams({ page, limit });
    if (status) params.append('status', status);
    
    const response = await api.get(`/history?${params}`);
    return response.data;
  },

  // Get conversion statistics
  getStats: async () => {
    const response = await api.get('/history/stats');
    return response.data;
  },

  // Delete conversion
  deleteConversion: async (conversionId) => {
    const response = await api.delete(`/history/${conversionId}`);
    return response.data;
  },

  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  },
};

export default api;
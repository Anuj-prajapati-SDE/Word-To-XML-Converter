import React, { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Upload, 
  File, 
  X, 
  AlertCircle, 
  CheckCircle,
  Loader2 
} from 'lucide-react';
import { validateFile, formatFileSize } from '../utils/helpers';

const FileUpload = ({ 
  onFileSelect, 
  onFileRemove, 
  isUploading = false,
  uploadProgress = 0,
  className = '' 
}) => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [errors, setErrors] = useState([]);

  const onDrop = useCallback((acceptedFiles, rejectedFiles) => {
    setErrors([]);
    
    if (rejectedFiles.length > 0) {
      const rejectionErrors = rejectedFiles.flatMap(file => 
        file.errors.map(error => error.message)
      );
      setErrors(rejectionErrors);
      return;
    }

    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      const validationErrors = validateFile(file);
      
      if (validationErrors.length > 0) {
        setErrors(validationErrors);
        return;
      }

      setSelectedFile(file);
      onFileSelect(file);
    }
  }, [onFileSelect]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/msword': ['.doc']
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024, // 50MB
    disabled: isUploading
  });

  const removeFile = () => {
    setSelectedFile(null);
    setErrors([]);
    onFileRemove();
  };

  return (
    <div className={`w-full ${className}`}>
      <AnimatePresence mode="wait">
        {!selectedFile ? (
          <motion.div
            key="dropzone"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            {...getRootProps()}
            className={`
              border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300
              ${isDragActive 
                ? 'border-primary-500 bg-primary-50 shadow-glow' 
                : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
              }
              ${isUploading ? 'pointer-events-none opacity-50' : ''}
            `}
          >
            <input {...getInputProps()} />
            
            <div className="flex flex-col items-center space-y-4">
              <div className={`p-4 rounded-full ${isDragActive ? 'bg-primary-100' : 'bg-gray-100'}`}>
                <Upload className={`h-8 w-8 ${isDragActive ? 'text-primary-600' : 'text-gray-500'}`} />
              </div>
              
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {isDragActive ? 'Drop your file here' : 'Upload Word Document'}
                </h3>
                <p className="text-gray-600 mb-4">
                  Drag & drop your .doc or .docx file here, or click to browse
                </p>
                <div className="text-sm text-gray-500">
                  <p>Supported formats: .doc, .docx</p>
                  <p>Maximum file size: 50MB</p>
                </div>
              </div>
              
              {!isDragActive && (
                <button
                  type="button"
                  className="btn-primary"
                  disabled={isUploading}
                >
                  Choose File
                </button>
              )}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="file-selected"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="card p-6"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-primary-100 rounded-lg">
                  <File className="h-6 w-6 text-primary-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 truncate max-w-xs">
                    {selectedFile.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
              
              {!isUploading && (
                <button
                  onClick={removeFile}
                  className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                >
                  <X className="h-5 w-5" />
                </button>
              )}
            </div>
            
            {isUploading && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="mt-4"
              >
                <div className="flex items-center space-x-3 mb-2">
                  <Loader2 className="h-4 w-4 text-primary-600 animate-spin" />
                  <span className="text-sm text-gray-600">
                    Uploading and converting... {uploadProgress}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <motion.div
                    className="bg-primary-600 h-2 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      
      {/* Error Messages */}
      <AnimatePresence>
        {errors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="mt-4"
          >
            <div className="bg-error-50 border border-error-200 rounded-lg p-4">
              <div className="flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-error-500 mt-0.5 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-medium text-error-800 mb-1">
                    Please fix the following errors:
                  </h4>
                  <ul className="text-sm text-error-700 space-y-1">
                    {errors.map((error, index) => (
                      <li key={index}>• {error}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FileUpload;
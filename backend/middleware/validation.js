const validateFileUpload = (req, res, next) => {
  console.log('Validating file upload:', req.file);
  
  // Check if file exists
  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: 'No file uploaded. Please select a Word document (.doc or .docx).'
    });
  }

  // Basic file validation
  const file = req.file;
  
  // Check file size (50MB limit)
  if (file.size > 50 * 1024 * 1024) {
    return res.status(400).json({
      success: false,
      message: 'File size too large. Maximum size is 50MB.',
      details: `File size: ${(file.size / (1024 * 1024)).toFixed(2)}MB`
    });
  }

  // Check file type
  const allowedMimeTypes = [
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/msword'
  ];
  
  if (!allowedMimeTypes.includes(file.mimetype)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid file type. Only .doc and .docx files are allowed.',
      details: `Received: ${file.mimetype}`
    });
  }

  // Check file extension
  const allowedExtensions = ['.doc', '.docx'];
  const fileExtension = file.originalname.toLowerCase().slice(file.originalname.lastIndexOf('.'));
  
  if (!allowedExtensions.includes(fileExtension)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid file extension. Only .doc and .docx files are allowed.',
      details: `Received: ${fileExtension}`
    });
  }

  console.log('File validation passed:', {
    name: file.originalname,
    size: file.size,
    type: file.mimetype
  });

  next();
};

module.exports = {
  validateFileUpload
};
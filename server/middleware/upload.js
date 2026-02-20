const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  try {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log('Created uploads directory at:', uploadsDir);
  } catch (error) {
    console.error('Error creating uploads directory:', error);
  }
}

// Set storage engine
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function(req, file, cb) {
    // Clean the original filename to prevent issues
    const cleanName = file.originalname.replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_.-]/g, '');
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `${uniqueSuffix}-${cleanName}`);
  }
});

// Check file type
const fileFilter = (req, file, cb) => {
  // Allowed extensions
  const filetypes = /jpeg|jpg|png|gif|pdf|doc|docx/i;
  
  // Check extension
  const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
  
  // Check mime
  const mimetype = filetypes.test(file.mimetype);

  if (mimetype && extname) {
    console.log(`Accepting file: ${file.originalname}, type: ${file.mimetype}`);
    return cb(null, true);
  } else {
    console.log(`Rejecting file: ${file.originalname}, type: ${file.mimetype}`);
    cb(new Error('Error: Only images (jpeg, jpg, png, gif) and documents (pdf, doc, docx) are allowed!'));
  }
};

// Initialize upload
const upload = multer({
  storage: storage,
  limits: { fileSize: 10000000 }, // 10MB max file size
  fileFilter: fileFilter
});

// Create a fallback middleware in case of errors
const uploadErrorHandler = (req, res, next) => {
  upload.any()(req, res, (err) => {
    if (err) {
      console.error('File upload error:', err);
      req.fileError = err.message;
    }
    next();
  });
};

module.exports = upload;
module.exports.uploadErrorHandler = uploadErrorHandler; 
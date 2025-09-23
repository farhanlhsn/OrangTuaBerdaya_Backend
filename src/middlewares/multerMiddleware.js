const multer = require('multer');
const path = require('path');

// Simpan file di memori untuk di-upload ke R2
const storage = multer.memoryStorage();

// Allowed config per uploadType
const allowedTypes = {
  profilePicture: {
    mimeTypes: ['image/jpeg','image/jpg','image/png','image/webp'],
    extensions: ['.jpg','.jpeg','.png','.webp'],
    maxSize: 5 * 1024 * 1024 // 5MB
  },
  cv: {
    mimeTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ],
    extensions: ['.pdf','.doc','.docx'],
    maxSize: 10 * 1024 * 1024 // 10MB
  },
  companyDocs: {
    mimeTypes: ['application/pdf','image/jpeg','image/png','image/webp'],
    extensions: ['.pdf','.jpg','.jpeg','.png','.webp'],
    maxSize: 10 * 1024 * 1024 // 10MB
  }
};

// File filter: cek mime + extension dan tulis metadata ke file
const fileFilter = (req, file, cb) => {
  const uploadType = req.body.uploadType || req.params.uploadType || req.query.uploadType;
  if (!uploadType || !allowedTypes[uploadType]) {
    return cb(new Error(`Invalid upload type: ${uploadType || '(empty)'}`), false);
  }

  const cfg = allowedTypes[uploadType];
  const ext = path.extname(file.originalname).toLowerCase();
  const validMime = cfg.mimeTypes.includes(file.mimetype);
  const validExt  = cfg.extensions.includes(ext);

  if (!validMime || !validExt) {
    return cb(new Error(`Invalid file type for ${uploadType}. Allowed: ${cfg.extensions.join(', ')}`), false);
  }

  file.uploadType = uploadType;
  file.maxSize = cfg.maxSize;
  cb(null, true);
};

// Helper untuk buat uploader dengan limit berbeda
const makeUploader = (filesLimit = 1, fileSize = 10 * 1024 * 1024) => multer({
  storage,
  fileFilter,
  limits: { files: filesLimit, fileSize }
});

// === Middleware builders (tak ada handler lokal; biarkan global error handler yang tangani) ===
const uploadSingle = (fieldName = 'file') => makeUploader(1).single(fieldName);
const uploadMultiple = (fieldName = 'files', maxCount = 10) => makeUploader(maxCount).array(fieldName, maxCount);

// Validasi ukuran per file (untuk single & multiple)
const validateFileSize = (req, res, next) => {
  const files = req.file ? [req.file] : req.files;
  if (files && Array.isArray(files)) {
    for (const f of files) {
      if (f.maxSize && f.size > f.maxSize) {
        const maxMB = Math.round(f.maxSize / (1024 * 1024));
        const msg = `File size exceeds ${maxMB}MB limit for ${f.uploadType}`;
        // lempar ke global error handler
        return next(new Error(msg));
      }
    }
  }
  next();
};

// Pastikan ada file yang diupload
const requireFile = (req, res, next) => {
  if (!req.file && !(req.files && req.files.length)) {
    return next(new Error('No file uploaded'));
  }
  next();
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  validateFileSize,
  requireFile
};

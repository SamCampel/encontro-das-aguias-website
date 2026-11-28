const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { IMAGE_TYPES, safeFilename } = require('../utils/uploadSafety');

const uploadDir = path.join(__dirname, '..', 'uploads');

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, safeFilename(file.mimetype, IMAGE_TYPES)),
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (IMAGE_TYPES[file.mimetype]) {
      cb(null, true);
    } else {
      cb(new Error('Somente imagens são permitidas'));
    }
  },
});

module.exports = upload;

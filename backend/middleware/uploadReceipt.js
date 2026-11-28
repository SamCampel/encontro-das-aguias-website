const multer = require('multer');
const fs = require('fs');
const { RECEIPT_TYPES, safeFilename, PRIVATE_RECEIPTS_DIR } = require('../utils/uploadSafety');

// Comprovantes Pix são dados financeiros do cliente: ficam fora da pasta
// pública e só o admin os acessa, pela rota autenticada.
const uploadDir = PRIVATE_RECEIPTS_DIR;

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => cb(null, safeFilename(file.mimetype, RECEIPT_TYPES)),
});

const uploadReceipt = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = Boolean(RECEIPT_TYPES[file.mimetype]);
    if (allowed) {
      cb(null, true);
    } else {
      cb(new Error('Somente imagens ou PDF são permitidos'));
    }
  },
});

module.exports = uploadReceipt;
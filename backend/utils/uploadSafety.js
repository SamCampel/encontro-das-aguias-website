const path = require('path');
const crypto = require('crypto');

// A extensão do arquivo salvo vem SEMPRE desta lista, a partir do tipo aceito,
// nunca do nome enviado pelo usuário. Assim um "foto.html" enviado como
// image/png é gravado como .png e nunca é servido como página HTML.
const IMAGE_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const RECEIPT_TYPES = {
  ...IMAGE_TYPES,
  'application/pdf': '.pdf',
};

function safeFilename(mimetype, allowed) {
  const ext = allowed[mimetype];
  if (!ext) return null;
  return `${Date.now()}-${crypto.randomBytes(12).toString('hex')}${ext}`;
}

// Comprovantes novos ficam fora da pasta pública, em private_uploads/receipts.
// Os antigos (gravados como "/uploads/receipts/<arquivo>") continuam em
// uploads/receipts, mas também só são entregues pela rota autenticada.
const PRIVATE_RECEIPTS_DIR = path.join(__dirname, '..', 'private_uploads', 'receipts');
const LEGACY_RECEIPTS_DIR = path.join(__dirname, '..', 'uploads', 'receipts');

function resolveReceiptPath(filePath) {
  if (!filePath) return null;
  // path.basename descarta qualquer "../" e garante que o arquivo
  // está dentro da pasta de comprovantes.
  const name = path.basename(String(filePath));
  if (!name || name === '.' || name === '..') return null;
  const dir = String(filePath).startsWith('/uploads/receipts/') ? LEGACY_RECEIPTS_DIR : PRIVATE_RECEIPTS_DIR;
  return path.join(dir, name);
}

module.exports = { IMAGE_TYPES, RECEIPT_TYPES, safeFilename, resolveReceiptPath, PRIVATE_RECEIPTS_DIR };

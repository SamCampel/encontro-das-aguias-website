const { test } = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { IMAGE_TYPES, RECEIPT_TYPES, safeFilename, resolveReceiptPath, PRIVATE_RECEIPTS_DIR } = require('../utils/uploadSafety');

test('extensão vem do tipo aceito, não do nome enviado', () => {
  assert.match(safeFilename('image/png', IMAGE_TYPES), /^\d+-[0-9a-f]{24}\.png$/);
  assert.match(safeFilename('application/pdf', RECEIPT_TYPES), /\.pdf$/);
});

test('tipos fora da lista são recusados', () => {
  assert.strictEqual(safeFilename('text/html', IMAGE_TYPES), null);
  assert.strictEqual(safeFilename('image/svg+xml', IMAGE_TYPES), null);
  assert.strictEqual(safeFilename('application/pdf', IMAGE_TYPES), null);
});

test('comprovante novo resolve para a pasta privada', () => {
  assert.strictEqual(resolveReceiptPath('receipts/abc.pdf'), path.join(PRIVATE_RECEIPTS_DIR, 'abc.pdf'));
});

test('comprovante antigo resolve para uploads/receipts', () => {
  assert.ok(resolveReceiptPath('/uploads/receipts/old.png').endsWith(path.join('uploads', 'receipts', 'old.png')));
});

test('caminho com ../ não escapa da pasta de comprovantes', () => {
  assert.strictEqual(resolveReceiptPath('receipts/../../server.js'), path.join(PRIVATE_RECEIPTS_DIR, 'server.js'));
  assert.strictEqual(resolveReceiptPath(''), null);
});

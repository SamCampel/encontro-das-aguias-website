const { test } = require('node:test');
const assert = require('node:assert');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'segredo-de-teste';
const { verifyToken } = require('../middleware/auth');

function run(authorization) {
  const req = { headers: authorization ? { authorization } : {} };
  const res = {
    statusCode: 200,
    status(code) { this.statusCode = code; return this; },
    json(body) { this.body = body; return this; },
  };
  let nextCalled = false;
  verifyToken(req, res, () => { nextCalled = true; });
  return { req, res, nextCalled };
}

const sign = (payload) => jwt.sign(payload, process.env.JWT_SECRET);

test('aceita token de administrador', () => {
  const { req, nextCalled } = run(`Bearer ${sign({ id: 1, username: 'admin', role: 'admin' })}`);
  assert.strictEqual(nextCalled, true);
  assert.strictEqual(req.admin.id, 1);
});

test('recusa token de cliente com 403', () => {
  const { res, nextCalled } = run(`Bearer ${sign({ id: 7, email: 'c@x.com', role: 'customer' })}`);
  assert.strictEqual(nextCalled, false);
  assert.strictEqual(res.statusCode, 403);
});

test('recusa token sem papel (emitido antes da correção) com 403', () => {
  const { res, nextCalled } = run(`Bearer ${sign({ id: 1, username: 'admin' })}`);
  assert.strictEqual(nextCalled, false);
  assert.strictEqual(res.statusCode, 403);
});

test('recusa token assinado com outro segredo com 401', () => {
  const forged = jwt.sign({ id: 1, role: 'admin' }, 'outro-segredo');
  const { res, nextCalled } = run(`Bearer ${forged}`);
  assert.strictEqual(nextCalled, false);
  assert.strictEqual(res.statusCode, 401);
});

test('recusa requisição sem token com 401', () => {
  const { res, nextCalled } = run();
  assert.strictEqual(nextCalled, false);
  assert.strictEqual(res.statusCode, 401);
});

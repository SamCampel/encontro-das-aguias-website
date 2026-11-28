const jwt = require('jsonwebtoken');

// Protege as rotas do painel administrativo.
// Clientes e administradores compartilham o mesmo JWT_SECRET, então não basta
// o token ser válido: ele precisa ter sido emitido para um administrador.
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Token ausente ou inválido' });
  }

  const token = authHeader.split(' ')[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({ message: 'Token inválido ou expirado' });
  }

  if (decoded.role !== 'admin') {
    return res.status(403).json({ message: 'Acesso restrito a administradores' });
  }

  req.admin = decoded;
  next();
}

module.exports = { verifyToken };

const bcrypt = require('bcryptjs');

// Almacen de sesiones en memoria
const sessions = new Map();

// Hashear contraseña
async function hashPassword(password) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
}

// Comparar contraseña
async function comparePassword(password, hash) {
    return bcrypt.compare(password, hash);
}

// Middleware de autenticacion
function requireAuth(req, res, next) {
    const user = req.user;
    if (!user) {
        return res.status(401).json({ error: 'No autorizado' });
    }
    next();
}

// Middleware de admin
function requireAdmin(req, res, next) {
    const user = req.user;
    if (!user || user.rol !== 'admin') {
        return res.status(403).json({ error: 'Prohibido - Se requiere acceso de administrador' });
    }
    next();
}

// Middleware de sesion
function sessionMiddleware(req, res, next) {
    const sessionId = req.headers['x-session-id'];
    if (sessionId && sessions.has(sessionId)) {
        req.user = sessions.get(sessionId);
    }
    next();
}

module.exports = {
    hashPassword,
    comparePassword,
    requireAuth,
    requireAdmin,
    sessionMiddleware,
    sessions
};

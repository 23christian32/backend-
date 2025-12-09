const express = require('express');
const cors = require('cors');
const db = require('./db');
const { hashPassword, comparePassword, sessionMiddleware, sessions } = require('./auth');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(sessionMiddleware);

// Debug middleware
app.use((req, res, next) => {
    console.log(`${req.method} ${req.url}`);
    next();
});

// Ruta raiz
app.get('/', (req, res) => {
    res.send('Servidor corriendo');
});

// Obtener todos los vehiculos
app.get('/api/vehiculos', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM vehiculos');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Obtener vehiculo por id
app.get('/api/vehiculos/:id', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM vehiculos WHERE id = ?', [req.params.id]);
        if (rows.length === 0) return res.status(404).json({ error: 'Vehículo no encontrado' });
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Agregar nuevo vehiculo
app.post('/api/vehiculos', async (req, res) => {
    const { marca, modelo, anio, precio, imagen_url, descripcion, especificaciones } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO vehiculos (marca, modelo, anio, precio, imagen_url, descripcion, especificaciones) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [marca, modelo, anio, precio, imagen_url, descripcion, especificaciones]
        );
        res.status(201).json({ id: result.insertId, ...req.body });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Actualizar vehiculo
app.put('/api/vehiculos/:id', async (req, res) => {
    const { marca, modelo, anio, precio, imagen_url, descripcion, especificaciones } = req.body;
    try {
        const [result] = await db.query(
            'UPDATE vehiculos SET marca = ?, modelo = ?, anio = ?, precio = ?, imagen_url = ?, descripcion = ?, especificaciones = ? WHERE id = ?',
            [marca, modelo, anio, precio, imagen_url, descripcion, especificaciones, req.params.id]
        );
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Vehículo no encontrado' });
        }
        res.json({ id: req.params.id, ...req.body });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Eliminar vehiculo
app.delete('/api/vehiculos/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM vehiculos WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Vehículo no encontrado' });
        }
        res.json({ message: 'Vehículo eliminado exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Enviar formulario de contacto
app.post('/api/contactos', async (req, res) => {
    const { nombre, correo, telefono, asunto, interes, mensaje } = req.body;
    try {
        const [result] = await db.query(
            'INSERT INTO contactos (nombre, correo, telefono, asunto, interes, mensaje) VALUES (?, ?, ?, ?, ?, ?)',
            [nombre, correo, telefono, asunto, interes, mensaje]
        );
        res.status(201).json({ message: 'Contacto guardado exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Obtener todos los contactos
app.get('/api/contactos', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM contactos ORDER BY creado_en DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Eliminar contacto
app.delete('/api/contactos/:id', async (req, res) => {
    try {
        const [result] = await db.query('DELETE FROM contactos WHERE id = ?', [req.params.id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Contacto no encontrado' });
        }
        res.json({ message: 'Contacto eliminado exitosamente' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ============ ENDPOINTS DE AUTENTICACION ============

// Registrar nuevo usuario
app.post('/api/auth/registro', async (req, res) => {
    const { nombre_usuario, contrasena, correo, nombre, apellido, edad, telefono } = req.body;

    // Si no se envia nombre_usuario, usar el correo o generar uno
    const usuarioFinal = nombre_usuario || correo.split('@')[0];

    if (!usuarioFinal || !contrasena || !correo) {
        return res.status(400).json({
            exito: false,
            mensaje: 'Usuario, contraseña y correo son requeridos'
        });
    }

    try {
        // Verificar si existe
        const [existing] = await db.query('SELECT id FROM usuarios WHERE nombre_usuario = ? OR correo = ?', [usuarioFinal, correo]);
        if (existing.length > 0) {
            return res.status(400).json({
                exito: false,
                mensaje: 'El usuario o correo ya existe'
            });
        }

        // Hash password
        const hashedPassword = await hashPassword(contrasena);

        // Insertar usuario
        const [result] = await db.query(
            'INSERT INTO usuarios (nombre_usuario, contrasena, correo, nombre, apellido, edad, telefono, rol) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [usuarioFinal, hashedPassword, correo, nombre, apellido, edad, telefono, 'usuario']
        );

        res.status(201).json({
            exito: true,
            mensaje: 'Usuario registrado exitosamente',
            usuario: {
                id: result.insertId,
                nombre_usuario: usuarioFinal,
                correo,
                nombre,
                apellido,
                rol: 'usuario'
            }
        });
    } catch (err) {
        console.error('Error de registro:', err);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al registrar usuario'
        });
    }
});


// Iniciar Sesion
app.post('/api/auth/login', async (req, res) => {
    const { nombre_usuario, contrasena } = req.body;

    if (!nombre_usuario || !contrasena) {
        return res.status(400).json({
            exito: false,
            mensaje: 'Usuario y contraseña son requeridos'
        });
    }

    try {
        // Obtener usuario
        const [rows] = await db.query('SELECT * FROM usuarios WHERE nombre_usuario = ?', [nombre_usuario]);

        if (rows.length === 0) {
            return res.status(401).json({
                exito: false,
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        const user = rows[0];

        // Comparar contraseña
        const isValid = await comparePassword(contrasena, user.contrasena);

        if (!isValid) {
            return res.status(401).json({
                exito: false,
                mensaje: 'Usuario o contraseña incorrectos'
            });
        }

        // Crear sesion
        const sessionId = uuidv4();
        const userData = {
            id: user.id,
            nombre_usuario: user.nombre_usuario,
            correo: user.correo,
            rol: user.rol
        };

        sessions.set(sessionId, userData);

        res.json({
            exito: true,
            usuario: userData,
            sessionId
        });
    } catch (err) {
        console.error('Error de login:', err);
        res.status(500).json({
            exito: false,
            mensaje: 'Error al iniciar sesión'
        });
    }
});

// Obtener usuario actual
app.get('/api/auth/yo', (req, res) => {
    if (req.user) {
        res.json({ exito: true, usuario: req.user });
    } else {
        res.status(401).json({ exito: false, mensaje: 'No autenticado' });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en puerto ${PORT}`);

    // Crear admin por defecto
    (async () => {
        try {
            const [admin] = await db.query('SELECT id FROM usuarios WHERE nombre_usuario = ?', ['admin']);
            if (admin.length === 0) {
                const hashedPassword = await hashPassword('admin123');
                await db.query(
                    'INSERT INTO usuarios (nombre_usuario, contrasena, rol) VALUES (?, ?, ?)',
                    ['admin', hashedPassword, 'admin']
                );
                console.log('✅ Usuario admin creado por defecto (usuario: admin, pass: admin123)');
            }
        } catch (err) {
            console.error('Error creando admin:', err);
        }
    })();
});

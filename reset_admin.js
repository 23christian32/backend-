require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function resetAdmin() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'agencia_autos'
        });

        console.log('Connected to database.');

        const hashedPassword = await bcrypt.hash('admin1234', 10);

        // Check if admin exists
        const [rows] = await connection.query("SELECT * FROM usuarios WHERE nombre_usuario = 'admin'");

        if (rows.length > 0) {
            console.log('Updating existing admin user...');
            await connection.query(
                "UPDATE usuarios SET contrasena = ?, rol = 'admin' WHERE nombre_usuario = 'admin'",
                [hashedPassword]
            );
        } else {
            console.log('Creating new admin user...');
            await connection.query(
                "INSERT INTO usuarios (nombre_usuario, contrasena, rol) VALUES ('admin', ?, 'admin')",
                [hashedPassword]
            );
        }

        console.log('✅ Admin user reset successfully.');
        console.log('Username: admin');
        console.log('Password: admin1234');

        await connection.end();
        process.exit(0);
    } catch (err) {
        console.error('❌ Error resetting admin:', err);
        process.exit(1);
    }
}

resetAdmin();

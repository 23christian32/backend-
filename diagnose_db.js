require('dotenv').config();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

async function diagnose() {
    console.log('--- DIAGNOSTIC START ---');
    console.log(`Environment DB_NAME: ${process.env.DB_NAME}`);

    let connection;
    try {
        connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'agencia_autos'
        });
        console.log('✅ Connection successful');

        // Check Schema
        console.log('\nChecking "usuarios" table schema...');
        const [columns] = await connection.query("DESCRIBE usuarios");
        const columnNames = columns.map(c => c.Field);
        console.log('Columns found:', columnNames.join(', '));

        const required = ['nombre_usuario', 'contrasena', 'rol', 'nombre', 'apellido', 'edad', 'telefono'];
        const missing = required.filter(c => !columnNames.includes(c));

        if (missing.length > 0) {
            console.error('❌ MISSING COLUMNS:', missing.join(', '));
        } else {
            console.log('✅ All required columns present');
        }

        // Check Admin User
        console.log('\nChecking for "admin" user...');
        const [users] = await connection.query("SELECT * FROM usuarios WHERE nombre_usuario = 'admin'");
        if (users.length > 0) {
            console.log('✅ Admin user found');
            const admin = users[0];
            console.log(`   Rol: ${admin.rol}`);
            // Verify password 'admin123'
            const isMatch = await bcrypt.compare('admin123', admin.contrasena);
            console.log(`   Password 'admin123' match: ${isMatch ? '✅ YES' : '❌ NO'}`);
        } else {
            console.error('❌ Admin user NOT found');

            // Attempt to create admin
            console.log('   Attempting to create admin user...');
            const hash = await bcrypt.hash('admin123', 10);
            await connection.query(
                'INSERT INTO usuarios (nombre_usuario, contrasena, rol) VALUES (?, ?, ?)',
                ['admin', hash, 'admin']
            );
            console.log('   ✅ Admin user created');
        }

        // Test Write
        console.log('\nTesting write permission...');
        const testUser = 'test_' + Date.now();
        await connection.query(
            'INSERT INTO usuarios (nombre_usuario, contrasena, rol) VALUES (?, ?, ?)',
            [testUser, 'hash', 'usuario']
        );
        console.log('✅ Write successful (inserted test user)');
        await connection.query('DELETE FROM usuarios WHERE nombre_usuario = ?', [testUser]);
        console.log('✅ Delete successful');

    } catch (err) {
        console.error('❌ ERROR:', err.message);
    } finally {
        if (connection) await connection.end();
        console.log('--- DIAGNOSTIC END ---');
    }
}

diagnose();

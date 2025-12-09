require('dotenv').config();
const mysql = require('mysql2/promise');

async function updateSchema() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'agencia_autos'
        });

        console.log('Connected to database. Updating schema...');

        const queries = [
            "ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS nombre VARCHAR(100)",
            "ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS apellido VARCHAR(100)",
            "ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS edad INT",
            "ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS telefono VARCHAR(20)"
        ];

        for (const query of queries) {
            await connection.query(query);
            console.log(`Executed: ${query}`);
        }

        console.log('Schema update complete.');
        await connection.end();
        process.exit(0);
    } catch (err) {
        console.error('Schema update failed:', err);
        process.exit(1);
    }
}

updateSchema();

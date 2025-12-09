require('dotenv').config();
const mysql = require('mysql2/promise');

async function checkSchema() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || '',
            database: process.env.DB_NAME || 'agencia_autos'
        });

        console.log(`Connected to database: ${process.env.DB_NAME}`);

        const [rows] = await connection.query("DESCRIBE usuarios");
        console.log('Columns in usuarios table:');
        rows.forEach(row => {
            console.log(`- ${row.Field} (${row.Type})`);
        });

        await connection.end();
    } catch (err) {
        console.error('Check failed:', err);
    }
}

checkSchema();

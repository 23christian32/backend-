const db = require('./server/db');

async function updateSchema() {
    try {
        console.log('Updating contacts table schema...');

        // Check if columns exist, if not add them
        // This is a simple way to add columns if they don't exist. 
        // In a production migration system, we'd check information_schema.

        try {
            await db.query('ALTER TABLE contacts ADD COLUMN phone VARCHAR(20)');
            console.log('Added phone column');
        } catch (e) {
            if (!e.message.includes("Duplicate column name")) console.error(e.message);
        }

        try {
            await db.query('ALTER TABLE contacts ADD COLUMN subject VARCHAR(100)');
            console.log('Added subject column');
        } catch (e) {
            if (!e.message.includes("Duplicate column name")) console.error(e.message);
        }

        try {
            await db.query('ALTER TABLE contacts ADD COLUMN interest VARCHAR(50)');
            console.log('Added interest column');
        } catch (e) {
            if (!e.message.includes("Duplicate column name")) console.error(e.message);
        }

        console.log('Schema update complete.');
        process.exit(0);
    } catch (err) {
        console.error('Schema update failed:', err);
        process.exit(1);
    }
}

updateSchema();

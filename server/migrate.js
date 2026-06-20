require('dotenv').config();
const mysql = require('mysql2/promise');

async function migrate() {
  try {
    const conn = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });
    
    await conn.query(`
      ALTER TABLE events ADD COLUMN total_seats INT NOT NULL DEFAULT 100
    `).catch(e => {
      if (e.code !== 'ER_DUP_FIELDNAME') throw e;
      console.log('Column total_seats already exists in events.');
    });
    
    console.log('Migration complete');
    await conn.end();
  } catch(e) {
    console.error(e);
  }
}
migrate();

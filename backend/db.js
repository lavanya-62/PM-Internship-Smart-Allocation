const mysql = require('mysql2');

const db = mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 4000,

    // Enable secure TLS connection for TiDB Cloud
    ssl: {
        minVersion: 'TLSv1.2'
    }
});

db.connect((err) => {
    if (err) {
        console.log('Database connection failed:', err.message);
    } else {
        console.log('TiDB Cloud Database Connected Successfully!');
    }
});

module.exports = db;
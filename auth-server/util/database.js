// auth-server/util/database.js
const mysql = require('mysql2/promise')
require('dotenv').config()

// One pool for the whole AuthServer. Routes import this; they never create connections.
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    // The class MySQL server uses caching_sha2_password. mysql2 3.26+ refuses to
    // fetch the server's RSA key over a non-TLS connection unless this is set.
    // Acceptable for a class database; a production app would use TLS (ssl) instead.
    allowPublicKeyRetrieval: true,
    waitForConnections: true,
    connectionLimit: 10
})

module.exports = pool
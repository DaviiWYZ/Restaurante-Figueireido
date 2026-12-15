const fs = require("node:fs");
const path = require("node:path");
const mysql = require("mysql2/promise");

require("dotenv").config({
    path: path.join(__dirname, ".env")
});

const configuracao = {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0
};

// Aiven pode exigir certificado CA.
// MySQL local normalmente utiliza DB_SSL_CA vazio.
if (process.env.DB_SSL_CA) {
    const caminhoCertificado = path.resolve(
        __dirname,
        process.env.DB_SSL_CA
    );

    configuracao.ssl = {
        ca: fs.readFileSync(caminhoCertificado, "utf8"),
        rejectUnauthorized: true
    };
}

module.exports = mysql.createPool(configuracao);
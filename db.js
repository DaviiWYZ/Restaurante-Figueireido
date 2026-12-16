
const mysql = require("mysql2/promise");

const obrigatorias = ["DB_HOST", "DB_USER", "DB_PASSWORD", "DB_NAME"];
const ausentes = obrigatorias.filter((nome) => !process.env[nome]);

if (ausentes.length > 0) {
    console.warn(
        `Variáveis de banco ausentes: ${ausentes.join(", ")}`
    );
}

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0
});

module.exports = pool;
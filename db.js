
const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");

const obrigatorias = [
    "DB_HOST",
    "DB_USER",
    "DB_PASSWORD",
    "DB_NAME"
];

const ausentes = obrigatorias.filter(
    nome => !process.env[nome]
);

if (ausentes.length > 0) {
    throw new Error(
        `Variáveis ausentes no .env: ${ausentes.join(", ")}`
    );
}

const opcoes = {
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 5,
    queueLimit: 0
};

if (process.env.DB_SSL_CA) {
    const caminhoCA = path.resolve(process.env.DB_SSL_CA);

    opcoes.ssl = {
        ca: fs.readFileSync(caminhoCA),
        rejectUnauthorized: true
    };
}

const pool = mysql.createPool(opcoes);

module.exports = pool;

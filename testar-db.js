const pool = require("./db");

async function testar() {
    try {
        const [linhas] = await pool.execute(
            "SELECT 1 AS conectado"
        );

        console.log(linhas[0]);

    } catch (erro) {
        console.error(
            "Falha na conexão:",
            erro.code || erro.message
        );

        process.exitCode = 1;

    } finally {
        await pool.end();
    }
}

testar();
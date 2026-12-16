
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();
const configuracaoBancoAusente = ["DB_HOST", "DB_USER", "DB_NAME"]
    .filter((nome) => !process.env[nome]);

function bancoConfigurado(res) {
    if (configuracaoBancoAusente.length === 0) return true;

    res.status(503).json({
        erro: "Banco de dados não configurado. Preencha DB_HOST, DB_USER e DB_NAME no arquivo .env e reinicie o servidor."
    });
    return false;
}

app.use(cors());
app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: false }));
app.use("/CSS", express.static(__dirname + "/CSS"));
app.use("/JS", express.static(__dirname + "/JS"));
app.use("/DATA", express.static(__dirname + "/DATA"));
app.use("/Pages", express.static(__dirname + "/Pages"));
app.use("/Imagens", express.static(__dirname + "/Imagens"));

app.get("/", (req, res) => {
    res.sendFile(__dirname + "/index.html");
});

// TESTAR CONEXÃO
app.get("/api/status", async (req, res) => {
    if (!bancoConfigurado(res)) return;

    try {
        await pool.query("SELECT 1");

        res.json({
            status: "Conectado",
            banco: "MySQL"
        });
    } catch (erro) {
        res.status(500).json({
            erro: "Falha na conexão com o banco de dados."
        });
    }
});

// REGISTRAR MENSAGEM
app.post("/api/mensagens", async (req, res) => {
    if (!bancoConfigurado(res)) return;

    try {
        const { nome, email, mensagem } = req.body;
        const emailValido = typeof email === "string"
            && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

        if (
            typeof nome !== "string" ||
            typeof email !== "string" ||
            typeof mensagem !== "string" ||
            !nome.trim() ||
            nome.trim().length > 120 ||
            !emailValido ||
            email.trim().length > 254 ||
            mensagem.trim().length < 10 ||
            mensagem.trim().length > 5000
        ) {
            return res.status(400).json({
                erro: "Preencha todos os campos corretamente."
            });
        }

        const [resultado] = await pool.execute(
            `INSERT INTO mensagens
            (nome, email, mensagem)
            VALUES (?, ?, ?)`,
            [nome.trim(), email.trim(), mensagem.trim()]
        );

        res.status(201).json({
            mensagem: "Mensagem registrada com sucesso!",
            id: resultado.insertId
        });

    } catch (erro) {
        console.error("Erro ao salvar mensagem:", erro.message);

        res.status(500).json({
            erro: "Não foi possível registrar a mensagem."
        });
    }
});

// CONSULTAR MENSAGEM PELO ID
app.get("/api/mensagens/:id", async (req, res) => {
    if (!bancoConfigurado(res)) return;

    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        const [resultados] = await pool.execute(
            "SELECT id, nome, email, mensagem, criado_em FROM mensagens WHERE id = ?",
            [id]
        );

        if (resultados.length === 0) {
            return res.status(404).json({
                erro: "Mensagem não encontrada."
            });
        }

        res.json(resultados[0]);

    } catch (erro) {
        console.error(erro.message);

        res.status(500).json({
            erro: "Erro ao consultar mensagem."
        });
    }
});

app.use((req, res) => {
    if (req.path.startsWith("/api/")) {
        return res.status(404).json({ erro: "Rota da API não encontrada." });
    }

    res.status(404).sendFile(__dirname + "/index.html");
});

const PORTA = process.env.PORT || 3000;

app.listen(PORTA, () => {
    console.log(`Servidor funcionando na porta ${PORTA}`);
});
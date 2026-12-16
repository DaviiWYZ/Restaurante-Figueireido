
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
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

// ROTA INICIAL
app.get("/", (req, res) => {
    res.sendFile(__dirname + "/index.html");
});

// TESTAR CONEXÃO COM MYSQL
app.get("/api/status", async (req, res) => {
    if (!bancoConfigurado(res)) return;

    try {
        const [resultado] = await pool.query(
            "SELECT DATABASE() AS banco, COUNT(*) AS reservas FROM reservas"
        );

        res.json(resultado[0]);

    } catch (erro) {
        console.error(erro);
        res.status(500).json({ erro: erro.message });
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
            `INSERT INTO mensagens (nome, email, mensagem)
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
            `SELECT id, nome, email, mensagem, criado_em
             FROM mensagens
             WHERE id = ?`,
            [id]
        );

        if (resultados.length === 0) {
            return res.status(404).json({
                erro: "Mensagem não encontrada."
            });
        }

        res.json(resultados[0]);

    } catch (erro) {
        console.error("Erro ao consultar mensagem:", erro.message);

        res.status(500).json({
            erro: "Erro ao consultar mensagem."
        });
    }
});

// CADASTRAR CLIENTE
app.post("/api/clientes", async (req, res) => {
    try {
        const { nome, email, senha } = req.body;

        if (
            typeof nome !== "string" ||
            typeof email !== "string" ||
            typeof senha !== "string" ||
            !nome.trim() ||
            !email.trim() ||
            senha.length < 8
        ) {
            return res.status(400).json({
                erro: "Preencha os campos corretamente. A senha deve ter pelo menos 8 caracteres."
            });
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        const [resultado] = await pool.execute(
            `INSERT INTO clientes (nome, email, senha)
             VALUES (?, ?, ?)`,
            [nome.trim(), email.trim(), senhaHash]
        );

        res.status(201).json({
            mensagem: "Cadastro realizado com sucesso!",
            id: resultado.insertId
        });

    } catch (erro) {
        if (erro.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                erro: "Este e-mail já está cadastrado."
            });
        }

        console.error("Erro ao cadastrar cliente:", erro.message);

        res.status(500).json({
            erro: "Não foi possível realizar o cadastro."
        });
    }
});

// LOGIN DE CLIENTE
app.post("/api/login", async (req, res) => {
    try {
        const { email, senha } = req.body;

        if (
            typeof email !== "string" ||
            typeof senha !== "string" ||
            !email.trim() ||
            !senha
        ) {
            return res.status(400).json({
                erro: "Informe o e-mail e a senha."
            });
        }

        const [clientes] = await pool.execute(
            `SELECT id, nome, email, senha
             FROM clientes
             WHERE email = ?`,
            [email.trim()]
        );

        if (clientes.length === 0) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        const cliente = clientes[0];

        const senhaCorreta = await bcrypt.compare(
            senha,
            cliente.senha
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        res.json({
            mensagem: "Login realizado com sucesso!",
            cliente: {
                id: cliente.id,
                nome: cliente.nome,
                email: cliente.email
            }
        });

    } catch (erro) {
        console.error("Erro no login:", erro.message);

        res.status(500).json({
            erro: "Não foi possível realizar o login."
        });
    }
});


// REGISTRAR RESERVA
app.post("/api/reservas", async (req, res) => {
    try {
        const {
            nome,
            email,
            telefone,
            data_reserva,
            horario,
            quantidade_pessoas
        } = req.body;

        const quantidade = Number(quantidade_pessoas);

        if (
            typeof nome !== "string" ||
            typeof email !== "string" ||
            typeof telefone !== "string" ||
            typeof data_reserva !== "string" ||
            typeof horario !== "string" ||
            !nome.trim() ||
            !email.trim() ||
            !telefone.trim() ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data_reserva) ||
            !/^\d{2}:\d{2}$/.test(horario) ||
            !Number.isInteger(quantidade) ||
            quantidade < 1 ||
            quantidade > 20
        ) {
            return res.status(400).json({
                erro: "Preencha todos os campos corretamente."
            });
        }

        const [resultado] = await pool.execute(
            `INSERT INTO reservas
            (nome, email, telefone, data_reserva, horario, quantidade_pessoas)
            VALUES (?, ?, ?, ?, ?, ?)`,
            [
                nome.trim(),
                email.trim(),
                telefone.trim(),
                data_reserva,
                horario,
                quantidade
            ]
        );

        res.status(201).json({
            mensagem: "Reserva realizada com sucesso!",
            id: resultado.insertId
        });

    } catch (erro) {
        console.error("Erro ao registrar reserva:", erro.message);

        res.status(500).json({
            erro: "Não foi possível realizar a reserva."
        });
    }
});


// INICIAR SERVIDOR
const PORTA = process.env.PORT || 3000;

app.listen(PORTA, () => {
    console.log(`Servidor funcionando na porta ${PORTA}`);
});

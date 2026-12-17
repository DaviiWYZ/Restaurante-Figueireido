
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const pool = require("./db");
const autenticarToken = require("./auth");

const app = express();

app.use(cors());
app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({ extended: false }));

app.use("/CSS", express.static(__dirname + "/CSS"));
app.use("/JS", express.static(__dirname + "/JS"));
app.use("/DATA", express.static(__dirname + "/DATA"));
app.use("/Pages", express.static(__dirname + "/Pages"));
app.use("/Imagens", express.static(__dirname + "/Imagens"));

function bancoConfigurado(res) {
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
        res.status(503).json({
            erro: "Configuração do banco incompleta."
        });

        return false;
    }

    return true;
}

// PÁGINA INICIAL
app.get("/", (req, res) => {
    res.sendFile(__dirname + "/index.html");
});

// TESTAR BANCO
app.get("/api/status", async (req, res) => {
    if (!bancoConfigurado(res)) return;

    try {
        const [resultado] = await pool.query(`
            SELECT
                DATABASE() AS banco,
                (SELECT COUNT(*) FROM usuarios) AS usuarios,
                (SELECT COUNT(*) FROM clientes) AS clientes,
                (SELECT COUNT(*) FROM produtos) AS produtos,
                (SELECT COUNT(*) FROM reservas) AS reservas
        `);

        res.json(resultado[0]);

    } catch (erro) {
        console.error("Erro no banco:", erro.message);

        res.status(500).json({
            erro: "Não foi possível consultar o banco."
        });
    }
});

// LISTAR PRODUTOS DO CARDÁPIO
app.get("/api/produtos", async (req, res) => {
    if (!bancoConfigurado(res)) return;

    try {
        const [produtos] = await pool.execute(
            `SELECT
                id,
                nome,
                descricao,
                preco,
                categoria,
                imagem
             FROM produtos
             WHERE disponivel = TRUE
             ORDER BY id`
        );

        res.status(200).json(produtos);

    } catch (erro) {
        console.error("Erro ao buscar produtos:", erro.message);

        res.status(500).json({
            erro: "Não foi possível carregar os produtos."
        });
    }
});

// CADASTRAR CLIENTE
app.post("/api/clientes", async (req, res) => {
    if (!bancoConfigurado(res)) return;

    let conexao;

    try {
        const { nome, email, senha, telefone, cpf, endereco } = req.body;

        if (
            typeof nome !== "string" ||
            typeof email !== "string" ||
            typeof senha !== "string" ||
            !nome.trim() ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            senha.length < 8
        ) {
            return res.status(400).json({
                erro: "Informe nome, e-mail válido e senha com pelo menos 8 caracteres."
            });
        }

        const senhaHash = await bcrypt.hash(senha, 10);

        conexao = await pool.getConnection();
        await conexao.beginTransaction();

        const [usuario] = await conexao.execute(
            `INSERT INTO usuarios (nome, email, senha, tipo)
             VALUES (?, ?, ?, 'cliente')`,
            [nome.trim(), email.trim(), senhaHash]
        );

        await conexao.execute(
            `INSERT INTO clientes
             (usuario_id, telefone, cpf, endereco)
             VALUES (?, ?, ?, ?)`,
            [
                usuario.insertId,
                telefone || null,
                cpf || null,
                endereco || null
            ]
        );

        await conexao.commit();

        res.status(201).json({
            mensagem: "Cadastro realizado com sucesso!",
            id: usuario.insertId
        });

    } catch (erro) {
        if (conexao) await conexao.rollback();

        if (erro.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                erro: "Este e-mail ou CPF já está cadastrado."
            });
        }

        console.error("Erro no cadastro:", erro.message);

        res.status(500).json({
            erro: "Não foi possível realizar o cadastro."
        });

    } finally {
        if (conexao) conexao.release();
    }
});

// LOGIN
app.post("/api/login", async (req, res) => {
    if (!bancoConfigurado(res)) return;

    try {
        const { email, senha } = req.body;

        if (
            typeof email !== "string" ||
            typeof senha !== "string" ||
            !email.trim() ||
            !senha
        ) {
            return res.status(400).json({
                erro: "Informe e-mail e senha."
            });
        }

        const [usuarios] = await pool.execute(
            `SELECT
                u.id,
                u.nome,
                u.email,
                u.senha,
                u.tipo,
                c.id AS cliente_id
             FROM usuarios u
             LEFT JOIN clientes c ON c.usuario_id = u.id
             WHERE u.email = ?`,
            [email.trim()]
        );

        if (usuarios.length === 0) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        const usuario = usuarios[0];

        const senhaCorreta = await bcrypt.compare(
            senha,
            usuario.senha
        );

        if (!senhaCorreta) {
            return res.status(401).json({
                erro: "E-mail ou senha incorretos."
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(503).json({
                erro: "JWT_SECRET não configurado."
            });
        }

        const token = jwt.sign(
            {
                id: usuario.id,
                cliente_id: usuario.cliente_id,
                tipo: usuario.tipo
            },
            process.env.JWT_SECRET,
            { expiresIn: "2h" }
        );

        res.json({
            mensagem: "Login realizado com sucesso!",
            token,
            usuario: {
                id: usuario.id,
                cliente_id: usuario.cliente_id,
                nome: usuario.nome,
                email: usuario.email,
                tipo: usuario.tipo
            }
        });

    } catch (erro) {
        console.error("Erro no login:", erro.message);

        res.status(500).json({
            erro: "Não foi possível realizar o login."
        });
    }
});

// REGISTRAR CONTATO
app.post("/api/mensagens", async (req, res) => {
    if (!bancoConfigurado(res)) return;

    try {
        const { nome, email, telefone, assunto, mensagem } = req.body;

        if (
            typeof nome !== "string" ||
            typeof email !== "string" ||
            typeof mensagem !== "string" ||
            !nome.trim() ||
            nome.trim().length > 100 ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
            !mensagem.trim() ||
            mensagem.trim().length > 5000
        ) {
            return res.status(400).json({
                erro: "Preencha os campos corretamente."
            });
        }

        const [resultado] = await pool.execute(
            `INSERT INTO contatos
             (nome, email, telefone, assunto, mensagem)
             VALUES (?, ?, ?, ?, ?)`,
            [
                nome.trim(),
                email.trim(),
                telefone || null,
                assunto || null,
                mensagem.trim()
            ]
        );

        res.status(201).json({
            mensagem: "Contato registrado com sucesso!",
            id: resultado.insertId
        });

    } catch (erro) {
        console.error("Erro no contato:", erro.message);

        res.status(500).json({
            erro: "Não foi possível registrar o contato."
        });
    }
});

// CONSULTAR CONTATO PELO ID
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
            `SELECT id, nome, email, telefone, assunto,
                    mensagem, status, criado_em
             FROM contatos
             WHERE id = ?`,
            [id]
        );

        if (resultados.length === 0) {
            return res.status(404).json({
                erro: "Contato não encontrado."
            });
        }

        res.json(resultados[0]);

    } catch (erro) {
        console.error("Erro na consulta:", erro.message);

        res.status(500).json({
            erro: "Não foi possível consultar o contato."
        });
    }
});

// REGISTRAR RESERVA
app.post("/api/reservas", autenticarToken, async (req, res) => {
    if (!bancoConfigurado(res)) return;

    try {
        const {
            data_reserva,
            horario,
            quantidade_pessoas,
            observacoes
        } = req.body;

        const quantidade = Number(quantidade_pessoas);
        const clienteId = req.usuario.cliente_id;

        if (
            !clienteId ||
            typeof data_reserva !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(data_reserva) ||
            typeof horario !== "string" ||
            !/^\d{2}:\d{2}$/.test(horario) ||
            !Number.isInteger(quantidade) ||
            quantidade < 1 ||
            quantidade > 20
        ) {
            return res.status(400).json({
                erro: "Preencha os dados da reserva corretamente."
            });
        }

        const [resultado] = await pool.execute(
            `INSERT INTO reservas
             (cliente_id, data_reserva, horario,
              quantidade_pessoas, observacoes)
             VALUES (?, ?, ?, ?, ?)`,
            [
                clienteId,
                data_reserva,
                horario,
                quantidade,
                observacoes || null
            ]
        );

        res.status(201).json({
            mensagem: "Reserva realizada com sucesso!",
            id: resultado.insertId
        });

    } catch (erro) {
        console.error("Erro na reserva:", erro.message);

        res.status(500).json({
            erro: "Não foi possível realizar a reserva."
        });
    }
});

// CONSULTAR RESERVA PELO ID
app.get("/api/reservas/:id", autenticarToken, async (req, res) => {
    if (!bancoConfigurado(res)) return;

    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                erro: "ID inválido."
            });
        }

        const [reservas] = await pool.execute(
            `SELECT *
             FROM reservas
             WHERE id = ? AND cliente_id = ?`,
            [id, req.usuario.cliente_id]
        );

        if (reservas.length === 0) {
            return res.status(404).json({
                erro: "Reserva não encontrada."
            });
        }

        res.json(reservas[0]);

    } catch (erro) {
        console.error("Erro na consulta:", erro.message);

        res.status(500).json({
            erro: "Não foi possível consultar a reserva."
        });
    }
});

// INICIAR SERVIDOR
const PORTA = process.env.PORT || 3000;

app.listen(PORTA, () => {
    console.log(`Servidor funcionando na porta ${PORTA}`);
});
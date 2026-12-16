
const jwt = require("jsonwebtoken");

// Middleware de autenticação
function autenticarToken(req, res, next) {

    const authHeader = req.headers["authorization"];

    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            mensagem: "Acesso negado. Faça login primeiro."
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (erro, usuario) => {

        if (erro) {
            return res.status(403).json({
                mensagem: "Token inválido ou expirado."
            });
        }

        req.usuario = usuario;

        next();
    });
}

module.exports = autenticarToken;

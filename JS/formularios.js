
const API = "http://localhost:3000";

function exibirMensagem(id, texto, erro = false) {
    const elemento = document.getElementById(id);

    if (!elemento) return;

    elemento.textContent = texto;
    elemento.classList.toggle("erro", erro);
}

document.addEventListener("DOMContentLoaded", () => {

    // CONTATO
    const formContato = document.getElementById("formContato");

    if (formContato) {
        formContato.addEventListener("submit", async (evento) => {
            evento.preventDefault();

            const dados = {
                nome: document.getElementById("nomeContato").value.trim(),
                email: document.getElementById("emailContato").value.trim(),
                mensagem: document.getElementById("mensagemTexto").value.trim()
            };

            try {
                const resposta = await fetch(`${API}/api/mensagens`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(dados)
                });

                const resultado = await resposta.json();

                if (!resposta.ok) {
                    throw new Error(resultado.erro || "Erro ao enviar mensagem.");
                }

                exibirMensagem(
                    "mensagemContato",
                    `Mensagem registrada! ID: ${resultado.id}`
                );

                formContato.reset();

            } catch (erro) {
                exibirMensagem(
                    "mensagemContato",
                    erro.message || "Não foi possível conectar ao servidor.",
                    true
                );
            }
        });
    }

    // CADASTRO DEMONSTRATIVO
    const formCadastro = document.getElementById("formCadastro");

    if (formCadastro) {
        formCadastro.addEventListener("submit", (evento) => {
            evento.preventDefault();

            const senha = document.getElementById("senhaCadastro").value;
            const confirmacao = document.getElementById("confirmarSenha").value;

            if (senha !== confirmacao) {
                exibirMensagem(
                    "mensagemCadastro",
                    "As senhas não coincidem.",
                    true
                );
                return;
            }

            exibirMensagem(
                "mensagemCadastro",
                "Formulário validado. O cadastro real ainda precisa ser implementado."
            );

            formCadastro.reset();
        });
    }

    // LOGIN DEMONSTRATIVO
    const formLogin = document.getElementById("formLogin");

    if (formLogin) {
        formLogin.addEventListener("submit", (evento) => {
            evento.preventDefault();

            exibirMensagem(
                "mensagemLogin",
                "A autenticação ainda não está implementada."
            );
        });
    }
});

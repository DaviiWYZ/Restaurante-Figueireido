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
                    throw new Error(resultado.erro);
                }

                exibirMensagem(
                    "mensagemContato",
                    `Mensagem registrada! ID: ${resultado.id}`
                );

                formContato.reset();

            } catch (erro) {
                exibirMensagem("mensagemContato", erro.message, true);
            }
        });
    }


    // CADASTRO
    const formCadastro = document.getElementById("formCadastro");

    if (formCadastro) {
        formCadastro.addEventListener("submit", async (evento) => {
            evento.preventDefault();

            const nome = document.getElementById("nomeCadastro").value.trim();
            const email = document.getElementById("emailCadastro").value.trim();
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

            try {
                const resposta = await fetch(`${API}/api/clientes`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ nome, email, senha })
                });

                const resultado = await resposta.json();

                if (!resposta.ok) {
                    throw new Error(resultado.erro);
                }

                exibirMensagem(
                    "mensagemCadastro",
                    `Cadastro realizado com sucesso! ID: ${resultado.id}`
                );

                formCadastro.reset();

            } catch (erro) {
                exibirMensagem("mensagemCadastro", erro.message, true);
            }
        });
    }


    // LOGIN
    const formLogin = document.getElementById("formLogin");

    if (formLogin) {
        formLogin.addEventListener("submit", async (evento) => {
            evento.preventDefault();

            const email = document.getElementById("emailLogin").value.trim();
            const senha = document.getElementById("senhaLogin").value;

            try {
                const resposta = await fetch(`${API}/api/login`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, senha })
                });

                const resultado = await resposta.json();

                if (!resposta.ok) {
                    throw new Error(resultado.erro);
                }

                // SALVAR TOKEN E USUÁRIO
                localStorage.setItem("token", resultado.token);
                localStorage.setItem(
                    "usuario",
                    JSON.stringify(resultado.usuario)
                );

                exibirMensagem(
                    "mensagemLogin",
                    `Bem-vindo, ${resultado.usuario.nome}!`
                );

                formLogin.reset();

            } catch (erro) {
                exibirMensagem("mensagemLogin", erro.message, true);
            }
        });
    }


    // RESERVAS
    const formReserva = document.getElementById("formReserva");

    if (formReserva) {
        formReserva.addEventListener("submit", async (evento) => {
            evento.preventDefault();

            const token = localStorage.getItem("token");

            if (!token) {
                exibirMensagem(
                    "mensagemReserva",
                    "Faça login antes de realizar uma reserva.",
                    true
                );
                return;
            }

            const dados = {
                data_reserva: document.getElementById("dataReserva").value,
                horario: document.getElementById("horarioReserva").value,
                quantidade_pessoas: Number(
                    document.getElementById("quantidadePessoas").value
                )
            };

            try {
                const resposta = await fetch(`${API}/api/reservas`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify(dados)
                });

                const resultado = await resposta.json();

                if (!resposta.ok) {
                    throw new Error(resultado.erro);
                }

                exibirMensagem(
                    "mensagemReserva",
                    `Reserva realizada com sucesso! ID: ${resultado.id}`
                );

                formReserva.reset();

            } catch (erro) {
                exibirMensagem("mensagemReserva", erro.message, true);
            }
        });
    }

});
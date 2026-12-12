
document.addEventListener("DOMContentLoaded", () => {

    // CADASTRO
    const formCadastro = document.getElementById("formCadastro");

    if (formCadastro) {
        formCadastro.addEventListener("submit", evento => {
            evento.preventDefault();

            const senha = document.getElementById("senhaCadastro").value;
            const confirmar = document.getElementById("confirmarSenha").value;
            const mensagem = document.getElementById("mensagemCadastro");

            if (senha !== confirmar) {
                mensagem.textContent = "As senhas não são iguais.";
                return;
            }

            mensagem.textContent = "Cadastro enviado com sucesso!";
            formCadastro.reset();
        });
    }

    // LOGIN
    const formLogin = document.getElementById("formLogin");

    if (formLogin) {
        formLogin.addEventListener("submit", evento => {
            evento.preventDefault();

            const mensagem = document.getElementById("mensagemLogin");

            mensagem.textContent =
                "Formulário recebido. A autenticação precisa de um servidor para funcionar.";

            formLogin.reset();
        });
    }

    // CONTATO
    const formContato = document.getElementById("formContato");

    if (formContato) {
        formContato.addEventListener("submit", evento => {
            evento.preventDefault();

            const mensagem = document.getElementById("mensagemContato");

            mensagem.textContent = "Mensagem enviada com sucesso!";
            formContato.reset();
        });
    }

});

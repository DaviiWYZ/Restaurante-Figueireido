const BASE_URL = process.env.API_URL || "http://localhost:3000";

async function enviarRequisicao(url, dados) {
    const resposta = await fetch(`${BASE_URL}${url}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dados)
    });

    return { resposta, corpo: await resposta.json() };
}

async function executar() {
    const valido = await enviarRequisicao("/api/mensagens", {
        nome: "Cliente Teste",
        email: "teste@example.com",
        mensagem: "Mensagem fictícia para teste."
    });

    if (valido.resposta.status !== 201 || !valido.corpo.id) {
        throw new Error("Falha ao salvar mensagem válida.");
    }

    console.log("OK: mensagem salva. ID:", valido.corpo.id);

    const invalido = await enviarRequisicao("/api/mensagens", {
        nome: "Cliente Teste",
        email: "teste@example.com",
        mensagem: "   "
    });

    if (invalido.resposta.status !== 400) {
        throw new Error("Mensagem vazia deveria retornar HTTP 400.");
    }

    console.log("OK: mensagem vazia rejeitada com HTTP 400.");

    const consulta = await fetch(
        `${BASE_URL}/api/mensagens/${valido.corpo.id}`
    );
    const mensagem = await consulta.json();

    if (consulta.status !== 200 || mensagem.id !== valido.corpo.id) {
        throw new Error("Falha ao recuperar mensagem pelo ID.");
    }

    console.log("OK: mensagem recuperada pelo ID.");
}

executar().catch((erro) => {
    console.error("Falha no teste:", erro.message);
    process.exitCode = 1;
});

const BASE_URL = process.env.API_URL || "http://localhost:3000";

async function enviarRequisicao(url, dados) {
    const resposta = await fetch(`${BASE_URL}${url}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dados)
    });

    const corpo = await resposta.json();

    return { resposta, corpo };
}

async function executar() {
    // TESTE DE CONTATO VÁLIDO
    const contato = await enviarRequisicao("/api/contatos", {
        nome: "Cliente Teste",
        email: "teste@example.com",
        mensagem: "Mensagem fictícia para teste."
    });

    if (contato.resposta.status !== 201 || !contato.corpo.id) {
        throw new Error("Falha ao salvar contato válido.");
    }

    console.log("OK: contato salvo. ID:", contato.corpo.id);

    // TESTE DE CONTATO SEM MENSAGEM
    const contatoInvalido = await enviarRequisicao("/api/contatos", {
        nome: "Cliente Teste",
        email: "teste@example.com",
        mensagem: "   "
    });

    if (contatoInvalido.resposta.status !== 400) {
        throw new Error("Contato vazio deveria retornar HTTP 400.");
    }

    console.log("OK: contato sem mensagem rejeitado com HTTP 400.");

    // DATA FICTÍCIA PARA O TESTE DA RESERVA
    const amanha = new Date();
    amanha.setDate(amanha.getDate() + 1);

    const dataReserva = amanha.toISOString().slice(0, 10);

    // TESTE DE RESERVA VÁLIDA
    const reserva = await enviarRequisicao("/api/reservas", {
        nome: "Cliente Teste",
        email: "teste@example.com",
        data_reserva: dataReserva,
        horario: "19:30",
        pessoas: 2
    });

    if (reserva.resposta.status !== 201 || !reserva.corpo.id) {
        throw new Error("Falha ao salvar reserva válida.");
    }

    console.log("OK: reserva salva. ID:", reserva.corpo.id);

    // CONSULTAR RESERVA PELO ID
    const consulta = await fetch(
        `${BASE_URL}/api/reservas/${reserva.corpo.id}`
    );

    const reservaConsultada = await consulta.json();

    if (
        consulta.status !== 200 ||
        reservaConsultada.id !== reserva.corpo.id
    ) {
        throw new Error("Falha ao recuperar reserva pelo ID.");
    }

    console.log("OK: reserva recuperada pelo ID.");

    // TESTE DE RESERVA COM ZERO PESSOAS
    const reservaInvalida = await enviarRequisicao("/api/reservas", {
        nome: "Cliente Teste",
        email: "teste@example.com",
        data_reserva: dataReserva,
        horario: "19:30",
        pessoas: 0
    });

    if (reservaInvalida.resposta.status !== 400) {
        throw new Error("Reserva com zero pessoas deveria retornar HTTP 400.");
    }

    console.log("OK: reserva com zero pessoas rejeitada com HTTP 400.");

    console.log("Todos os testes da API foram concluídos.");
}

executar().catch((erro) => {
    console.error("Falha no teste:", erro.message);
    process.exitCode = 1;
});
import { produtos } from "./produtos.js";

const CHAVE_CARRINHO = "figueireido-carrinho";

// CARREGAR CARRINHO
function carregarCarrinho() {
    try {
        const dados = JSON.parse(
            localStorage.getItem(CHAVE_CARRINHO) || "[]"
        );

        return Array.isArray(dados) ? dados : [];

    } catch {
        return [];
    }
}

// SALVAR CARRINHO
function salvarCarrinho(carrinho) {
    localStorage.setItem(
        CHAVE_CARRINHO,
        JSON.stringify(carrinho)
    );
}

// FORMATAR VALOR
function moeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// MOSTRAR MENSAGEM
function mensagem(texto) {
    const elemento = document.getElementById("mensagemCarrinho");

    if (elemento) {
        elemento.textContent = texto;
    }
}

// ATUALIZAR CARRINHO
function atualizarCarrinho() {
    const lista = document.getElementById("itensCarrinho");

    if (!lista) return;

    const carrinho = carregarCarrinho();

    const contador = document.getElementById("contadorCarrinho");
    const totalElemento = document.getElementById("totalCarrinho");

    lista.replaceChildren();

    let total = 0;
    let quantidadeTotal = 0;

    carrinho.forEach((item) => {
        const subtotal = item.preco * item.quantidade;

        total += subtotal;
        quantidadeTotal += item.quantidade;

        const linha = document.createElement("div");
        linha.className = "item-carrinho";

        const nome = document.createElement("span");
        nome.textContent = item.nome;

        const preco = document.createElement("span");
        preco.textContent = moeda(item.preco);

        const controles = document.createElement("div");
        controles.className = "controles-quantidade";

        const menos = document.createElement("button");
        menos.type = "button";
        menos.textContent = "−";
        menos.setAttribute("aria-label", `Diminuir quantidade de ${item.nome}`);
        menos.dataset.acao = "diminuir";
        menos.dataset.id = item.id;

        const qtd = document.createElement("span");
        qtd.textContent = item.quantidade;

        const mais = document.createElement("button");
        mais.type = "button";
        mais.textContent = "+";
        mais.setAttribute("aria-label", `Aumentar quantidade de ${item.nome}`);
        mais.dataset.acao = "aumentar";
        mais.dataset.id = item.id;

        const remover = document.createElement("button");
        remover.type = "button";
        remover.textContent = "Remover";
        remover.setAttribute("aria-label", `Remover ${item.nome} do carrinho`);
        remover.className = "botao-remover";
        remover.dataset.acao = "remover";
        remover.dataset.id = item.id;

        controles.append(menos, qtd, mais, remover);

        const valor = document.createElement("strong");
        valor.textContent = moeda(subtotal);

        linha.append(nome, preco, controles, valor);

        lista.appendChild(linha);
    });

    if (carrinho.length === 0) {
        lista.textContent = "Seu carrinho está vazio.";
    }

    if (contador) {
        contador.textContent = quantidadeTotal;
    }

    if (totalElemento) {
        totalElemento.textContent = moeda(total);
    }
}

// ADICIONAR PRODUTO
function adicionarProduto(nome) {
    const produto = produtos.find(
        (item) => item.nome === nome
    );

    if (!produto) return;

    const carrinho = carregarCarrinho();

    const existente = carrinho.find(
        (item) => item.id === produto.id
    );

    if (existente) {
        existente.quantidade += 1;
    } else {
        carrinho.push({
            ...produto,
            quantidade: 1
        });
    }

    salvarCarrinho(carrinho);
    atualizarCarrinho();

    mensagem(`${produto.nome} adicionado ao carrinho.`);
}

// EVENTOS DA PÁGINA
document.addEventListener("DOMContentLoaded", () => {

    // BOTÕES DE ADICIONAR
    document.querySelectorAll("[data-adicionar]").forEach((botao) => {
        botao.addEventListener("click", () => {
            adicionarProduto(botao.dataset.adicionar);
        });
    });

    // ALTERAR OU REMOVER PRODUTOS
    const lista = document.getElementById("itensCarrinho");

    if (lista) {
        lista.addEventListener("click", (evento) => {
            const botao = evento.target.closest("button[data-acao]");

            if (!botao) return;

            const id = Number(botao.dataset.id);
            const acao = botao.dataset.acao;

            let carrinho = carregarCarrinho();

            const item = carrinho.find(
                (produto) => produto.id === id
            );

            if (!item) return;

            if (acao === "aumentar") {
                item.quantidade += 1;
            }

            if (acao === "diminuir") {
                item.quantidade -= 1;
            }

            if (acao === "remover" || item.quantidade <= 0) {
                carrinho = carrinho.filter(
                    (produto) => produto.id !== id
                );
            }

            salvarCarrinho(carrinho);
            atualizarCarrinho();
        });
    }

    // LIMPAR CARRINHO
    const limpar = document.getElementById("limparCarrinho");

    if (limpar) {
        limpar.addEventListener("click", () => {
            salvarCarrinho([]);
            atualizarCarrinho();
            mensagem("Carrinho limpo.");
        });
    }

    atualizarCarrinho();
});

import { produtos } from "../DATA/produtos.js";

const CHAVE_CARRINHO = "figueireido-carrinho";

function carregarCarrinho() {
    try {
        const dados = JSON.parse(
            localStorage.getItem(CHAVE_CARRINHO)
        );

        return Array.isArray(dados) ? dados : [];
    } catch {
        return [];
    }
}

function salvarCarrinho(carrinho) {
    localStorage.setItem(
        CHAVE_CARRINHO,
        JSON.stringify(carrinho)
    );
}

function formatarPreco(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function adicionarProduto(nome) {
    const produto = produtos.find(
        item => item.nome === nome
    );

    if (!produto) {
        console.error("Produto não encontrado:", nome);
        return;
    }

    const carrinho = carregarCarrinho();

    const existente = carrinho.find(
        item => item.id === produto.id
    );

    if (existente) {
        existente.quantidade++;
    } else {
        carrinho.push({
            ...produto,
            quantidade: 1
        });
    }

    salvarCarrinho(carrinho);
    atualizarCarrinho();

    mostrarMensagem(
        produto.nome + " adicionado ao carrinho!"
    );
}

function alterarQuantidade(id, valor) {
    const carrinho = carregarCarrinho();

    const produto = carrinho.find(
        item => item.id === id
    );

    if (!produto) return;

    produto.quantidade += valor;

    if (produto.quantidade <= 0) {
        removerProduto(id);
        return;
    }

    salvarCarrinho(carrinho);
    atualizarCarrinho();
}

function removerProduto(id) {
    const carrinho = carregarCarrinho();

    const atualizado = carrinho.filter(
        item => item.id !== id
    );

    salvarCarrinho(atualizado);
    atualizarCarrinho();
}

function limparCarrinho() {
    salvarCarrinho([]);
    atualizarCarrinho();
    mostrarMensagem("Carrinho limpo!");
}

function mostrarMensagem(texto) {
    const mensagem = document.getElementById(
        "mensagemCarrinho"
    );

    if (mensagem) {
        mensagem.textContent = texto;
    }
}

function atualizarCarrinho() {
    const lista = document.getElementById("itensCarrinho");
    const totalElemento = document.getElementById("totalCarrinho");
    const contador = document.getElementById("contadorCarrinho");

    if (!lista) return;

    const carrinho = carregarCarrinho();

    lista.innerHTML = "";

    let total = 0;
    let quantidadeTotal = 0;

    carrinho.forEach(produto => {
        const subtotal = produto.preco * produto.quantidade;

        total += subtotal;
        quantidadeTotal += produto.quantidade;

        const item = document.createElement("div");
        item.className = "item-carrinho";

        const nome = document.createElement("span");
        nome.textContent = produto.nome;

        const preco = document.createElement("span");
        preco.textContent = formatarPreco(produto.preco);

        const diminuir = document.createElement("button");
        diminuir.textContent = "-";
        diminuir.dataset.acao = "diminuir";
        diminuir.dataset.id = produto.id;

        const quantidade = document.createElement("span");
        quantidade.textContent = produto.quantidade;

        const aumentar = document.createElement("button");
        aumentar.textContent = "+";
        aumentar.dataset.acao = "aumentar";
        aumentar.dataset.id = produto.id;

        const remover = document.createElement("button");
        remover.textContent = "Remover";
        remover.dataset.acao = "remover";
        remover.dataset.id = produto.id;

        const subtotalElemento = document.createElement("span");
        subtotalElemento.textContent = formatarPreco(subtotal);

        item.append(
            nome,
            preco,
            diminuir,
            quantidade,
            aumentar,
            remover,
            subtotalElemento
        );

        lista.appendChild(item);
    });

    if (totalElemento) {
        totalElemento.textContent = formatarPreco(total);
    }

    if (contador) {
        contador.textContent = quantidadeTotal;
    }

    if (carrinho.length === 0) {
        lista.textContent = "Seu carrinho está vazio.";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll("[data-adicionar]").forEach(botao => {
        botao.addEventListener("click", () => {
            adicionarProduto(botao.dataset.adicionar);
        });
    });

    const lista = document.getElementById("itensCarrinho");

    if (lista) {
        lista.addEventListener("click", evento => {
            const botao = evento.target.closest("button");

            if (!botao) return;

            const id = Number(botao.dataset.id);
            const acao = botao.dataset.acao;

            if (acao === "aumentar") {
                alterarQuantidade(id, 1);
            }

            if (acao === "diminuir") {
                alterarQuantidade(id, -1);
            }

            if (acao === "remover") {
                removerProduto(id);
            }
        });
    }

    const limpar = document.getElementById("limparCarrinho");

    if (limpar) {
        limpar.addEventListener("click", limparCarrinho);
    }

    atualizarCarrinho();
});

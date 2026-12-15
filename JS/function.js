
const produtos = [
    { nome: "Paillard de filet", preco: 68 },
    { nome: "Risoto de camarão", preco: 48 },
    { nome: "Steak tartare", preco: 82 },
    { nome: "Cheesecake", preco: 62 },
    { nome: "Petit Gâteau", preco: 47 },
    { nome: "Crème brûlée", preco: 39 }
];

const CHAVE = "figueireido-carrinho";

let carrinho = [];

try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (Array.isArray(salvo)) carrinho = salvo;
} catch {
    carrinho = [];
}

function salvar() {
    localStorage.setItem(CHAVE, JSON.stringify(carrinho));
}

function moeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function mensagem(texto) {
    const elemento = document.querySelector("#mensagemCarrinho");
    if (elemento) elemento.textContent = texto;
}

function adicionarCarrinho(nome) {
    const produto = produtos.find(item => item.nome === nome);

    if (!produto) return;

    const existente = carrinho.find(item => item.nome === nome);

    if (existente) {
        existente.quantidade++;
    } else {
        carrinho.push({ ...produto, quantidade: 1 });
    }

    salvar();
    renderizarCarrinho();
    mensagem(`${nome} adicionado ao carrinho.`);
}

function alterarQuantidade(nome, valor) {
    const item = carrinho.find(produto => produto.nome === nome);

    if (!item) return;

    item.quantidade += valor;

    if (item.quantidade <= 0) {
        carrinho = carrinho.filter(produto => produto.nome !== nome);
    }

    salvar();
    renderizarCarrinho();
}

function removerProduto(nome) {
    carrinho = carrinho.filter(item => item.nome !== nome);
    salvar();
    renderizarCarrinho();
}

function renderizarCarrinho() {
    const lista = document.querySelector("#itensCarrinho");
    const totalElemento = document.querySelector("#totalCarrinho");
    const contador = document.querySelector("#contadorCarrinho");

    if (!lista || !totalElemento) return;

    lista.replaceChildren();

    let total = 0;
    let quantidadeTotal = 0;

    if (carrinho.length === 0) {
        const vazio = document.createElement("p");
        vazio.textContent = "Seu carrinho está vazio.";
        lista.appendChild(vazio);
    }

    carrinho.forEach(item => {
        const linha = document.createElement("div");
        linha.className = "item-carrinho";

        const descricao = document.createElement("div");
        const nome = document.createElement("strong");
        nome.textContent = item.nome;

        const subtotal = document.createElement("p");
        subtotal.textContent =
            `${moeda(item.preco)} x ${item.quantidade} = ${moeda(item.preco * item.quantidade)}`;

        descricao.append(nome, subtotal);

        const controles = document.createElement("div");
        controles.className = "controles-quantidade";

        const menos = document.createElement("button");
        menos.type = "button";
        menos.textContent = "-";
        menos.addEventListener("click", () =>
            alterarQuantidade(item.nome, -1)
        );

        const qtd = document.createElement("span");
        qtd.textContent = item.quantidade;

        const mais = document.createElement("button");
        mais.type = "button";
        mais.textContent = "+";
        mais.addEventListener("click", () =>
            alterarQuantidade(item.nome, 1)
        );

        const remover = document.createElement("button");
        remover.type = "button";
        remover.className = "botao-remover";
        remover.textContent = "Remover";
        remover.addEventListener("click", () =>
            removerProduto(item.nome)
        );

        controles.append(menos, qtd, mais, remover);
        linha.append(descricao, controles);
        lista.appendChild(linha);

        total += item.preco * item.quantidade;
        quantidadeTotal += item.quantidade;
    });

    totalElemento.textContent = moeda(total);

    if (contador) contador.textContent = quantidadeTotal;
}

document.addEventListener("DOMContentLoaded", () => {
    renderizarCarrinho();

    document.querySelectorAll("[data-adicionar]").forEach(botao => {
        botao.addEventListener("click", () => {
            adicionarCarrinho(botao.dataset.adicionar);
        });
    });

    const limpar = document.querySelector("#limparCarrinho");

    if (limpar) {
        limpar.addEventListener("click", () => {
            carrinho = [];
            salvar();
            renderizarCarrinho();
            mensagem("Carrinho esvaziado.");
        });
    }
});

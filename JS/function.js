
let produtos = [];

const CHAVE = "figueireido-carrinho";

const imagensProdutos = {
    "Paillard de filet": "../Imagens/imagen1.jpg",
    "Risoto de camarão": "../Imagens/imagen2.jpg",
    "Steak tartare": "../Imagens/imagen3.jpg",
    "Cheesecake": "../Imagens/imagen4.jpg",
    "Petit Gâteau": "../Imagens/imagen5.jpg",
    "Crème brûlée": "../Imagens/imagen6.jpg"
};

let carrinho = [];

try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (Array.isArray(salvo)) carrinho = salvo;
} catch {
    carrinho = [];
}

// SALVAR CARRINHO
function salvar() {
    localStorage.setItem(CHAVE, JSON.stringify(carrinho));
}

// FORMATAR PREÇO
function moeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// MOSTRAR MENSAGEM
function mensagem(texto) {
    const elemento = document.querySelector("#mensagemCarrinho");
    if (elemento) elemento.textContent = texto;
}

// BUSCAR PRODUTOS DO BANCO
async function carregarProdutos() {
    const lista = document.querySelector("#listaProdutos");

    if (!lista) return;

    try {
        const resposta = await fetch("/api/produtos");

        if (!resposta.ok) {
            throw new Error("Erro ao buscar produtos.");
        }

        produtos = await resposta.json();

        lista.replaceChildren();

        if (produtos.length === 0) {
            lista.textContent = "Nenhum produto disponível.";
            return;
        }

        produtos.forEach(produto => {
            const artigo = document.createElement("article");
            artigo.className = "produto";

            const imagem = document.createElement("img");
            imagem.src = produto.imagem || imagensProdutos[produto.nome] || "";
            imagem.alt = produto.nome;

            const nome = document.createElement("h3");
            nome.textContent = produto.nome;

            const descricao = document.createElement("p");
            descricao.textContent = produto.descricao || "";

            const preco = document.createElement("p");
            preco.textContent = moeda(produto.preco);

            const botao = document.createElement("button");
            botao.type = "button";
            botao.textContent = "Adicionar ao carrinho";

            botao.addEventListener("click", () => {
                adicionarCarrinho(produto.nome, Number(produto.preco));
            });

            artigo.append(imagem, nome, descricao, preco, botao);
            lista.appendChild(artigo);
        });

    } catch (erro) {
        console.error("Erro ao carregar produtos:", erro);

        lista.textContent = "Não foi possível carregar o cardápio.";
    }
}

// ADICIONAR AO CARRINHO
function adicionarCarrinho(nome, preco) {
    const existente = carrinho.find(item => item.nome === nome);

    if (existente) {
        existente.quantidade++;
    } else {
        carrinho.push({
            nome,
            preco: Number(preco),
            quantidade: 1
        });
    }

    salvar();
    renderizarCarrinho();
    mensagem(`${nome} adicionado ao carrinho.`);
}

// ALTERAR QUANTIDADE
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

// REMOVER PRODUTO
function removerProduto(nome) {
    carrinho = carrinho.filter(item => item.nome !== nome);

    salvar();
    renderizarCarrinho();
}

// MOSTRAR CARRINHO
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
        menos.addEventListener("click", () => {
            alterarQuantidade(item.nome, -1);
        });

        const qtd = document.createElement("span");
        qtd.textContent = item.quantidade;

        const mais = document.createElement("button");
        mais.type = "button";
        mais.textContent = "+";
        mais.addEventListener("click", () => {
            alterarQuantidade(item.nome, 1);
        });

        const remover = document.createElement("button");
        remover.type = "button";
        remover.className = "botao-remover";
        remover.textContent = "Remover";
        remover.addEventListener("click", () => {
            removerProduto(item.nome);
        });

        controles.append(menos, qtd, mais, remover);
        linha.append(descricao, controles);

        lista.appendChild(linha);

        total += item.preco * item.quantidade;
        quantidadeTotal += item.quantidade;
    });

    totalElemento.textContent = moeda(total);

    if (contador) {
        contador.textContent = quantidadeTotal;
    }
}

// INICIALIZAR
document.addEventListener("DOMContentLoaded", () => {
    carregarProdutos();
    renderizarCarrinho();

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

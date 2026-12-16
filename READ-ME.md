 # Restaurante Figueireido

Projeto web educativo com página institucional, cardápio, carrinho local e API de mensagens.

## Instalação

1. Instale o Node.js.
2. Execute `npm install`.
3. Crie `.env` copiando `.env.example` e preencha `DB_HOST`, `DB_USER`, `DB_PASSWORD` e `DB_NAME` com os dados do seu MySQL. `DB_PORT` e `PORT` podem permanecer com os valores padrão.
4. Importe `database.sql` no MySQL.
5. Execute `npm start`.

## Comandos

- `npm start`: inicia o servidor.
- `npm run test:db`: verifica a conexão com MySQL.
- `npm run test:api`: testa os endpoints de mensagens.
- `npm run check`: verifica a sintaxe dos arquivos JavaScript.
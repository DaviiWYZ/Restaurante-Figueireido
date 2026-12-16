-- Execute no banco correto do projeto Figueireido.
CREATE TABLE IF NOT EXISTS mensagens (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL,
  mensagem TEXT NOT NULL,
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_mensagens_criado_em (criado_em)
);

-- Depois de enviar um contato, consulte usando o ID retornado pelo POST:
-- SELECT id, nome, email, mensagem, criado_em
-- FROM mensagens
-- WHERE id = COLOQUE_AQUI_O_ID;

require("dotenv").config();

const fs = require("fs/promises");
const path = require("path");

const raiz = path.resolve(__dirname, "..");
const caminhoPayload = path.join(raiz, "integracoes", "webhook", "payload.json");

async function enviarWebhook() {
  const webhookUrl = process.env.WEBHOOK_URL;

  if (!webhookUrl) {
    throw new Error("WEBHOOK_URL não encontrada. Configure essa variável no arquivo .env.");
  }

  const conteudo = await fs.readFile(caminhoPayload, "utf8");
  const payload = JSON.parse(conteudo);

  if (!Array.isArray(payload.items)) {
    throw new Error("Payload inválido: o campo items deve ser uma lista.");
  }

  if (payload.items.length === 0) {
    console.log("Não há itens para enviar. O webhook não será chamado.");
    return {
      status: null,
      body: ""
    };
  }

  const resposta = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  const corpo = await resposta.text();

  console.log(`Status HTTP: ${resposta.status}`);
  console.log("Resposta do servidor:");
  console.log(corpo);

  return {
    status: resposta.status,
    body: corpo
  };
}

async function main() {
  try {
    await enviarWebhook();
  } catch (erro) {
    console.error(`Erro: ${erro.message}`);
    process.exitCode = 1;
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  enviarWebhook
};

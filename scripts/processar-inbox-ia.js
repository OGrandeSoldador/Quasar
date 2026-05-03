const fs = require("fs");
const path = require("path");

try {
  require("dotenv").config({ path: path.resolve(__dirname, "..", ".env"), quiet: true });
} catch (error) {
  if (error.code === "MODULE_NOT_FOUND") {
    console.error("Dependencia ausente: instale com `npm install` antes de usar a camada IA.");
    process.exit(1);
  }

  throw error;
}

const rootDir = path.resolve(__dirname, "..");
const entradasDirName = "Indox - ENTRADAS";
const entradaPath = path.join(rootDir, entradasDirName, "entrada-rapida.md");
const instrucoesPath = path.join(rootDir, "ia", "instrucoes-do-agente.md");
const categoriasPath = path.join(rootDir, "ia", "categorias.md");
const planoPath = path.join(rootDir, entradasDirName, "plano-processamento.json");

const planoSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    resumos: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          arquivo: { type: "string" },
          conteudo: { type: "string" },
        },
        required: ["arquivo", "conteudo"],
      },
    },
    flashcards: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          arquivo: { type: "string" },
          pergunta: { type: "string" },
          resposta: { type: "string" },
        },
        required: ["arquivo", "pergunta", "resposta"],
      },
    },
    tarefas: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          arquivo: { type: "string" },
          conteudo: { type: "string" },
        },
        required: ["arquivo", "conteudo"],
      },
    },
    duvidas: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          arquivo: { type: "string" },
          conteudo: { type: "string" },
        },
        required: ["arquivo", "conteudo"],
      },
    },
  },
  required: ["resumos", "flashcards", "tarefas", "duvidas"],
};

function readRequiredFile(filePath) {
  if (!fs.existsSync(filePath)) {
    throw new Error("Arquivo obrigatorio nao encontrado: " + path.relative(rootDir, filePath));
  }

  return fs.readFileSync(filePath, "utf8");
}

function extractOutputText(response) {
  if (response.output_text) {
    return response.output_text;
  }

  const chunks = [];
  for (const output of response.output || []) {
    for (const content of output.content || []) {
      if (content.type === "output_text" && content.text) {
        chunks.push(content.text);
      }
    }
  }

  return chunks.join("");
}

function assertPlanShape(plan) {
  for (const key of ["resumos", "flashcards", "tarefas", "duvidas"]) {
    if (!Array.isArray(plan[key])) {
      throw new Error("Plano invalido: `" + key + "` precisa ser uma lista.");
    }
  }
}

async function loadOpenAI() {
  try {
    const openaiModule = await import("openai");
    return openaiModule.OpenAI || openaiModule.default;
  } catch (error) {
    if (error.code === "ERR_MODULE_NOT_FOUND") {
      console.error("Dependencia ausente: instale com `npm install` antes de usar a camada IA.");
      process.exit(1);
    }

    throw error;
  }
}

async function main() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    console.error("OPENAI_API_KEY nao encontrada. Crie um arquivo .env com base em .env.example.");
    process.exit(1);
  }

  const entrada = readRequiredFile(entradaPath);
  const instrucoes = readRequiredFile(instrucoesPath);
  const categorias = readRequiredFile(categoriasPath);
  const model = process.env.OPENAI_MODEL || "gpt-5-mini";
  const OpenAI = await loadOpenAI();
  const client = new OpenAI({ apiKey });

  const response = await client.responses.create({
    model,
    input: [
      {
        role: "system",
        content: [
          "Voce e a camada de interpretacao do Quasar.",
          "Responda obrigatoriamente em JSON valido, seguindo exatamente o schema solicitado.",
          "Nao altere arquivos finais. Gere apenas um plano de processamento.",
          "Use somente categorias e destinos ja existentes. Se uma categoria nova parecer necessaria, registre em duvidas usando " + entradasDirName + "/revisar.md.",
          "Preserve dados brutos e marque ambiguidades para revisao humana.",
        ].join("\n"),
      },
      {
        role: "user",
        content: [
          "Instrucoes do agente:",
          instrucoes,
          "",
          "Categorias permitidas:",
          categorias,
          "",
          "Entrada bruta em " + entradasDirName + "/entrada-rapida.md:",
          entrada,
          "",
          "Gere um JSON com as chaves resumos, flashcards, tarefas e duvidas.",
          "Cada item deve apontar para o arquivo interno correto na estrutura Quasar.",
        ].join("\n"),
      },
    ],
    text: {
      format: {
        type: "json_schema",
        name: "plano_processamento_quasar",
        description: "Plano de processamento das entradas do Quasar.",
        strict: true,
        schema: planoSchema,
      },
    },
  });

  const outputText = extractOutputText(response);
  if (!outputText) {
    throw new Error("A API nao retornou texto JSON.");
  }

  const plan = JSON.parse(outputText);
  assertPlanShape(plan);
  fs.writeFileSync(planoPath, JSON.stringify(plan, null, 2) + "\n", "utf8");

  console.log("Plano de processamento salvo em " + entradasDirName + "/plano-processamento.json");
}

main().catch((error) => {
  console.error("Falha ao processar entradas com IA:");
  console.error(error.message);
  process.exit(1);
});

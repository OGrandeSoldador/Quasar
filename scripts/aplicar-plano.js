const fs = require("fs");
const path = require("path");
const readline = require("readline");

const rootDir = path.resolve(__dirname, "..");
const entradasDirName = "Indox - ENTRADAS";
const planoPath = path.join(rootDir, entradasDirName, "plano-processamento.json");

function readPlan() {
  if (!fs.existsSync(planoPath)) {
    throw new Error("Plano nao encontrado: " + entradasDirName + "/plano-processamento.json");
  }

  return JSON.parse(fs.readFileSync(planoPath, "utf8"));
}

function resolveInsideRoot(relativePath) {
  if (!relativePath || path.isAbsolute(relativePath)) {
    throw new Error("Caminho invalido no plano: " + relativePath);
  }

  const resolved = path.resolve(rootDir, relativePath);
  const relative = path.relative(rootDir, resolved);

  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    throw new Error("Caminho fora do projeto bloqueado: " + relativePath);
  }

  return resolved;
}

function assertExistingTarget(relativePath) {
  const target = resolveInsideRoot(relativePath);

  if (!fs.existsSync(target)) {
    throw new Error("Arquivo indicado no plano nao existe: " + relativePath);
  }

  return target;
}

function pushAppend(operations, item, content) {
  if (!item || !item.arquivo || !content || !content.trim()) {
    return;
  }

  operations.push({
    arquivo: item.arquivo,
    target: assertExistingTarget(item.arquivo),
    content: content.trim(),
  });
}

function buildOperations(plan) {
  const operations = [];

  for (const item of plan.resumos || []) {
    pushAppend(operations, item, item.conteudo);
  }

  for (const item of plan.flashcards || []) {
    pushAppend(operations, item, "P: " + item.pergunta + "\nR: " + item.resposta);
  }

  for (const item of plan.tarefas || []) {
    pushAppend(operations, item, item.conteudo);
  }

  for (const item of plan.duvidas || []) {
    pushAppend(operations, item, item.conteudo);
  }

  return operations;
}

function uniqueFiles(operations) {
  return [...new Set(operations.map((operation) => operation.arquivo))];
}

function askConfirmation(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim().toLowerCase());
    });
  });
}

function appendOperation(operation) {
  const current = fs.readFileSync(operation.target, "utf8");
  const prefix = current.endsWith("\n") ? "\n" : "\n\n";
  fs.writeFileSync(operation.target, current + prefix + operation.content + "\n", "utf8");
}

async function main() {
  const plan = readPlan();
  const operations = buildOperations(plan);
  const skipConfirmation = process.env.QUASAR_SKIP_APPLY_CONFIRMATION === "1";

  if (operations.length === 0) {
    console.log("Nenhuma alteracao encontrada no plano.");
    return;
  }

  console.log("Arquivos que serao alterados:");
  for (const file of uniqueFiles(operations)) {
    console.log("- " + file);
  }

  if (!skipConfirmation) {
    const answer = await askConfirmation("Aplicar alteracoes? (s/n) ");
    if (answer !== "s") {
      console.log("Aplicacao cancelada.");
      return;
    }
  }

  for (const operation of operations) {
    appendOperation(operation);
  }

  console.log("Alteracoes aplicadas.");
}

main().catch((error) => {
  console.error("Falha ao aplicar plano:");
  console.error(error.message);
  process.exit(1);
});

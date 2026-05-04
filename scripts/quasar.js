const fs = require("fs");
const path = require("path");
const readline = require("readline");
const { spawnSync } = require("child_process");

const rootDir = path.resolve(__dirname, "..");
const entradasDirName = "Indox - ENTRADAS";
const planoPath = path.join(rootDir, entradasDirName, "plano-processamento.json");
const entradaPath = path.join(rootDir, entradasDirName, "entrada-rapida.md");
const historicoPath = path.join(rootDir, entradasDirName, "historico.md");
const logsDir = path.join(rootDir, "logs");
const logPath = path.join(logsDir, "quasar.log");
const npmCommand = process.platform === "win32" ? "npm.cmd" : "npm";
let currentMode = "indefinido";

try {
  require("dotenv").config({ path: path.resolve(__dirname, "..", ".env"), quiet: true });
} catch (error) {
  if (error.code !== "MODULE_NOT_FOUND") {
    throw error;
  }
}

function runCommand(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: rootDir,
    stdio: options.capture ? "pipe" : "inherit",
    encoding: "utf8",
    shell: process.platform === "win32",
    env: {
      ...process.env,
      ...(options.env || {}),
    },
  });

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    const details = options.capture ? result.stderr || result.stdout || "" : "";
    throw new Error([command + " " + args.join(" "), details.trim()].filter(Boolean).join("\n"));
  }

  return result.stdout || "";
}

function appendLog(mode, action, result) {
  fs.mkdirSync(logsDir, { recursive: true });
  const entry = {
    timestamp: new Date().toISOString(),
    modo: mode,
    acao: action,
    resultado: result,
  };

  fs.appendFileSync(logPath, JSON.stringify(entry) + "\n", "utf8");
}

function hasOpenAIKey() {
  return Boolean(process.env.OPENAI_API_KEY && process.env.OPENAI_API_KEY.trim());
}

function readPlan() {
  if (!fs.existsSync(planoPath)) {
    throw new Error("Plano nao encontrado: " + entradasDirName + "/plano-processamento.json");
  }

  return JSON.parse(fs.readFileSync(planoPath, "utf8"));
}

function collectFiles(plan) {
  const files = [];

  for (const item of plan.resumos || []) files.push(item.arquivo);
  for (const item of plan.flashcards || []) files.push(item.arquivo);
  for (const item of plan.tarefas || []) files.push(item.arquivo);
  for (const item of plan.duvidas || []) files.push(item.arquivo);

  return [...new Set(files.filter(Boolean))];
}

function countList(plan, key) {
  return Array.isArray(plan[key]) ? plan[key].length : 0;
}

function showPlanSummary(plan) {
  console.log("");
  console.log("Resumo do plano gerado:");
  console.log("");
  console.log("Arquivos que receberao conteudo:");

  const files = collectFiles(plan);
  if (files.length === 0) {
    console.log("- nenhum arquivo");
  } else {
    for (const file of files) {
      console.log("- " + file);
    }
  }

  console.log("");
  console.log("Quantidades:");
  console.log("- resumos: " + countList(plan, "resumos"));
  console.log("- flashcards: " + countList(plan, "flashcards"));
  console.log("- tarefas: " + countList(plan, "tarefas"));
  console.log("- duvidas: " + countList(plan, "duvidas"));
  console.log("");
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

function moveEntradaToHistorico() {
  const entrada = fs.existsSync(entradaPath) ? fs.readFileSync(entradaPath, "utf8") : "";
  const content = entrada.trim();

  if (!content || content === "# Entrada rapida" || content === "# Entrada r\u00e1pida") {
    fs.writeFileSync(entradaPath, "# Entrada r\u00e1pida\n", "utf8");
    return;
  }

  const section = [
    "## Entrada processada em " + new Date().toISOString(),
    "",
    entrada.trimEnd(),
    "",
  ].join("\n");

  const currentHistory = fs.existsSync(historicoPath) ? fs.readFileSync(historicoPath, "utf8") : "# Historico\n";
  const nextHistory = currentHistory.trimEnd() + "\n\n" + section;

  fs.writeFileSync(historicoPath, nextHistory, "utf8");
  fs.writeFileSync(entradaPath, "# Entrada r\u00e1pida\n", "utf8");
}

async function main() {
  if (!hasOpenAIKey()) {
    const mode = "local";
    currentMode = mode;
    console.log("OPENAI_API_KEY n\u00e3o encontrada. Usando modo local sem IA.");
    console.log("Rodando processamento local seguro...");

    try {
      runCommand(npmCommand, ["run", "processar:inbox"]);
      appendLog(mode, "processar:inbox", "sucesso");
      appendLog(mode, "quasar", "sucesso");
      console.log("Modo local concluido. Revise " + entradasDirName + "/revisar.md. Nenhum arquivo final foi alterado.");
      return;
    } catch (error) {
      appendLog(mode, "processar:inbox", "erro");
      throw error;
    }
  }

  const mode = "ia";
  currentMode = mode;
  console.log("Rodando processamento com IA...");
  try {
    runCommand(npmCommand, ["run", "processar:inbox:ia"]);
    appendLog(mode, "processar:inbox:ia", "sucesso");
  } catch (error) {
    appendLog(mode, "processar:inbox:ia", "erro");
    throw error;
  }

  const plan = readPlan();
  showPlanSummary(plan);

  const answer = await askConfirmation("Aplicar altera\u00e7\u00f5es? (s/n) ");
  if (answer !== "s") {
    console.log("Aplicacao cancelada. Nenhum arquivo final foi alterado.");
    appendLog(mode, "aplicar:plano", "cancelado");
    appendLog(mode, "quasar", "cancelado");
    return;
  }

  try {
    runCommand(npmCommand, ["run", "aplicar:plano"], {
      env: { QUASAR_SKIP_APPLY_CONFIRMATION: "1" },
    });
    appendLog(mode, "aplicar:plano", "sucesso");
  } catch (error) {
    appendLog(mode, "aplicar:plano", "erro");
    throw error;
  }

  try {
    moveEntradaToHistorico();
    appendLog(mode, "arquivar:entrada-rapida", "sucesso");
    appendLog(mode, "quasar", "sucesso");
  } catch (error) {
    appendLog(mode, "arquivar:entrada-rapida", "erro");
    throw error;
  }

  console.log("");
  console.log("Git diff --stat:");
  const safeDirectory = rootDir.replace(/\\/g, "/");
  const diffStat = runCommand("git", ["-c", "safe.directory=" + safeDirectory, "diff", "--stat"], {
    capture: true,
  }).trim();

  console.log(diffStat || "Sem diferencas no git diff.");
}

main().catch((error) => {
  try {
    appendLog(currentMode, "quasar", "erro");
  } catch (_) {
    // Evita esconder o erro original caso o log falhe.
  }

  console.error("Falha ao executar Quasar:");
  console.error(error.message);
  process.exit(1);
});

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const rootDir = path.resolve(__dirname, "..");
const entradaPath = path.join(rootDir, "Indox - ENTRADAS", "entrada-rapida.md");

function hasUsefulContent(content) {
  const usefulLines = content
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .filter((line) => !/^#+\s*entrada rapida\s*$/i.test(line));

  return usefulLines.length > 0;
}

function escapeForCmd(text) {
  return text.replace(/"/g, '\\"').replace(/\r?\n|\r/g, " ");
}

function runCodex(promptText) {
  const promptSeguro = escapeForCmd(promptText);
  const result = spawnSync(`codex exec "${promptSeguro}"`, {
    cwd: rootDir,
    stdio: "inherit",
    shell: true,
  });

  if (result.error) {
    throw result.error;
  }

  return result.status || 0;
}

function runCommand(command, args) {
  const result = spawnSync(command, args, {
    cwd: rootDir,
    stdio: "inherit",
    shell: false,
  });

  if (result.error) {
    throw result.error;
  }

  return result.status || 0;
}

if (!fs.existsSync(entradaPath)) {
  console.log("Entrada nao encontrada: Indox - ENTRADAS/entrada-rapida.md");
  process.exit(0);
}

const entrada = fs.readFileSync(entradaPath, "utf8");

if (!hasUsefulContent(entrada)) {
  console.log("Nao ha entrada util em Indox - ENTRADAS/entrada-rapida.md.");
  process.exit(0);
}

const prompt = `
Atualizar Quasar em modo Codex-first.

Tarefas:
- Ler Indox - ENTRADAS/entrada-rapida.md.
- Ler ia/instrucoes-do-agente.md.
- Ler ia/categorias.md.
- Organizar o conteudo nos arquivos corretos do projeto.
- Criar flashcards quando fizer sentido.
- Mover duvidas para Indox - ENTRADAS/revisar.md.
- Nao apagar a entrada original.
- Nao criar categorias novas sem registrar sugestao em revisao.
- Mostrar resumo final das alteracoes.
`.trim();

const gitCommand = process.platform === "win32" ? "git.exe" : "git";

const codexStatus = runCodex(prompt);
const diffStatus = runCommand(gitCommand, ["diff", "--stat"]);

if (codexStatus !== 0) {
  process.exit(codexStatus);
}

process.exit(diffStatus);

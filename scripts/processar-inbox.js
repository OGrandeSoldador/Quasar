const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const entradasDirName = "Indox - ENTRADAS";
const entradaPath = path.join(rootDir, entradasDirName, "entrada-rapida.md");
const revisarPath = path.join(rootDir, entradasDirName, "revisar.md");

const START_MARKER = "<!-- quasar:processamento-pendente:start -->";
const END_MARKER = "<!-- quasar:processamento-pendente:end -->";

function readFile(filePath, fallback = "") {
  if (!fs.existsSync(filePath)) {
    return fallback;
  }

  return fs.readFileSync(filePath, "utf8");
}

function normalizeLines(markdown) {
  return markdown
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"));
}

function isTaskLine(line) {
  return line.startsWith("- ") && !line.toLowerCase().includes("comprar");
}

function isShoppingLine(line) {
  return line.toLowerCase().includes("comprar");
}

function isQuestionOrDoubt(line) {
  const text = line.toLowerCase();
  return (
    text.includes("duvida") ||
    text.includes("confundo") ||
    text.includes("talvez") ||
    text.includes("revisar")
  );
}

function isStudyLine(line) {
  const text = line.toLowerCase();
  return (
    text.includes("aprendi") ||
    text.includes("estudo") ||
    text.includes("crase") ||
    text.includes("webhook")
  );
}

function cleanupListItem(line) {
  return line.replace(/^- /, "").trim();
}

function buildSuggestedOutput(entrada) {
  const lines = normalizeLines(entrada);

  const tarefas = [];
  const duvidas = [];
  const resumo = [];
  const flashcards = [];

  for (const line of lines) {
    const item = cleanupListItem(line);

    if (isShoppingLine(line)) {
      tarefas.push("Separar item de compra: " + item.replace(/^comprar\s+/i, ""));
      continue;
    }

    if (isTaskLine(line)) {
      tarefas.push(item);
      continue;
    }

    if (isQuestionOrDoubt(line)) {
      duvidas.push(item);
    }

    if (isStudyLine(line)) {
      resumo.push(item);
    }
  }

  if (resumo.length === 0) {
    resumo.push("Revisar a entrada manual e extrair possiveis notas de estudo.");
  }

  for (const item of resumo) {
    flashcards.push({
      pergunta: "Criar pergunta objetiva a partir de: " + item,
      resposta: "Preencher resposta apos revisao humana ou processamento por IA.",
    });
  }

  if (tarefas.length === 0) {
    tarefas.push("Nenhuma tarefa detectada automaticamente.");
  }

  if (duvidas.length === 0) {
    duvidas.push("Nenhuma duvida detectada automaticamente.");
  }

  return { resumo, flashcards, tarefas, duvidas };
}

function formatSection(output) {
  const now = new Date().toISOString();
  const lines = [
    START_MARKER,
    "## Processamento pendente",
    "",
    "Gerado automaticamente por `npm run processar:inbox` em `" + now + "`.",
    "",
    "Este bloco e uma sugestao inicial sem uso de API externa. Ele nao altera os arquivos finais.",
    "",
    "### Resumo",
    "",
    ...output.resumo.map((item) => "- " + item),
    "",
    "### Flashcards",
    "",
    ...output.flashcards.flatMap((card) => [
      "- P: " + card.pergunta,
      "  R: " + card.resposta,
    ]),
    "",
    "### Tarefas",
    "",
    ...output.tarefas.map((item) => "- [ ] " + item),
    "",
    "### Duvidas",
    "",
    ...output.duvidas.map((item) => "- #revisar " + item),
    END_MARKER,
    "",
  ];

  return lines.join("\n");
}

function upsertSection(markdown, section) {
  if (!markdown.trim()) {
    return "# Revisar\n\n" + section;
  }

  const start = markdown.indexOf(START_MARKER);
  const end = markdown.indexOf(END_MARKER);

  if (start !== -1 && end !== -1 && end > start) {
    const before = markdown.slice(0, start).trimEnd();
    const after = markdown.slice(end + END_MARKER.length).trimStart();
    return [before, section.trimEnd(), after].filter(Boolean).join("\n\n") + "\n";
  }

  return markdown.trimEnd() + "\n\n" + section;
}

function main() {
  const entrada = readFile(entradaPath);
  const revisar = readFile(revisarPath, "# Revisar\n");
  const output = buildSuggestedOutput(entrada);
  const section = formatSection(output);
  const nextRevisar = upsertSection(revisar, section);

  fs.writeFileSync(revisarPath, nextRevisar, "utf8");

  console.log("Processamento pendente gerado em " + entradasDirName + "/revisar.md");
}

main();

# Configuração da IA — Quasar

## Papel da IA

A IA usada neste MVP é o Codex dentro do VS Code.

O código não chama API de IA.  
A IA deve ler os arquivos do projeto, interpretar a entrada e atualizar apenas o payload da integração.

---

## Fluxo

1. Ler `entrada.md`
2. Ler `categorias/tarefas.md`
3. Ler `integracoes/webhook/config.md`
4. Identificar tarefas, ações ou lembretes práticos
5. Gerar o JSON no formato exigido pelo webhook
6. Atualizar somente `integracoes/webhook/payload.json`

---

## Regras

- Não apagar `entrada.md`
- Não enviar webhook automaticamente
- Não inventar tarefas
- Não criar informação que não esteja na entrada
- Ignorar reflexões, estudos e ideias que não sejam ações práticas
- Se não encontrar tarefas, gerar `items: []`
- Manter o JSON válido
- Usar `source: "quasar"`
- Usar `category: "tarefas"`

---

## Formato de saída

Atualizar `integracoes/webhook/payload.json` com:

```json
{
  "source": "quasar",
  "category": "tarefas",
  "items": [
    {
      "type": "task",
      "title": "string",
      "description": "string",
      "dueDate": "",
      "source": "quasar"
    }
  ]
}
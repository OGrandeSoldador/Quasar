# Quasar

MVP local para transformar anotações brutas em payloads de tarefas e enviá-los para um webhook.

## Fluxo manual com Codex

1. Escreva uma anotação em `entrada.md`.
2. Peça ao Codex:
   "Atualize o payload do webhook usando as regras do Quasar."
3. Confira `integracoes/webhook/payload.json`.
4. Rode:
   npm run enviar:webhook

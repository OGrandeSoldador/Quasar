# Integração: Webhook

Esta integração envia tarefas detectadas para uma URL HTTP externa.

Endpoint:
- Variável de ambiente: WEBHOOK_URL

Método:
- POST

Headers:
- Content-Type: application/json

Formato esperado do payload:

{
  "source": "quasar",
  "category": "tarefas",
  "items": [
    {
      "type": "task",
      "title": "string",
      "description": "string",
      "dueDate": "YYYY-MM-DD ou vazio",
      "source": "quasar"
    }
  ]
}

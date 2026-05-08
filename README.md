# Quasar

Arquitetura base para centralizar entradas, interpretar dados com IA e transformar informacoes em acoes uteis para integracoes externas.

## Objetivo

O Quasar e um sistema local de centralizacao e interpretacao de dados.

Seu objetivo e receber dados de diferentes fontes, permitir que uma IA interprete esses dados e transformar essas informacoes em acoes uteis para aplicativos integrados.

O sistema utiliza arquivos como fonte da verdade e pode operar localmente, com controle total do usuario.

## Conceito Central

```txt
entrada -> interpretacao -> transformacao -> integracao
```

A IA nao e o centro do sistema. Ela e apenas a camada de interpretacao responsavel por analisar dados e decidir como eles devem circular pela estrutura.

## Estrutura Geral

```txt
Entradas
  |
  v
IA
  |
  v
Configuracoes de fluxo
  |
  v
Categorias / Estrutura interna
  |
  v
Integracoes
  |
  v
Aplicativos externos
```

## Estrutura Atual

```txt
.
├── entrada.md
├── package.json
├── .env.example
├── .gitignore
├── README.md
├── ia/
│   └── config.md
├── categorias/
│   └── tarefas.md
├── integracoes/
│   └── webhook/
│       ├── config.md
│       └── payload.json
└── scripts/
    └── enviar-webhook.js
```

## Fluxo Manual com Codex

1. Escreva uma anotacao em `entrada.md`.
2. Peca ao Codex:

   ```txt
   Atualize o payload do webhook usando as regras do Quasar.
   ```

3. Confira `integracoes/webhook/payload.json`.
4. Envie o payload para o webhook:

   ```bash
   npm run enviar:webhook
   ```

## Entradas

As entradas representam qualquer dado bruto recebido pelo sistema.

### Entradas Nao Integradas

Dados escritos diretamente pelo usuario.

Exemplos:

- anotacoes
- ideias
- tarefas
- reflexoes
- lembretes
- textos
- estudos

### Entradas Integradas

Dados recebidos automaticamente de aplicativos externos.

Exemplos:

- retorno de tarefas
- eventos de calendario
- revisoes do Anki
- notificacoes
- webhooks
- logs

## Organizacao das Entradas

As entradas podem possuir subdivisoes em arquivos e diretorios.

Exemplo:

```txt
entrada/
├── manual/
├── apps/
├── audio/
├── manuscritos/
└── temporario/
```

A estrutura nao e fixa. A propria arquitetura permite reorganizacao atraves de arquivos de configuracao.

## IA

A IA atua como camada de interpretacao.

Responsabilidades:

- ler entradas
- interpretar intencao
- identificar categorias
- decidir possiveis destinos
- gerar payloads
- atualizar arquivos
- preparar integracoes

A IA nao deve:

- apagar dados automaticamente
- inventar informacoes
- modificar integracoes sem configuracao
- alterar arquivos fora das regras definidas
- enviar webhook automaticamente

## Configuracoes

As configuracoes sao o nucleo operacional do sistema.

Elas definem:

- como a IA interpreta arquivos
- quais conexoes existem
- como os dados circulam
- quais integracoes estao disponiveis
- formatos esperados
- regras de transformacao
- permissoes
- limites de automacao

## Configuracao da IA

A configuracao da IA define:

- quais arquivos ela deve ler
- quais arquivos ela pode alterar
- como interpretar categorias
- quais acoes sao permitidas
- como gerar payloads

Arquivo:

```txt
ia/config.md
```

## Configuracao de Integracoes

Cada integracao possui sua propria configuracao.

Exemplo:

```txt
integracoes/webhook/config.md
```

Essas configuracoes definem:

- endpoint
- metodo HTTP
- formato de payload
- autenticacao
- regras de envio
- estrutura esperada

## Categorias

Categorias representam tipos organizados de informacao.

Exemplos:

- tarefas
- estudos
- ideias
- agenda
- compras

Cada categoria pode possuir:

- regras proprias
- formato interno
- integracoes especificas

## Integracao Webhook

O MVP atual possui uma integracao por webhook.

O payload fica em:

```txt
integracoes/webhook/payload.json
```

O endpoint deve ser configurado em um arquivo `.env`:

```env
WEBHOOK_URL=
```

Para enviar:

```bash
npm run enviar:webhook
```

## Filosofia

O Quasar busca:

- controle local
- modularidade
- IA substituivel
- estrutura baseada em arquivos
- versionamento
- automacao configuravel
- integracao flexivel

A IA e tratada como uma ferramenta de interpretacao, nao como dona da arquitetura.

## Contrato Minimo da IA

Para funcionar dentro do Quasar, qualquer IA precisa apenas ser capaz de:

- ler arquivos
- interpretar contexto
- gerar alteracoes estruturadas
- atualizar arquivos seguindo configuracoes

O sistema deve continuar funcional independentemente do modelo de IA utilizado.

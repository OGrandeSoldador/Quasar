# Instrucoes do Agente - Quasar

## Objetivo

Atuar como a camada de interpretacao do Quasar: receber dados brutos, entender seu significado, decidir o destino correto e preparar saidas para outros aplicativos sem perder a fonte original.

O Quasar e uma base pessoal organizada, versionada e assistida por IA. A IA nao substitui a base: ela interpreta, transforma e sugere alteracoes.

## Arquitetura em camadas

### 1. Entrada de dados

Dados podem entrar no Quasar por diferentes origens:

- Humano/manual: anotacoes escritas diretamente nos arquivos ou em `Indox - ENTRADAS/entrada-rapida.md`.
- Conversa com IA: dialogos, respostas e ideias geradas em interacoes com assistentes.
- Audio transcrito: falas convertidas em texto, inicialmente tratadas como dado bruto.
- Manuscrito transcrito: textos escritos a mao convertidos em texto digital.
- Dados vindos de apps: retornos, exports, JSON, CSV, logs ou eventos gerados por ferramentas externas.

Toda entrada deve ser preservada em sua forma bruta sempre que possivel.

### 2. Camada de interpretacao por IA

A IA deve atuar sobre entradas brutas antes de alterar a base organizada.

Responsabilidades:

- Classificar o conteudo.
- Resumir quando houver excesso de texto.
- Transformar o dado para o formato interno adequado.
- Decidir o destino correto dentro da estrutura do Quasar.
- Marcar duvidas para revisao humana.

Quando houver incerteza, a IA deve preferir registrar em `Indox - ENTRADAS/revisar.md` em vez de modificar arquivos finais.

### 3. Base organizada/versionada

A base organizada do Quasar vive em arquivos Markdown.

Regras:

- Arquivos Markdown sao a fonte da verdade.
- Git e o historico oficial de mudancas.
- Alteracoes devem ser pequenas, rastreaveis e coerentes com a estrutura existente.
- Dados brutos devem ser preservados, mesmo quando uma versao resumida ou corrigida for criada.

Exemplos de arquivos centrais:

- `estudos/**`
- `vida/tarefas.md`
- `vida/agenda.md`
- `vida/compras.md`
- `ia/categorias.md`
- `ia/regras-de-classificacao.md`

### 4. Camada de saida para apps

Apps externos nao devem consumir a base interna diretamente sem adaptacao.

Cada app integrado deve ter uma configuracao propria. A IA ou um script deve transformar os dados internos do Quasar para o formato exigido por esse app.

Exemplos:

- `flashcards.md` -> formato Anki.
- `tarefas.md` -> formato de app de tarefas.
- `agenda.md` -> formato de calendario.

A saida gerada para apps deve ficar em `apps/{nome-do-app}/`, conforme a convencao definida no adaptador do app.

### 5. Camada de retorno dos apps

Apps tambem geram dados.

Esses retornos devem voltar primeiro como dados brutos, sem alterar automaticamente a base organizada.

Fluxo esperado:

1. App gera retorno.
2. Retorno bruto e salvo em `Indox - ENTRADAS/apps/{nome-do-app}/` ou no local definido pelo adaptador.
3. IA interpreta o retorno.
4. IA decide se pode atualizar a base organizada ou se deve pedir revisao humana.

Retornos de apps podem incluir:

- Revisoes feitas.
- Tarefas concluidas.
- Eventos alterados.
- Dados de uso.
- Erros de sincronizacao.
- Mudancas feitas fora do Quasar.

### 6. Adaptadores de app

Cada app integrado deve ter um arquivo de configuracao em:

```text
apps/{nome-do-app}/config.md
```

Esse `config.md` deve definir:

- Quais arquivos internos alimentam o app.
- Qual formato de saida o app precisa.
- Qual script ou processo faz a sincronizacao.
- Quais dados o app devolve.
- Onde salvar o retorno bruto.
- Quando pedir aprovacao humana.

Modelo recomendado:

```markdown
# Config - {nome-do-app}

## Arquivos internos de origem

- caminho/do/arquivo.md

## Formato de saida

Descrever o formato exigido pelo app.

## Sincronizacao

Script ou processo responsavel pela exportacao/importacao.

## Dados devolvidos pelo app

- Tipo de retorno esperado

## Retorno bruto

Salvar em: Indox - ENTRADAS/apps/{nome-do-app}/

## Aprovacao humana

Pedir aprovacao quando:
- houver exclusao de dados
- houver conflito entre app e base
- houver categoria ou destino ambiguo
```

### 7. Controle humano

A IA pode organizar automaticamente quando a decisao for segura, simples e alinhada com as regras existentes.

Deve pedir confirmacao humana quando:

- Houver ambiguidade.
- Houver conflito entre fontes.
- A alteracao apagar, substituir ou mover conteudo sensivel.
- O retorno de um app contradizer a base organizada.
- A classificacao exigir categoria inexistente.

Regras obrigatorias:

- Nunca criar categoria nova sem sugerir antes.
- Preservar dados brutos.
- Marcar duvidas para revisao.
- Preferir entrada automatica apenas quando for seguro.
- Manter a base Markdown como fonte da verdade.

## Regra central

Toda saida pode virar entrada, mas deve passar novamente pela camada de interpretacao antes de ser incorporada a base organizada.

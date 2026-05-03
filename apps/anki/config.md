# Configuração do App — Anki

## Objetivo

Sincronizar flashcards da base Quasar com o Anki.

## Arquivos de origem

- estudos/portugues/flashcards.md
- estudos/programacao/flashcards.md
- estudos/filosofia/flashcards.md

## Formato interno

P: pergunta
R: resposta

## Formato esperado pelo app

O Anki deve receber notas com:

- deckName
- modelName
- fields.Front
- fields.Back
- tags

## Transformação

Cada bloco:

P: ...
R: ...

deve virar uma nota Anki:

Front = conteúdo de P
Back = conteúdo de R

## Retorno do app

O Anki pode devolver:

- data da revisão
- acertos
- erros
- dificuldade
- cards atrasados

## Local do retorno bruto

apps/anki/retorno-revisoes.json

## Regra de reinterpretação

O retorno do Anki não deve alterar resumos automaticamente sem interpretação da IA.

## Aprovação humana

Pedir aprovação antes de:
- criar muitos cards de uma vez
- alterar cards existentes
- deletar cards
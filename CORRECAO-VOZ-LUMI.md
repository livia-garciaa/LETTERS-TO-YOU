# Correção da voz da Lumi no ateliê

## O que foi corrigido

1. Ao sair da página inicial e entrar no ateliê, a voz que ainda estivesse tocando na página inicial agora é interrompida imediatamente.
2. O temporizador da fala de boas-vindas também é cancelado ao sair da página inicial. Isso impede que a fala comece atrasada já dentro do ateliê.
3. Ao entrar no ateliê, a Lumi volta a apresentar a etapa de modelos/climas com o áudio contextual `lumi-ajuda-escolha-clima.mp3`.
4. Ao retomar um rascunho, a Lumi apresenta a etapa em que a pessoa está, usando a fala contextual correspondente.

## O que foi preservado

- Os arquivos de áudio não foram alterados.
- O tutorial completo da central de ajuda continua usando os áudios `lumi-tutorial-*.mp3`.
- As demais falas e interações da Lumi permanecem como estavam.
- Nenhuma funcionalidade de escrita, personalização, compartilhamento ou PDF foi modificada.

## Verificações

- `node --check js/app.js`: aprovado.
- `node --check js/lumi-voice.js`: aprovado.
- Arquivos de áudio da apresentação inicial e da etapa de climas presentes no pacote.
- Alteração de código concentrada em `js/app.js`.

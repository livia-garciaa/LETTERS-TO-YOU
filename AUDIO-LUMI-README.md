# Voz da Lumi — LETTERS TO YOU

Os MP3 recebidos foram normalizados para a extensão `.mp3` e colocados em `assets/audio/lumi/`. A aplicação carrega cada arquivo sob demanda.

## Organização
- `lumi-boas-vindas.mp3`: toca ao entrar pela tela de abertura.
- `lumi-ajuda-*.mp3`: falas contextuais ao entrar em cada etapa e abertura da central de ajuda.
- `lumi-tutorial-*.mp3`: explicações faladas do tutorial, individualmente ou em sequência.
- `lumi-dialogo-*.mp3`, `lumi-piada-*.mp3`, `lumi-musica-favorita.mp3`, `lumi-trabalho-de-guardia.mp3` e `lumi-cartinhas-especiais.mp3`: interações da página inicial.
- `lumi-*-oficial.mp3`: reações curtas da Lumi.

## Mastigação oficial
O arquivo `lumi-mastigacao-oficial.mp3` é o áudio enviado e aprovado para a mastigação da Lumi (5,04 segundos). Ele é reproduzido quando a pessoa oferece um alimento, e a abertura da boca acompanha o envelope de energia desse próprio áudio. O botão `Sons` também interrompe a mastigação.

## Controles
O botão `Sons` também silencia a voz da Lumi. `Música` continua controlando exclusivamente a trilha ambiente original.

- `lumi-mastigacao-oficial.mp3`: efeito aprovado de mastigação delicada; reproduzido ao oferecer alimentos e sincronizado com a animação de mastigar.
- `js/lumi-mouth-cues.js`: envelopes de energia pré-analisados dos MP3, usados para sincronizar a abertura da boca com a intensidade da voz e suas pausas.

## Encerramento
- `lumi-despedida.mp3` — despedida oficial da Lumi, gravada pela autora. Toca na tela rosada de encerramento, com a mascote centralizada; tulipas e cartinhas caem ao fundo.
- Na tela de despedida, a voz é direcionada ao segundo ponto de montagem da Lumi (`#farewellLumi`), com o mesmo rig e a mesma aparência da mascote principal.

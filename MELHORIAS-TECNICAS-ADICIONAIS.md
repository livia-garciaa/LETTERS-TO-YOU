# Revisão técnica adicional — 25/12/2026

## Alterações realizadas
- `js/sala-lumi.js`: falhas temporárias ao preparar flores, céu ou ilustrações deixam de prender promessas rejeitadas em cache. Uma nova tentativa é possível.
- `js/sala-lumi.js`: o indicador de carregamento é liberado tanto em sucesso quanto em erro; novas tentativas têm intervalo mínimo de 5 segundos, evitando repetição incessante em cenários com problemas.
- `js/sala-lumi.js`: observação de alterações de classes ignora elementos opcionais ausentes, evitando exceções durante inicialização.
- `js/entrada-media.js`: se o script de cache abrir mas não disponibilizar o conteúdo esperado, o carregador permite nova tentativa.

## Preservado
- Imagens, áudio, fontes, textos, animações, efeitos e layout não foram editados.
- Ordem dos scripts de cenário, formato das cartas e armazenamento local foram mantidos.

## Verificações locais
- `node tests/verificar.cjs`: 9 verificações passaram.
- `node --check` dos arquivos JavaScript: sintaxe válida.

## Ainda não verificado
- Aparência, desempenho real, WebGL e interações em navegadores/dispositivos reais. Essas verificações precisam ser feitas antes de atribuir nota máxima.

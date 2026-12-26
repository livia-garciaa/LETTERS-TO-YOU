# Melhorias de código — 25/12/2026

Alterações pontuais sem substituir a identidade visual ou os arquivos de animação gerados.

- **Rascunhos:** leitura e gravação toleram armazenamento desativado, cheio ou bloqueado. Registros inválidos e datas inconsistentes são descartados sem interromper a interface. `write()` retorna `false` quando não foi possível persistir.
- **Entrada:** evita atribuir fonte vazia ao vídeo, respeita economia de dados ao carregar o cache visual e retoma o vídeo ao desligar a preferência de movimento reduzido (quando apropriado).
- **Cenas:** falha ao decodificar uma pintura não fica permanentemente presa no cache; uma próxima tentativa pode recuperá-la.

## Observações

- `js/sala-local.js` e `js/abertura-pronta.js` contêm imagens codificadas para compatibilidade com `file://`; não foram reformatados nem removidos.
- Os testes de navegador, desempenho e regressão visual **não foram executados**; validar os fluxos de cartas, rascunhos, entrada e cenários antes da publicação.

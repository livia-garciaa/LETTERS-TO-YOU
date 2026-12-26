# Letters To You — registro de revisão

**Situação:** publicado no GitHub e no site do LIMEN.

## Conteúdo desta pasta
A versão atual reúne os ajustes de privacidade, as correções nas falas da Lumi e a reorganização do código.

## Evidências existentes
- Verificações anteriores reportaram sintaxe JavaScript, estrutura HTML/CSS, IDs, referências locais e presença dos recursos.
- As funções de rascunho, bloqueio na leitura de cartas recebidas, finalização e expiração foram verificadas isoladamente em revisão anterior.
- A correção da voz da Lumi foi revisada estaticamente no `app.js`; as falas e os áudios locais correspondentes foram conferidos.

## Ainda precisa de conferência manual
- Testar interrupção da fala inicial ao entrar no ateliê.
- Testar apresentação dos climas e retomada de rascunho.
- Criar rascunho, sair, voltar, continuar e descartar.
- Confirmar que carta recebida por link não preenche nem grava o editor.
- Testar link mágico em outro navegador/dispositivo, finalização e PDF.
- Conferir console, áudio e animações no navegador.

**Limite da revisão:** não há, neste pacote de organização, um novo teste completo de ponta a ponta no navegador.

## Nova revisão de otimização

Consulte MELHORIAS-E-TESTES.md. A versão atual recebeu módulos separados, carregamento de cenas sob demanda, refinamentos móveis, modo local sem rascunho e validação ampliada de links. Os testes de lógica foram aprovados; o fluxo completo no navegador permanece pendente.

## Revisão consolidada

Consulte `REVISAO-CONSOLIDADA.md` para consultar a base escolhida, a refatoração e os limites da validação.

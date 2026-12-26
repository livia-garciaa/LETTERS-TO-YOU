# Atualização de privacidade — LETTERS TO YOU

## O que foi corrigido

O link mágico carrega a carta dentro do próprio endereço, na parte `#letter=`. Na versão anterior, a página de recebimento colocava esse conteúdo nos campos do editor e chamava a rotina de atualização, que gravava os dados em uma chave genérica do `localStorage`. Assim, uma carta recebida podia acabar reaparecendo no módulo de escrita daquele navegador.

A página de recebimento agora cria uma cópia isolada da folha para a animação do envelope. Os campos e a prévia do editor do destinatário são limpos, e a rota de recebimento não pode gravar rascunhos.

## Como os rascunhos funcionam agora

- O texto e as personalizações são salvos automaticamente apenas no armazenamento local do navegador em uso.
- Ao voltar ao ateliê, a pessoa escolhe entre continuar o rascunho ou descartá-lo. O aviso não mostra nomes nem trechos da carta.
- Sair do ateliê ou fechar a página mantém o rascunho privado para uma possível retomada no mesmo navegador, exceto quando o modo sem rascunho está ativo.
- A opção “Não salvar esta carta no dispositivo” limpa o rascunho atual e impede novas gravações até ser desmarcada ou a página ser recarregada.
- O rascunho expira após 30 dias sem atualização.
- “Finalizar e limpar rascunho” apaga o rascunho armazenado, mas mantém a carta aberta na etapa atual para compartilhar ou gerar o PDF. Se a pessoa editar depois, um novo rascunho será criado.
- Uma carta nova começa com os campos vazios.

## Limites importantes de privacidade

O projeto é estático e não tem autenticação nem armazenamento em servidor. Portanto, rascunhos não são sincronizados pelo projeto entre dispositivos ou navegadores. Eles ficam no perfil local do navegador atual. Em um aparelho ou perfil de navegador compartilhado, outra pessoa ainda pode escolher “Continuar rascunho”; por isso, o diálogo oferece “Descartar e começar nova” e recomenda descartar antes de entregar o aparelho.

O conteúdo do link mágico continua codificado/compactado na URL, mas não criptografado. Quem tiver o link poderá ler a carta, como esperado em um compartilhamento.

Na primeira abertura desta versão, a chave antiga `lettersToYouDraftV4` é apagada. A versão anterior não registrava se o conteúdo era um rascunho próprio ou uma carta recebida, então não era seguro migrar esses dados. Isso também significa que rascunhos antigos dessa chave não serão recuperados.

## Arquivos alterados

- `js/app.js` — isolamento da página de recebimento, armazenamento privado, retomada, descarte, expiração e finalização.
- `index.html` — diálogos de retomada/finalização e botão de limpeza.
- `css/responsividade-privacidade.css` e demais folhas do ateliê — estilos dos diálogos e controles de privacidade.
- `README.md` — documentação atualizada.

## Atualizar pelo GitHub Desktop

1. Faça uma cópia de segurança da pasta local do repositório.
2. No GitHub Desktop, use **Repository → Show in Explorer** para abrir a pasta local correta.
3. Extraia este pacote em uma pasta temporária.
4. Abra a pasta `Letters-to-You` extraída e aplique a atualização em uma cópia limpa do repositório, incluindo as remoções dos módulos substituídos. Use uma cópia do repositório atualizada e sem merge em andamento; se houver divergências no histórico Git, não tente mesclar os arquivos automaticamente.
5. O pacote não contém a pasta oculta `.git`; não a apague nem a substitua.
6. Volte ao GitHub Desktop, confira os arquivos alterados e faça o commit/push depois de revisar a comparação.

Não publique apenas `index.html`: mantenha as pastas `assets`, `css` e `js` junto com os demais arquivos do projeto.

## Validação e teste recomendado antes de publicar

Na preparação deste pacote, passaram as verificações de sintaxe JavaScript, leitura do HTML, unicidade dos IDs, existência dos arquivos locais referenciados e análise sintática do CSS. Também foi exercitada isoladamente a rotina de armazenamento para confirmar salvamento, bloqueio de gravação durante a leitura de uma carta recebida, remoção na finalização e expiração.

Não foi possível concluir uma sessão visual automatizada de ponta a ponta neste ambiente, porque o navegador de teste bloqueou a abertura do projeto local. Antes do push final, vale conferir em navegador real:

1. Criar uma carta, voltar ao início e entrar novamente; o aviso deve oferecer continuar ou descartar sem mostrar o texto.
2. Continuar o rascunho e confirmar que destinatário, mensagem, clima, fonte e decoração foram recuperados.
3. Descartar um rascunho e confirmar que a nova carta abre vazia.
4. Finalizar uma carta; o rascunho deve ser apagado, mas os botões de link, mensagem especial e PDF devem continuar funcionando na etapa atual.
5. Abrir o link mágico em outro navegador ou aparelho; a carta deve aparecer no envelope, mas os campos do editor devem permanecer vazios.
6. Conferir a abertura do envelope, a surpresa secreta, o clima e a apresentação em tela pequena.

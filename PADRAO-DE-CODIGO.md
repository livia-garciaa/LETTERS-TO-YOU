# Padrão de código — LETTERS TO YOU

Este documento reúne as convenções usadas para manter o projeto legível e simples de editar no Visual Studio Code.

## Organização das pastas

- `index.html`: estrutura das telas e dos componentes da experiência.
- `fontes.html`: créditos e informações sobre as famílias tipográficas.
- `css/`: folhas de estilo numeradas na ordem da cascata. `style.css` é a base. As seguintes cobrem identidade, mascote, ateliê, entrada, cartas, leitura e ajustes móveis. Não altere a ordem no HTML.
- `js/app.js`: navegação, etapas do ateliê, dados da carta, rascunhos e compartilhamento.
- `js/config.js`: paletas, tipografia e decoração.
- `js/links.js`: compactação, leitura de links e composição de mensagens.
- `js/pdf.js`: preparação da impressão.
- `js/lumi-interacoes.js`: interações, conversas e ajuda da Lumi.
- `js/audio-live.js`: música de fundo e efeitos sonoros.
- `js/lumi-voice.js`: manifesto de áudios e controle da voz da Lumi.
- `js/lumi-live.js`: ilustração e animações da Lumi.
- `js/lumi-mouth-cues.js`: dados numéricos de sincronização labial gerados a partir dos áudios.
- `js/pippa-live.js`: montagem da ilustração vetorial de apoio.
- `js/recipient-route.js`: identificação antecipada dos links de cartas recebidas.
- `assets/`: áudios, imagens, fontes, envelopes, papéis e demais recursos do projeto.

## Convenções de formatação

- JavaScript e CSS usam quatro espaços por nível de indentação.
- HTML usa dois espaços por nível.
- Cada instrução fica em uma linha sempre que isso ajuda a leitura.
- Blocos longos são separados por comentários curtos que identificam sua responsabilidade.
- Os comentários explicam decisões ou comportamentos importantes; não repetem literalmente o que o código já mostra.
- Nomes de funções e variáveis existentes são preservados para evitar alterações desnecessárias na lógica.
- A ordem das regras CSS e dos scripts foi mantida. Em folhas de estilo, a ordem pode influenciar a cascata.

## Atenção aos arquivos gerados

`js/lumi-mouth-cues.js` contém dados de sincronização produzidos a partir dos arquivos de áudio. Ele foi mantido sem formatação manual para preservar o formato gerado e facilitar uma futura regeneração consistente.

## Antes de alterar uma funcionalidade

1. Faça uma cópia de segurança ou crie um commit no Git.
2. Altere uma parte por vez.
3. Teste a tela e a interação relacionada à alteração.
4. Teste também os fluxos próximos, especialmente rascunhos, links mágicos, voz da Lumi e geração de PDF.
5. Não remova nem renomeie arquivos de `assets/` sem atualizar todas as referências.

## Formatação no VS Code

O arquivo `.editorconfig` e as configurações em `.vscode/settings.json` definem a indentação do workspace. A formatação automática ao salvar fica desativada para evitar que uma extensão ou configuração pessoal reformate o projeto de maneira inesperada.

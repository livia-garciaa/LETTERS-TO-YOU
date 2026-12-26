<div align="center">

<a href="https://github.com/livia-garciaa"><img src="https://raw.githubusercontent.com/livia-garciaa/livia-garciaa/main/limen-banner.png" width="560" alt="LIMEN · Lab Criativo"></a>

# ✦ LETTERS TO YOU ✦

Um universo para criar cartas personalizadas, abrir envelopes animados e compartilhar mensagens especiais.

**LIMEN · Lab Criativo** &nbsp;·&nbsp; Experiência interativa &nbsp;·&nbsp; 2026

[**✧ Acessar o projeto**](https://livia-garciaa.github.io/LETTERS-TO-YOU/) &nbsp;·&nbsp; [**Ver código-fonte**](https://github.com/livia-garciaa/LETTERS-TO-YOU/tree/main) &nbsp;·&nbsp; [**Baixar ZIP**](https://github.com/livia-garciaa/LETTERS-TO-YOU/archive/refs/heads/main.zip)

</div>

---

## Executar localmente

1. Extraia o ZIP mantendo todas as pastas e subpastas.
2. Abra a pasta do projeto no VS Code.
3. Inicie `index.html` com Live Server ou outro servidor HTTP local.
4. Para testar compartilhamento nativo e recursos completos do navegador, publique em um endereço HTTPS.

O projeto é estático e não exige instalação de pacotes nem possui backend.

## ✧ Estrutura e recursos

- `index.html`: entrada, universo, ateliê, ajuda, convite compartilhado e despedida.
- `css/`: folhas complementares para identidade, mascotes, ateliê, entrada, impressão, leitura e responsividade, em ordem definida no HTML.
- `js/app.js`: coordena estado da carta, navegação, rascunhos e finalização.
- `js/carta-visual.js`: renderiza o papel, o envelope e as prévias.
- `js/carta-compartilhamento.js`: link mágico, texto e cópia.
- `js/lumi-interacoes.js`: diálogo, carinho, alimentação, magia e ajuda.
- `js/carta-config.js`, `js/carta-links.js`, `js/carta-rascunho.js` e `js/carta-pdf.js`: configuração, links, armazenamento e impressão.
- `js/entrada-media.js`: carregamento sob demanda do vídeo, cache e cenas interativas.
- `js/audio-live.js`, `js/lumi-voice.js`, `js/lumi-mouth-cues.js` e `js/lumi-live.js`: trilha, efeitos, voz e animações da Lumi.
- `assets/papers/`: 12 papéis SVG, um para cada clima.
- `assets/envelopes/`: 12 envelopes correspondentes.
- `assets/audio/lumi/`: falas, mastigação e dados de sincronização da boca.
- `assets/fonts/`: folha de fontes, instalador e licenças das 13 famílias tipográficas.

## Fontes

O seletor oferece 13 fontes com SIL Open Font License 1.1: Fredoka, Nunito, Comfortaa, Oxanium, Rajdhani, Dancing Script, Great Vibes, Tangerine, UnifrakturMaguntia, Pirata One, Amatic SC, Architects Daughter e Kalam.

Por padrão, as fontes são carregadas pelo Google Fonts CSS API quando o site está online. Para hospedar os arquivos WOFF2 localmente, abra o Windows PowerShell na raiz do projeto e execute `powershell -ExecutionPolicy Bypass -File .\instalar-fontes.ps1`. O instalador baixa as fontes e os `OFL.txt` oficiais de cada família, gera `assets/fonts/font-faces.css` com caminhos locais e remove o link CDN específico dessas 13 famílias. Consulte `FONTES-E-LICENCAS.md` antes de redistribuir fontes: a OFL permite uso e incorporação junto com software, desde que os avisos de copyright e licença acompanhem os arquivos; as fontes não podem ser vendidas isoladamente.

**Fontes locais:** os binários WOFF2 não estão incluídos no repositório. A versão online utiliza o CDN; o instalador permite baixar as cópias locais e as licenças.

## Compartilhamento e privacidade

- **Link mágico:** compacta os campos da carta com GZIP quando o navegador oferece suporte e os coloca na parte `#letter=` da URL. Links antigos sem compactação continuam aceitos. Ao abrir, a pessoa vê uma apresentação temática; ao tocar em “Ver minha carta”, a própria tela do convite se transforma e a folha original — com papel, moldura, tipografia, texto, assinatura e personalizações — emerge do envelope com a animação escolhida. Não existe uma segunda tela de leitura nem uma reconstrução do conteúdo da carta. A codificação não é criptografia. Oriente as pessoas a não compartilhar dados sensíveis.
- **Carta apenas em texto:** nesta versão não há envio de fotos, vídeos ou áudios. O editor aceita destinatário, remetente, título, mensagem e uma surpresa secreta opcional.
- **Mensagem especial:** prepara o convite e o conteúdo formatado para a API nativa de compartilhamento ou para copiar e colar.
- **PDF:** gera uma composição A4 de uma página, preservando papel temático, mensagem e assinatura. O ajuste de tipografia é gradual conforme o volume de texto.
- **Rascunho privado:** durante a criação, o texto e as personalizações são salvos apenas no `localStorage` do navegador atual. O rascunho não é enviado a um servidor nem sincronizado pelo projeto com outros dispositivos. Ao retornar ao ateliê, a pessoa precisa escolher explicitamente entre continuar o rascunho ou descartá-lo; o diálogo não revela o conteúdo. Os rascunhos expiram após 30 dias sem atualização. No editor, “Não salvar esta carta no dispositivo” limpa o rascunho existente e impede novas gravações até desmarcar ou recarregar; sair do ateliê nesse modo descarta a carta da tela. A primeira abertura desta versão também remove a chave antiga `lettersToYouDraftV4`, pois nela não era possível distinguir com segurança um rascunho do remetente de uma carta recebida; por isso, dados antigos ambíguos não são migrados.
- **Links recebidos:** o conteúdo de uma carta compartilhada é renderizado em uma cópia isolada para leitura. Ele não preenche o formulário do destinatário e não é salvo como rascunho. O texto da carta continua presente no próprio link compartilhado, que não é criptografado.
- **Finalização:** o botão “Finalizar e limpar rascunho” apaga o rascunho local, mas mantém a carta na etapa atual para compartilhamento e PDF. Se a pessoa alterar a carta depois, um novo rascunho pode ser criado.

Para copiar e compartilhar com os recursos do navegador, use HTTPS. Em `file://` algumas APIs são bloqueadas.

## Serviços externos

O projeto usa Google Fonts para as fontes de interface e, por padrão, para as 13 fontes de carta. A renderização 3D utiliza a cópia de Three.js incluída em `js/vendor/`; se WebGL não estiver disponível, a mascote mantém a versão de segurança. As cenas não são carregadas na rota de leitura compartilhada. Em hospedagem com CSP, permita `fonts.googleapis.com`, `fonts.gstatic.com` nas diretivas apropriadas. Depois de executar o instalador das 13 fontes, o conjunto tipográfico das cartas é carregado localmente.

## Verificação antes da publicação

- Teste uma carta sem anexos (não há mais opção de anexar arquivos).
- Teste link mágico em janela anônima/outro dispositivo e confirme que a carta recebida não aparece nos campos do editor nem é salva como rascunho.
- Teste o salvamento automático, sair do ateliê e retomar o rascunho; teste também descartar e finalizar.
- Teste Mensagem especial e PDF.
- Teste uma carta curta, média e longa, incluindo o limite de 5.000 caracteres.
- Confirme que o host usa HTTPS e que `index.html` está na raiz publicada com todas as pastas `assets`, `css` e `js`.
- Confirme que Google Fonts está permitido pela CSP ou execute o instalador local.

Consulte `FONTES-E-LICENCAS.md` e `fontes.html` para conhecer as famílias tipográficas, seus créditos e as respectivas licenças.


## Limite de escrita
A mensagem principal aceita até 5.000 caracteres. O link mágico continua sujeito ao limite conservador de 7.000 caracteres de URL; para cartas cujo link fique maior, use a opção Mensagem especial para compartilhar o texto completo.


## GitHub Pages

O projeto está publicado em [https://livia-garciaa.github.io/LETTERS-TO-YOU/](https://livia-garciaa.github.io/LETTERS-TO-YOU/). A publicação usa a branch `main` e a pasta raiz, sem etapa de build. Para atualizá-lo, mantenha o `index.html` na raiz com todas as pastas de recursos.

## Estrutura do repositório

Mantenha as pastas `assets`, `css` e `js` junto com `index.html`. Não envie apenas o HTML: os áudios, imagens, fontes, papéis, envelopes e scripts fazem parte da experiência.

## Código e edição no VS Code

O projeto inclui `.editorconfig` e configurações de workspace em `.vscode/` para manter a indentação consistente. Os arquivos JavaScript e CSS usam quatro espaços; o HTML usa dois. O JavaScript está dividido por responsabilidade. As folhas de estilo são carregadas na ordem indicada no HTML, preservando a cascata e o acabamento visual.

Consulte `PADRAO-DE-CODIGO.md` antes de fazer alterações. O arquivo `js/lumi-mouth-cues.js` é gerado a partir dos áudios e, por isso, não deve ser editado manualmente.


## Revisão de otimização
Consulte [MELHORIAS-E-TESTES.md](MELHORIAS-E-TESTES.md) para os ajustes e limites de validação desta versão.

## Licença

O código e os materiais originais seguem a [licença de uso pessoal e estudo](LICENSE). Os componentes de terceiros continuam sujeitos às respectivas licenças, incluindo as fontes e a biblioteca Three.js. Consulte [FONTES-E-LICENCAS.md](FONTES-E-LICENCAS.md).

## Verificação automatizada

Execute `node tests/verificar.cjs` e `node --test tests/*.test.cjs` na raiz. O [GitHub Actions](https://github.com/livia-garciaa/LETTERS-TO-YOU/actions/workflows/testes.yml) usa esses mesmos comandos e verifica a sintaxe do JavaScript.

# LETTERS TO YOU • As seis aquarelas

Extraia a pasta completa. Mantenha `index.html`, `assets`, `css` e `js` juntos. Abra a página inicial e selecione **Entrar no universo**. Para percorrer os quatro cenários do ateliê, use os botões de avanço de cada etapa.

## O que observar

| Cenário | Movimento |
| --- | --- |
| Universo das Cartas | Duas cachoeiras se dissolvem em bruma junto à casa e ao gazebo. A torre original ocupa uma única ilha. As três cartas flutuam livres de linhas e pontilhados. A rosa dos ventos conserva a estrela e a inclinação dos aros. Na frente, os engastes dourados descem no aro central e avançam da esquerda para a direita no aro inclinado. O galho atrás da casa acompanha as rosas. O balão com cesto de correio flutua à direita. Flores, glicínias, folhas e pétalas acompanham o vento. |
| Sala da Lumi | Carta alada no canto esquerdo e borboleta à direita. Fogo e reflexos, luz das lanternas, vapor, glicínias, planeta e estrela cadente na janela. A Lumi 3D segura uma única carta. Cartas com lacre e tulipas caem pelos dois botões de chuva. O vaso ao lado da lareira tem lírios. O vaso ao pé da escada recupera as flores roxas e claras da aquarela original, com uma malha de cinco hastes articuladas na base fixa do vaso, e as hortênsias acompanham a brisa. |
| Estufa dos Climas | As doze redomas ficam fixas. Pétalas, bolhas, neve, reflexos, folhas e vaga-lumes se movem dentro do vidro. À esquerda, as asas da borboleta de vitral se recolhem em torno do corpo. A espuma percorre a onda, as aves cruzam o pôr do sol, as pétalas caem no jardim, os vaga-lumes iluminam os cogumelos e o cometa atravessa a constelação. Os dois globos suspensos balançam com o pólen dentro de cada vidro. |
| Sótão de Escrita | A chama nasce no pavio ao lado do livro com escrita fictícia. A luz alcança as páginas sem mover o traço. A pena, as hortênsias da estante, os dois arranjos junto à vela e as flores ao lado da janela reagem à brisa. |
| Oficina de Detalhes | Fitas com ondulações, lavanda, hortênsias e ramos pendentes ao vento, lampiões suspensos e brilho do abajur. |
| Torre do Correio | A coruja respira e inclina a cabeça para acompanhar o voo, com as patas no cesto. As duas asas elevam o envelope e a sombra se suaviza até o pouso. Guirlanda, lanternas e cesto na corrente acompanham o vento. |

A coruja é a que já existia no site. Os olhos continuam abertos. Os recortes vêm das pinturas originais e o fundo nas pequenas áreas expostas é reconstruído com a textura vizinha. Os desenhos dos cartões, papéis e enfeites não recebem as animações dos cenários.

## Carinho e despedida

Ao tocar em **Fazer carinho**, a Lumi fecha os olhos, inclina o corpo e solta corações. Depois de voltar à posição e abrir os olhos, toca a reação curta e, em seguida, o diálogo de carinho. As gravações originais respeitam o controle de som. Uma nova interação interrompe a reação anterior.

A despedida reutiliza a cena animada da abertura. Cartas e tulipas opacas caem pelas duas laterais, deixando o centro livre para a Lumi. Com movimento reduzido, as chuvas da Sala usam miniaturas paradas e o carinho é breve, sem inclinação.

## Personalizar e enviar

Os painéis da personalização e do envio usam o mesmo roxo translúcido nos doze climas. O envelope fechado usa a paleta do clima. Depois de abrir, a folha aparece sobre o painel roxo com a cor do papel escolhida. A prévia em tela tem regras próprias, separadas da impressão e da experiência de quem recebe o link.

Depois de conferir a prévia, clique em **Finalizar e limpar rascunho**. **Ainda não** preserva a edição. **Sim, finalizar** remove o rascunho local e mostra **Copiar link mágico**, **Salvar como PDF** e **Mensagem especial**. Salve ou envie a carta antes de fechar a página ou sair do ateliê. Se você voltar e editar a carta, a alteração cria um novo rascunho.

## Brisa nas flores

As regiões de flores nos cenários têm fases e frequências diferentes, com a amplitude reforçada em até 14% após a abertura, sem alterar a velocidade. Os cachos densos são recortados da pintura e animados localmente, preservando pétalas sobrepostas; as flores originais do vaso da escada são recortadas sobre a escada já limpa, com cinco hastes que inclinam sobre raízes fixas, respondendo à mesma brisa irregular com atrasos e flexibilidades próprios, sem ondular as pétalas. O modo de movimento reduzido mostra o arranjo estático. O vídeo curto pré-renderizado da abertura não foi alterado.

## Controles e desempenho

- Os controles de saída, sons, música e créditos ficam no cabeçalho do ateliê. Em telas menores, as etapas aparecem na linha seguinte.
- O planeta gira da esquerda para a direita nas seis cenas. A parte visível do anel, o vidro e a moldura permanecem fixos.

- A câmera fica fixa nas seis aquarelas. Só as partículas do ar respondem ao ponteiro ou ao toque no fundo. Em retrato, a Sala continua enquadrando a janela.
- Um único palco WebGL atende às seis cenas. O tempo de cada pintura para ao sair dela. A animação do cenário também pausa quando a aba fica oculta.
- A opção **Reduzir movimento** do sistema mantém as aquarelas estáticas. Sem WebGL o navegador mantém a vista estática, inclusive o novo céu da abertura.
- Para servir em rede local ou hospedar o projeto, a raiz deve ser a pasta que contém `index.html`. O código usa o Three.js incluído no site.

## Arquivos principais

- `js/floracao.js` separa a tinta das folhas e flores próximas de estruturas. O movimento diminui até zero na borda dos recortes e a pintura original continua fixa por baixo.
- `js/jardim.js` recorta as plantas e os globos floridos e traça a escrita do livro.
- `js/redomas.js` define as doze cenas dentro dos vidros.
- `js/atelie-lumi.js` separa as aquarelas de `assets/aquarelas/jardim.webp` e prepara a despedida e os efeitos da Lumi.
- `js/orbitas.js` separa o anel da superfície giratória.
- `js/lumi-live.js` e `js/lumi-modelo.js` coordenam a inclinação e as pálpebras com os comandos de `js/app.js`.

- `js/casinha-lumi.js` sincroniza os cômodos com as telas e as etapas do ateliê.
- `js/sala-camadas.js` separa as camadas e recompõe o fundo.
- `js/cenarios.js` define recortes e efeitos das cinco pinturas além da Sala.
- `js/sala-lumi.js` controla o vento, o enquadramento fixo, as malhas, a luz e os movimentos da Sala.
- `js/movimento-local.js` separa os galhos da abertura, a coruja e o envelope alado. Também controla as quedas de água, as pétalas locais e o voo sobre a mesa.
- `css/casinha-lumi.css` ajusta as superfícies violetas e o espaço para o correio alado em cada tamanho de tela.
- `js/ceu.js` compõe a abertura, projeta os dois aros da rosa dos ventos e anima o balão.
- `css/detalhes.css` define o menu da Lumi, o contraste do texto e o cabeçalho do ateliê.
- `js/sala-local.js` contém cópias das seis pinturas, da coruja, do planeta e da torre para a leitura pelo disco. Mantenha as cópias sincronizadas se substituir os originais.

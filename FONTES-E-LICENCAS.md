# As 13 fontes do LETTERS TO YOU

O projeto reúne 13 famílias do catálogo Google Fonts, com licença **SIL Open Font License 1.1 (OFL)**. A OFL autoriza uso, incorporação em sites e distribuição junto com software, inclusive em projetos comerciais, desde que os avisos de copyright e a licença acompanhem os arquivos. A licença não permite vender a fonte isoladamente e contém condições para nomes reservados e versões modificadas.

## Seleção tipográfica

| Grupo | Fonte | Uso visual / personalidade | Designer / titular identificado |
|---|---|---|---|
| Arredondada | Fredoka | Letras fofas, cheias e amigáveis | Milena Brandão e Hafontia |
| Arredondada | Nunito | Redonda, suave e muito legível | Vernon Adams, Cyreal e Jacques Le Bailly; Nunito Project Authors |
| Arredondada | Comfortaa | Geométrica e arredondada | Johan Aakerlund / Comfortaa Project Authors |
| Quadrada | Oxanium | Futurista, angular e tecnológica | Severin Meyer / Oxanium Project |
| Quadrada | Rajdhani | Modular, reta e compacta | Indian Type Foundry; componente latino por Shiva Nalleperumal |
| Cursiva | Dancing Script | Escrita cursiva informal, com ritmo manuscrito | Impallari Type / Dancing Script Project Authors |
| Cursiva | Great Vibes | Caligrafia elegante para cartas especiais | Robert Leuschke / Great Vibes Pro Project Authors |
| Pena antiga | Tangerine | Caligrafia inspirada em mãos chancelerescas dos séculos XVI e XVII | Toshi Omagari |
| Gótica | UnifrakturMaguntia | Blackletter/fraktur histórica | j. 'mach' wust e Peter Wiegel |
| Gótica | Pirata One | Textura gótica ornamental e compacta | Rodrigo Fuenzalida e Nicolas Massi |
| Desenhada | Amatic SC | Traço estreito e desenhado à mão | Vernon Adams, Ben Nathan e Thomas Jockin |
| Manuscrita | Architects Daughter | Letra casual, como escrita à mão | Kimberly Geswein |
| Manuscrita | Kalam | Traço de caneta, informal e expressivo | Lipi Raval e Jonny Pinhorn / Indian Type Foundry |

## Como as fontes são servidas

O projeto usa o Google Fonts CSS API enquanto está online. Isso permite que os 13 estilos estejam disponíveis logo após a publicação, sem precisar instalar fontes no computador de cada visitante.

Para hospedar os arquivos WOFF2 dentro do próprio projeto, execute `instalar-fontes.ps1` no Windows PowerShell, na pasta raiz. O instalador baixa os WOFF2 servidos pela API oficial, baixa o `OFL.txt` oficial de cada família para `assets/fonts/licenses/` e gera `assets/fonts/font-faces.css` com caminhos locais. Depois disso, ele desativa o link CDN exclusivo das 13 famílias; as fontes de interface originais permanecem como estavam.

> **Nota sobre o pacote entregue:** os arquivos WOFF2 não acompanham este pacote. O site carrega as fontes pelo Google Fonts enquanto está online; o instalador incluído pode baixar as cópias locais e suas licenças em um computador com internet.

## Licença e atribuições

- Licença comum: `assets/fonts/licenses/SIL-OFL-1.1-COPYRIGHTS.txt`.
- O instalador também baixa a cópia `OFL.txt` do repositório oficial para cada família.
- Fontes não foram modificadas. Não venda os arquivos de fonte isoladamente. Preserve os avisos de copyright e o texto OFL ao redistribuir os arquivos.
- Algumas famílias reservam seu nome original (por exemplo, Comfortaa, Dancing Script e UnifrakturMaguntia). Não publique versões modificadas usando nomes reservados sem autorização do titular.

## Fontes oficiais

- [Fredoka](https://fonts.google.com/specimen/Fredoka) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/fredoka)
- [Nunito](https://fonts.google.com/specimen/Nunito) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/nunito)
- [Comfortaa](https://fonts.google.com/specimen/Comfortaa) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/comfortaa)
- [Oxanium](https://fonts.google.com/specimen/Oxanium) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/oxanium)
- [Rajdhani](https://fonts.google.com/specimen/Rajdhani) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/rajdhani)
- [Dancing Script](https://fonts.google.com/specimen/Dancing+Script) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/dancingscript)
- [Great Vibes](https://fonts.google.com/specimen/Great+Vibes) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/greatvibes)
- [Tangerine](https://fonts.google.com/specimen/Tangerine) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/tangerine)
- [UnifrakturMaguntia](https://fonts.google.com/specimen/UnifrakturMaguntia) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/unifrakturmaguntia)
- [Pirata One](https://fonts.google.com/specimen/Pirata+One) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/pirataone)
- [Amatic SC](https://fonts.google.com/specimen/Amatic+SC) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/amaticsc)
- [Architects Daughter](https://fonts.google.com/specimen/Architects+Daughter) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/architectsdaughter)
- [Kalam](https://fonts.google.com/specimen/Kalam) · [repositório/licença](https://github.com/google/fonts/tree/main/ofl/kalam)

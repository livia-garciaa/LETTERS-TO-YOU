# Letters to You — versão consolidada
25/12/2026

## Integração das duas versões

A base visual e funcional é o ZIP Cartas-Flores_Refinado(1), que contém os seis cenários ilustrados, a entrada em aquarela, os recursos locais, a privacidade e os fluxos de carta mais recentes. O ZIP LETTERS-TO-YOU-main(1) contém a estrutura anterior e a documentação pública. A integração preserva o LICENSE original, o cabeçalho e os links do README público, além da configuração do GitHub Actions, adaptada à estrutura final. Os oito CSS numerados e os módulos antigos config/links/pdf foram substituídos pelas versões equivalentes da estrutura refinada (não carregados em duplicidade). O módulo de interações da Lumi foi refeito a partir do código mais recente, preservando os gestos e efeitos novos. As verificações úteis do GitHub foram adaptadas à nova API.

A aparência não foi redesenhada. Os arquivos originais de imagens, sons, fontes, vídeos, envelopes e papéis da versão refinada foram preservados. O cache HTTP adiciona cópias binárias das mesmas camadas da abertura, verificadas byte a byte em relação ao cache offline.

## Qualidade do código

- Separação em módulos: renderização da carta, compartilhamento e interações da Lumi não ficam mais concentrados em app.js. O controlador passou de 91.229 para cerca de 54.000 bytes (redução de cerca de 40% do tamanho do arquivo, não do tamanho total do JavaScript).
- Tratamento de falhas de armazenamento: não informa que salvou ou limpou dados quando o navegador recusou a operação. Datas inválidas são descartadas. O estado sem rascunho continua impedindo gravações.
- Fontes: evita pedidos repetidos da mesma família e peso.
- Cache da abertura: em HTTP/HTTPS, manifesto de aproximadamente 4 KB e 2,14 MB de arquivos binários, em vez de 2,86 MB de JavaScript com base64; redução aproximada de 25% nos bytes brutos desse recurso (não é uma medição de rede ou FPS). A versão offline permanece compatível com file://. O ZIP cresce por manter as duas formas.
- Cenários: tentativas de recuperação limitadas, limpeza do estado de erro e tratamento compartilhado de perda de contexto WebGL. Não há garantia de desempenho em todos os dispositivos.
- GitHub Actions preservado e atualizado: testes de lógica, contratos, assets e sintaxe.

## Validação

Executados localmente:
- node tests/verificar.cjs: 9 verificações;
- node --test tests/*.test.cjs: 5 verificações adicionais;
- node --check para todos os scripts não pertencentes a vendor;
- aplicação da atualização Git em uma cópia limpa da árvore do GitHub enviada.

O executável do Chromium não está disponível neste ambiente (há apenas um lançador), então não foi possível executar a experiência completa no navegador. Continuam pendentes a homologação visual, a fluidez real, o áudio, o PDF no navegador e os testes desktop/celular que você fará. O pacote não foi enviado ao repositório remoto e não modifica sua pasta local sozinho.

// Testes sem navegador para os dados da carta, links e ordem de carregamento.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const raiz = path.resolve(__dirname, '..');
const ler = nome => fs.readFileSync(path.join(raiz, nome), 'utf8');

function carregarModulos(compactar = true) {
    const contexto = vm.createContext({
        window: {},
        console,
        TextEncoder,
        TextDecoder,
        Uint8Array,
        Blob,
        Response,
        btoa,
        atob,
        CompressionStream: compactar ? globalThis.CompressionStream : undefined,
        DecompressionStream: compactar ? globalThis.DecompressionStream : undefined,
        location: { origin: 'https://exemplo.invalid', pathname: '/cartas/' }
    });

    for (const nome of ['config', 'links', 'pdf', 'lumi-interacoes']) {
        vm.runInContext(ler('js/' + nome + '.js'), contexto, { filename: nome + '.js' });
    }

    return contexto.window.LettersToYouModules;
}

const carta = {
    to: 'Amiga',
    from: 'Lumi',
    title: 'Lembrança',
    message: 'Um abraço, com carinho. 💗',
    secret: 'Surpresa',
    showSecret: false
};

test('Há doze climas e treze opções de tipografia', () => {
    const { config } = carregarModulos();
    assert.equal(Object.keys(config.modelThemes).length, 12);
    assert.equal(Object.keys(config.fontConfig).length, 13);
    assert.equal(config.normalizeFont('classic'), 'nunito');
    assert.equal(config.normalizeFont('desconhecida'), 'dancingScript');
});

test('O link mágico preserva texto Unicode com compactação', async () => {
    const { links } = carregarModulos();
    const codigo = await links.encodeShare(carta);
    assert.equal(JSON.stringify(await links.decodeShare(codigo)), JSON.stringify(carta));
});

test('A versão sem compactação e os links antigos continuam legíveis', async () => {
    const { links } = carregarModulos(false);
    const codigo = await links.encodeShare(carta);
    assert.ok(codigo.startsWith('j1.'));
    assert.equal(JSON.stringify(await links.decodeShare(codigo)), JSON.stringify(carta));
    assert.equal(JSON.stringify(await links.decodeShare(codigo.slice(3))), JSON.stringify(carta));
});

test('A surpresa é enviada apenas quando autorizada', async () => {
    const { links } = carregarModulos();
    const url = await links.makeShareUrl(carta);
    const dados = await links.decodeShare(url.split('#letter=')[1]);
    assert.equal(dados.secret, '');
    assert.ok(!links.buildSpecialMessage(carta).includes('Surpresa'));

    const autorizada = { ...carta, showSecret: true };
    const urlAutorizada = await links.makeShareUrl(autorizada);
    assert.equal((await links.decodeShare(urlAutorizada.split('#letter=')[1])).secret, 'Surpresa');
    assert.ok(links.buildSpecialMessage(autorizada).includes('Surpresa'));
});

test('Um link de tamanho excessivo é rejeitado na decodificação', async () => {
    const { links } = carregarModulos(false);
    const codigo = await links.encodeShare({ message: 'x'.repeat(51000) });
    await assert.rejects(links.decodeShare(codigo), /maior do que o permitido/);
});

test('Os módulos de impressão e interação estão disponíveis', () => {
    const modulos = carregarModulos();
    assert.equal(typeof modulos.initPdf, 'function');
    assert.equal(typeof modulos.initLumiInteractions, 'function');
});

test('O HTML carrega os módulos antes do aplicativo e mantém os estilos na ordem', () => {
    const html = ler('index.html');
    const scripts = [...html.matchAll(/<script[^>]*src="(js\/[^"]+)"/g)].map(m => m[1]);
    const estilos = [...html.matchAll(/href="(css\/[^"]+)"/g)].map(m => m[1]);
    const ordemModulos = ['config', 'links', 'pdf', 'lumi-interacoes'].map(n => 'js/' + n + '.js');
    assert.deepEqual(scripts.slice(scripts.indexOf('js/app.js') - 4, scripts.indexOf('js/app.js')), ordemModulos);
    assert.equal(estilos.length, 9);
    assert.equal(estilos[0], 'css/style.css');
    for (let i = 1; i < estilos.length; i++) {
        assert.ok(estilos[i].startsWith('css/0' + (i + 1) + '-'));
    }
    for (const nome of [...scripts, ...estilos]) assert.ok(ler(nome).trim(), nome);
});

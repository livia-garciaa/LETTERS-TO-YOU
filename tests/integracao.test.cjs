/* Contratos dos módulos e recursos da versão integrada, sem dependências. */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root,file), 'utf8');
const modules = ['carta-config','carta-links','carta-rascunho','carta-pdf','carta-visual','carta-compartilhamento','lumi-interacoes'];
function context(compact = true) {
    const memory = new Map();
    const ctx = vm.createContext({
        window:{ localStorage:{
            getItem:k=>memory.get(k)??null,setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)
        }},
        console, TextEncoder, TextDecoder, Uint8Array, Blob, Response, btoa, atob,
        CompressionStream:compact?CompressionStream:undefined,
        DecompressionStream:compact?DecompressionStream:undefined,
        location:{origin:'https://example.invalid',pathname:'/cartas/'}
    });
    for (const name of modules) vm.runInContext(read('js/'+name+'.js'),ctx,{filename:name+'.js'});
    return ctx;
}
const letter = {to:'Teste',from:'Remetente',title:'Teste',message:'Olá 🌷',secret:'Surpresa de teste',showSecret:false,model:'garden',decor:'flowers',animation:'petals',font:'dancingScript',paper:'theme',useThemeColor:true};
test('Configuração e contratos dos módulos',()=>{
    const {window:w}=context();
    assert.equal(Object.keys(w.LTYLetterConfig.modelThemes).length,12);
    assert.equal(Object.keys(w.LTYLetterConfig.fontConfig).length,13);
    assert.equal(w.LTYLetterConfig.normalizeFont('classic'),'nunito');
    assert.equal(w.LTYLetterConfig.normalizeFont('desconhecida'),'dancingScript');
    for(const fn of ['LTYInstallPdf','LTYCreateLetterView','LTYInstallLumiInteractions']) assert.equal(typeof w[fn],'function');
    assert.equal(typeof w.LTYSharing.install,'function');
});
test('Compartilhamento não inclui a surpresa desativada; com e sem GZIP',async()=>{
    for(const compact of [true,false]){
        const {window:w}=context(compact);
        for(const showSecret of [true,false]){
            const input={...letter,showSecret};
            const url=await w.LTYSharing.makeShareUrl(input);
            const data=await w.LTYLetterLinks.decodeShare(url.split('#letter=')[1]);
            assert.equal(data.message,letter.message);assert.equal(data.secret, showSecret?letter.secret:'');
            assert.equal(w.LTYSharing.buildSpecialMessage(input).includes(letter.secret),showSecret);
        }
    }
});
test('Falhas de armazenamento são detectadas sem exceção',()=>{
    const {window:w}=context();
    const store=w.LTYDraftStorage;
    Object.defineProperty(w,'localStorage',{get(){throw new Error('bloqueado')},configurable:true});
    assert.equal(store.write({}),false);
    assert.equal(store.remove(),false);
    assert.equal(store.removeLegacy(),false);
    assert.equal(store.read(),null);
    assert.equal(store.hasError(),true);
});
test('Referências locais do HTML, IDs únicos, ordem dos módulos',()=>{
    const html=read('index.html');
    const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length);
    const scripts=[...html.matchAll(/<script[^>]*src="(js\/[^"]+)"/g)].map(m=>m[1]);
    for(const name of modules) assert(scripts.indexOf('js/'+name+'.js')>=0 && scripts.indexOf('js/'+name+'.js')<scripts.indexOf('js/app.js'),name);
    for(const m of html.matchAll(/\b(?:href|src|data-src)="([^"]+)"/g)) {
        if (/^(?:assets|css|js)\//.test(m[1])) assert(fs.existsSync(path.join(root,m[1])),m[1]);
    }
});
test('Cache HTTP preserva os bytes de todas as imagens do fallback local',()=>{
    function manifest(file) {
        const raw=read(file).replace(/\r\n/g,"\n");
        return JSON.parse(raw.slice(raw.indexOf('={')+1,raw.indexOf(';\n\nwindow.AberturaDecodificada')));
    }
    const offline=manifest('js/abertura-pronta.js'), online=manifest('js/abertura-manifesto.js');
    let images=0;
    function compare(a,b){
        if(typeof a==='string'&&a.startsWith('data:image/')){
            assert.deepEqual(fs.readFileSync(path.join(root,b)),Buffer.from(a.split(',')[1],'base64'));images++;
        }else if(a&&typeof a==='object'){
            assert.deepEqual(Object.keys(a),Object.keys(b));for(const k of Object.keys(a))compare(a[k],b[k]);
        }else assert.equal(a,b);
    }
    compare(offline,online);assert(images>0);
});

// A Sala animada precisa do mesmo recorte no servidor e ao abrir index.html
// diretamente: o atlas deve estar presente nas duas rotas de carregamento.
test('Aquarela original e atlas do vaso são idênticos no cache local',()=>{
    const scope={window:{}};
    vm.runInNewContext(read('js/sala-local.js'),scope);
    const images=scope.window.SalaLocal;
    assert.deepEqual(Buffer.from(images.home.split(',')[1],'base64'),
        fs.readFileSync(path.join(root,'assets/backgrounds/rooms/home.webp')));
    const atlas=fs.readFileSync(path.join(root,'assets/aquarelas/vaso-escada-original.png'));
    assert.deepEqual(Buffer.from(images['vaso-escada'].split(',')[1],'base64'),atlas);
    assert.equal(atlas.readUInt32BE(16),152); // largura do quadro
    assert.equal(atlas.readUInt32BE(20),380); // flores e fundo, 190 px cada
});

test('Links legados completos continuam válidos na nova rota de leitura', async () => {
    const {window:w}=context(false);
    const oldLetter={type:'romantic',to:'Amiga',from:'Lumi',title:'Lembrança',
        message:'Um abraço, com carinho. 🌷',secret:'Surpresa',model:'cherry',
        paper:'custom',useThemeColor:false,customColor:'#fef0f6',font:'classic',
        decor:'flowers',decorManuallyChosen:true,useThemeDecor:false,animation:'petals',showSecret:true};
    const oldCode=Buffer.from(JSON.stringify(oldLetter),'utf8').toString('base64url');
    for(const code of [oldCode,'j1.'+oldCode]){
        const decoded=w.LTYLetterLinks.validateSharedLetter(await w.LTYLetterLinks.decodeShare(code));
        assert.equal(decoded.message,oldLetter.message);
        assert.equal(decoded.customColor,oldLetter.customColor);
        assert.equal(decoded.secret,oldLetter.secret);
        assert.equal(decoded.font,'nunito');
        assert.equal(decoded.model,'cherry');
    }
});

test('Arquivos de estilo locais não apontam para recursos ausentes',()=>{
    for(const f of fs.readdirSync(path.join(root,'css')).filter(f=>f.endsWith('.css'))){
        for(const match of read('css/'+f).matchAll(/url\(\s*['"]?([^)'"]+)/g)){
            const value=match[1].trim();
            if(/^(data:|https?:|#|var\()/i.test(value))continue;
            assert(fs.existsSync(path.resolve(root,'css',decodeURIComponent(value.split('?')[0]))),f+': '+value);
        }
    }
});

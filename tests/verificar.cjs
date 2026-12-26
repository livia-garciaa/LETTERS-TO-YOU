/* Testes sem dependências externas: node tests/verificar.cjs */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const zlib = require('node:zlib');
const root = path.resolve(__dirname,'..');
const source = file => fs.readFileSync(path.join(root,file),'utf8');
const memory = new Map();
global.window = global;
global.localStorage = {
    getItem: key => memory.get(key) ?? null,
    setItem: (key,value) => memory.set(key,value),
    removeItem: key => memory.delete(key)
};
for (const file of ['js/carta-config.js','js/carta-links.js','js/carta-rascunho.js']) vm.runInThisContext(source(file), {filename:file});
const codec = window.LTYLetterLinks;
const store = window.LTYDraftStorage;
let tests = 0;
function ok(description) { tests++; console.log('OK:',description); }
const letter = {
  type:'Uma carta de amizade',to:'Amiga',from:'Remetente',title:'Flores e estrelas',
  message:'Olá! 🌷 Você merece um dia especial.\nEspero que goste da cartinha.',
  secret:'Segredo',model:'garden',paper:'theme',useThemeColor:true,font:'dancingScript',
  decor:'flowers',decorManuallyChosen:false,useThemeDecor:true,animation:'petals',showSecret:true,customColor:'#fff0d9'
};
async function main() {
  for (const theme of Object.keys(window.LTYLetterConfig.modelThemes)) {
    const input = {...letter,model:theme,decor:window.LTYLetterConfig.themeDefaultDecor[theme]};
    const encoded = await codec.encodeShare(input);
    const decoded = codec.validateSharedLetter(await codec.decodeShare(encoded));
    assert.deepEqual(decoded,input);
  }
  ok('12 climas: ida e volta com acentos, emoji, quebra de linha, cor, decoração, segredo e animação');
  const legacy = Buffer.from(JSON.stringify(letter)).toString('base64url');
  assert.equal(codec.validateSharedLetter(await codec.decodeShare(legacy)).message, letter.message);
  assert.equal(codec.validateSharedLetter(await codec.decodeShare('j1.'+legacy)).font,'dancingScript');
  const saveCompression = global.CompressionStream; global.CompressionStream = undefined;
  try { const fallback = await codec.encodeShare(letter); assert(fallback.startsWith('j1.')); assert.equal((await codec.decodeShare(fallback)).secret,letter.secret); }
  finally { global.CompressionStream = saveCompression; }
  ok('links antigos e fallback sem compactação preservados');
  const long = {...letter,message:'a'.repeat(5000)};
  assert.equal(codec.validateSharedLetter(await codec.decodeShare(await codec.encodeShare(long))).message.length,5000);
  assert.equal(codec.validateSharedLetter({...letter,showSecret:false}).secret,'');
  ok('limite de 5.000 caracteres e segredo oculto');
  for(const bad of [{...letter,model:'__proto__'},{...letter,message:'x'.repeat(5001)},{...letter,to:{}},{...letter,animation:'x'},{...letter,useThemeColor:false,customColor:'url(bad)'},{...letter,showSecret:'false'}]) {
    assert.throws(()=>codec.validateSharedLetter(bad));
  }
  assert.equal(codec.validateSharedLetter({...letter,font:'__proto__'}).font,'dancingScript');
  assert.equal(codec.validateSharedLetter({...letter,font:'classic'}).font,'nunito');
  await assert.rejects(codec.decodeShare('g1.!!'));
  await assert.rejects(codec.decodeShare('x'.repeat(7001)));
  ok('campos e links inválidos são recusados; fontes antigas normalizadas');
  const bomb = 'g1.'+zlib.gzipSync('a'.repeat(1000000)).toString('base64url');
  await assert.rejects(codec.decodeShare(bomb),/maior/);
  ok('descompactação interrompida ao ultrapassar 50 mil bytes');
  const now=Date.now();
  const record={version:5,id:'ct-1',updatedAt:now,expiresAt:now+store.expiryMs,data:letter,step:'editor',unlocked:2};
  store.write(record);
  assert.deepEqual(store.read(),record);
  store.write({...record,expiresAt:now-1});
  assert.equal(store.read(),null);
  assert.equal(memory.size,0);
  ok('rascunho V5 persistido e expiração preservada');
  memory.set('lettersToYouPrivateDraftV5','{invalid'); assert.equal(store.read(),null);
  store.write(record); memory.set('lettersToYouDraftV4','old'); store.remove();
  assert.equal(memory.size,0);
  ok('rascunho corrompido descartado e limpeza da chave antiga/nova');
  // Executa as funções reais do controlador de rascunhos em um DOM mínimo.
  const app = source('js/app.js');
  const part = app.slice(app.indexOf('    function hasMeaningfulDraft('),app.indexOf('    function resetComposerFields('));
  let change, queued, controllerWrites = 0;
  const fields = {privateSession:{checked:false,addEventListener(_,fn){change=fn}},draftPrivacyStatus:{textContent:""}};
  const context = {
    window:{}, console, Date, Math, normalizeFont:window.LTYLetterConfig.normalizeFont,
    readLetter:()=>letter, state:{model:'garden',step:'editor',unlocked:2,decorTouched:false},
    $:id=>fields[id], toast(){}, defaultLetterKind:letter.type,
    draftStore:{...store,write(x){controllerWrites++;return store.write(x)}},
    setTimeout(fn){queued=fn;return 1},clearTimeout(){queued=null},
    privateSession:false,draftSaveTimer:0,draftStorageError:false,pendingDraftRecord:null,
    activeDraftId:null,recipientRouteActive:false,draftFinalized:false,composerSessionActive:true
  };
  vm.createContext(context);vm.runInContext(part,context);
  assert.equal(context.savePrivateDraft(),true); assert.equal(controllerWrites,1); assert(store.read());
  context.queueDraftSave(); assert(queued);
  change({target:{checked:true}}); assert.equal(store.read(),null); assert.equal(queued,null);
  context.queueDraftSave(); assert.equal(queued,null); assert.equal(context.savePrivateDraft(),false);
  assert.equal(controllerWrites,1);
  change({target:{checked:false}}); assert.equal(controllerWrites,2); assert(store.read());
  context.recipientRouteActive=true; assert.equal(context.savePrivateDraft(),false);
  context.queueDraftSave(); assert.equal(queued,null);store.remove();
  ok('modo sem rascunho apaga a cópia, cancela o timer e impede gravações; rota de leitura não salva');
  // Testa a lógica do carregador, sem DOM real.
  function fakeLoader(shared) {
    const inserted=[];
    let currentShared=shared, rootObserver;
    const video={dataset:{src:'assets/abertura.mp4'},isConnected:true,play(){this.played=true;return Promise.resolve()},pause(){}};
    const rootObj={matches:()=>currentShared};
    const ctx={
      window:{},location:{protocol:"https:"},navigator:{connection:{}},matchMedia:()=>({matches:false,addEventListener(){}}),
      MutationObserver:class{constructor(f){rootObserver=f}observe(){}},
      document:{documentElement:rootObj,getElementById:()=>video,head:{append(s){inserted.push(s.src)}},
        body:{classList:{contains:()=>false}},createElement:()=>({}),addEventListener(){}},
      console,Promise
    };
    vm.runInNewContext(source('js/entrada-media.js'),ctx);
    return {inserted,video,leave(){currentShared=false;rootObserver()}};
  }
  const recipient=fakeLoader(true); assert.equal(recipient.inserted.length,0); assert.equal(recipient.video.played,undefined);
  recipient.leave(); assert.equal(recipient.inserted.length,15); assert.equal(recipient.video.played,true);
  const creator=fakeLoader(false); assert.equal(creator.inserted.length,15); assert.equal(creator.video.played,true);
  for(const file of creator.inserted) assert(fs.existsSync(path.join(root,file)),file);
  ok('destinatário não carrega vídeo, cache ou 14 scripts de cenário; entrada normal carrega tudo em ordem');
  console.log('\n'+tests+' verificações concluídas.');
}
main().catch(e=>{console.error(e);process.exitCode=1});

const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
function policy(){
    const ctx={window:{},matchMedia:()=>({matches:true}),navigator:{hardwareConcurrency:8}};
    vm.runInNewContext(read('js/qualidade-visual.js'),ctx);
    return ctx.window.LTYVisualQuality;
}
test('Cenários móveis mais nítidos, sem ultrapassar o orçamento de pixels',()=>{
    const q=policy();
    for(const [w,h,dpr] of [[360,720,3],[390,844,2.75],[760,1024,2],[844,390,3]]){
        for(const room of ['entry','home','editor','delivery']){
            const cap=room==='home'?650000:950000;
            const r=q.roomRatio(w,h,dpr,room);
            assert(r<=dpr && w*h*r*r<=cap+.01);
            assert(q.roomRatio(w,h,dpr,room,.70)<=r);
        }
    }
    assert(q.roomRatio(390,700,3,'entry')>1.1);
    assert(q.roomRatio(390,700,3,'home')>1.1);
    assert.equal(q.roomRatio(390,700,1,'entry'),1);
    assert(q.roomRatio(390,700,3,'entry',1,true)<q.roomRatio(390,700,3,'entry'));
});
test('Mini Lumi em maior densidade, com orçamento separado da Lumi grande',()=>{
    const q=policy();
    assert.equal(q.mascotRatio(100,90,3,true),2.5);
    const large=q.mascotRatio(390,315,3,false);
    assert(large>1.2 && 390*315*large*large<=270000+.01);
    assert(q.mascotRatio(390,315,3,false,.70)<large);
    assert.equal(q.mascotRatio(100,90,1,true),1);
});
test('Ajuste de carga só atua em janelas lentas e não oscila',()=>{
    const a=policy().adaptive();
    for(let i=0;i<90;i++)assert.equal(a.sample(33.333),false);
    assert.equal(a.factor,1);
    for(let i=0;i<44;i++)assert.equal(a.sample(55),false);
    a.reset();
    for(let i=0;i<90;i++)assert.equal(a.sample(1000),false);
    for(let i=0;i<44;i++)assert.equal(a.sample(55),false);
    assert.equal(a.sample(55),true);
    assert(a.factor<1);
    for(let i=0;i<200;i++)a.sample(55);
    assert.equal(a.factor,.70);
    for(let i=0;i<90;i++)assert.equal(a.sample(33.333),false);
    assert.equal(a.factor,.70);
});
test('Malha móvel preserva dimensões e articulações com menos triângulos',()=>{
    const T=require('../js/vendor/three.min.js');
    const c={window:{}};
    vm.runInNewContext(read('js/lumi-modelo.js'),c);
    function stats(room,mobile){
        const model=c.window.criarLumi(T,room,mobile);model.root.updateMatrixWorld(true);
        const size=new T.Box3().setFromObject(model.root).getSize(new T.Vector3());
        let triangles=0,calls=0;
        model.root.traverse(o=>{if(o.isMesh){calls++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});
        assert.equal(model.eyes.length,2);
        assert.equal(model.antennae.length,2);
        const camera=new T.PerspectiveCamera();camera.position.set(0,0,5.8);
        model.tick(1.2,false,.5);model.updateWingFaces(camera);model.carinho(.8,1);
        assert(model.eyes.every(e=>!e.visible));
        model.tick(1.5,false,0);model.carinho(0,0);
        assert(model.eyes.every(e=>e.visible));
        return {size,triangles,calls};
    }
    for(const room of [true,false]){
        const large=stats(room,false),light=stats(room,true);
        assert(light.triangles<large.triangles*.65);
        assert(light.calls<=large.calls);
        assert(light.size.distanceTo(large.size)<.02);
    }
});
test('Navegação de retorno e carregamento visual permanecem integrados',()=>{
    const html=read('index.html'),loader=read('js/entrada-media.js');
    assert.match(html,/data-go="home">Voltar ao início/);
    assert.doesNotMatch(html,/Voltar ao jardim/);
    assert(loader.indexOf("'qualidade-visual.js'")<loader.indexOf("'lumi-live.js'"));
    assert(loader.indexOf("'qualidade-visual.js'")<loader.indexOf("'sala-lumi.js'"));
});

test('Avisos de privacidade permanecem legíveis em todas as telas',()=>{
    const css=read('css/refinamento.css');
    const globalRule=css.match(/@media screen\s*\{\s*body[^{}]+:is\(\.share-privacy-note,\.draft-privacy-control p,\.draft-privacy-control label\)\s*\{([^{}]+)\}\s*\}/);
    assert(globalRule,'Avisos com regra exclusiva de telas, sem limite de largura');
    assert.match(globalRule[1],/color:\s*#50395a\s*!important/);
    assert.match(globalRule[1],/text-shadow:\s*none\s*!important/);
});

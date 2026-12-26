/* Palco das seis aquarelas. Unidades em pixels do original (1672 × 941).
   A câmera acompanha o recorte CSS, inclusive em retrato. */
(() => {

    // Um só contexto para as seis ilustrações. As texturas são preparadas na primeira visita.
    const paintings=new Map();
    let renderer, local, contextLost = false;
    function imageFor(key){
        if(!paintings.has(key))paintings.set(key,(async()=>{
            const image=new Image();
            if(location.protocol==='file:'){
                local ??= new Promise((resolve,reject)=>{
                    const script=document.createElement('script');
                    script.onload=resolve;script.onerror=()=>{local=undefined;reject(new Error('Cache local indisponível.'));};
                    script.src='js/sala-local.js';document.head.append(script);
                });
                await local;
                image.src=window.SalaLocal[key];
            }else if(key==='jardim')image.src='assets/aquarelas/jardim.webp';
            else if(key==='vaso-escada')image.src='assets/aquarelas/vaso-escada-original.png';
            else image.src='assets/backgrounds/'+(key==='entry'?'illustrated/sky':key==='planet'||key==='tower'?'illustrated/'+key:'rooms/'+key)+'.webp';
            await image.decode();
            return image;
        })().catch(error => {
            // Falhas temporárias não devem deixar a pintura permanentemente indisponível.
            paintings.delete(key);
            throw error;
        }));
        return paintings.get(key);
    }
    let flores;
    const prepararFlores=()=>flores??=imageFor('jardim').then(window.AtelieLumi.separar).catch(error=>{
        flores=undefined;
        throw error;
    });
    document.getElementById('enterUniverse')?.addEventListener('click',()=>prepararFlores().catch(console.warn),{once:true});
    window.AtelieLumi.despedida();
    // Os primeiros quadros são uma gravação muda desta mesma cena.
    // O relógio da malha assume o tempo exibido ao concluir o primeiro desenho.
    let inicio=document.getElementById('inicioAquarela');
    function primeiroQuadro(){
        if(!inicio||inicio.paused||inicio.currentTime>0)return;
        return new Promise(resolve=>{
            const video=inicio;
            const fim=()=>{
                clearTimeout(timer);
                video.removeEventListener('playing',fim);
                video.removeEventListener('pause',fim);
                resolve();
            };
            const timer=setTimeout(fim,250);
            video.addEventListener('playing',fim);
            video.addEventListener('pause',fim);
        });
    }
    function liberarInicio(){
        if(!inicio)return;
        inicio.pause();
        inicio.parentElement?.querySelector('.cauda-queda')?.remove();
        inicio.remove();
        inicio=null;
    }
    let sky;
    function ceuOriginal(){
    return sky??=Promise.all([imageFor('entry'),imageFor('planet')]).then(([img,planet])=>{
        const art=window.Ceu.compose(img,planet);

        document.querySelector('.entry-sky .room-canvas')?.append(art.still);
        return art;
    }).catch(error=>{sky=undefined;throw error;});
    }
    function estatico(){
        liberarInicio();
        ceuOriginal().catch(()=>document.querySelector('.entry-sky .room-canvas')?.classList.add('fallback'));
    }
    for(const room of document.querySelectorAll('.entry-sky[data-room],#lumi-rooms .room-scene')) install(room);
    function install(room){
    const key=room.dataset.room, isHome=key==='home', entry=key==='entry';
    const art = room?.querySelector('.room-canvas');
    const home = document.getElementById('view-home');
    const T = window.THREE;
    if (!art || !T){if(entry)estatico();return;}

    const motion=matchMedia('(prefers-reduced-motion: reduce)');
    const quality=window.LTYVisualQuality;
    const mobile=quality.mobile(), lowPower=quality.lowPower();
    const adaptation=quality.adaptive(30);
    const frameInterval = lowPower ? 1000/30 : 1000/60;
    const W=1672, H=941;
    const sin=Math.sin, cos=Math.cos;
    const adeus=()=>document.body.classList.contains('farewell-active');
    const entrada=document.getElementById('entryScreen'),saida=document.querySelector('.adeus-ceu');
    const active=()=>!document.hidden && !motion.matches &&
        !document.documentElement.matches('.shared-letter-route-pending,.shared-letter-route') &&
        !document.body.matches('.recipient-reader-active,.recipient-invite-active,.printing-letter') &&
        (entry ? adeus() || !document.body.classList.contains('universe-entered') : !adeus() &&
        room.classList.contains('is-current') && document.body.classList.contains('universe-entered') &&
        (isHome?home:document.querySelector('#view-atelier')).classList.contains('active'));
    let engine, loading=false, frame=0, last=0, t=0;
    let retryAfter=0, retryTimer=0, failures=0; // Evita repetir continuamente uma carga que falhou.
    const gaze={x:0,y:0}, target={x:0,y:0};

    // A fase acelera e desacelera. Os centros das rajadas ficam
    // separados por 7 a 11 s. A primeira alcança as flores já na entrada.
    function gust(time) {
        return Math.pow((1+cos(.736*(time-.49)+.30*sin(.43*time)))*.5,9);
    }
    function breeze(time) {
        const pulse=gust(time);
        return (.64+.35*pulse)*sin(2.07*time+.27*sin(time*.91)+.42)
            + .065*sin(3.19*time-.72);
    }

    let pronta;
    function ilustracao(){
        return pronta??=Promise.all([entry?ceuOriginal():imageFor(key),isHome||key==='editor'?prepararFlores():null,
            isHome?imageFor('vaso-escada'):null]).then(([origem,artes,atlasVaso])=>{
            const data=window.Jardim.preparar(key,entry?origem.sky:origem,artes,atlasVaso);
            if(data.still)art.prepend(data.still);
            return data;
        }).catch(error=>{pronta=undefined;throw error;});
    }
    async function loadPainting(){
        // A composição integral fica disponível para o modo estático
        // e para instalações antigas sem o arquivo pré-calculado.
        if(entry&&window.LTYOpeningCache){
            const dados=await window.LTYOpeningCache();
            if(dados)return dados;
        }
        const decor=entry?await ceuOriginal():null;
        const {img,extras}=await ilustracao();
        const data=window.SalaCamadas.separate(img,isHome?await imageFor('models'):null,isHome?undefined:window.Cenarios.masks[key],decor?.postal);
        window.Jardim.adicionar(key,data);
        data.layers.push(...extras);
        if(isHome)return data;
        if(key==='delivery')data.owl=await imageFor('owl');
        const flower=await imageFor('home');
        const petal=document.createElement('canvas');petal.width=28;petal.height=22;
        const c=petal.getContext('2d');c.translate(-330,-81);
        c.clip(new Path2D('M331 91 Q344 81 352 88 Q360 96 347 100 Q341 103 331 91Z'));
        c.drawImage(flower,0,0);
        return {...data,petal,decor,localArt:window.Movimento.prepare(key,img,data.base,data.owl)};
    }
    function build({base,layers,mail,butterfly,petal,localArt,decor}) {
        renderer ??= new T.WebGLRenderer({alpha:false,antialias:false,powerPreference:'low-power'});
        const canvas=renderer.domElement;
        canvas.className='sala-pintura';
        const scene=new T.Scene();
        const camera=new T.OrthographicCamera(0,W,H,0,.1,20);
        camera.position.z=10;
        const time={value:0}, air={value:0};
        const moving=[], lights=[], parts=[];
        function texture(source,opaque=false) {
            const tex=new T.CanvasTexture(source);
            tex.flipY=false;
            // Apenas a pintura opaca usa mipmaps: evita cintilação na redução
            // sem criar halos nas bordas transparentes das camadas.
            tex.generateMipmaps=mobile&&opaque;
            tex.minFilter=tex.generateMipmaps?T.LinearMipmapLinearFilter:T.LinearFilter;
            return tex;
        }
        const painting=texture(base,true);
        // A transformação de fundo só muda quando o enquadramento CSS muda.
        let pixel=1;
        const vertex=`
            uniform vec4 rect;
            uniform float time,air;
            varying vec2 v, p;
            void main(){
                v=uv;
                p=rect.xy+v*rect.zw;
                vec2 q=p;
                gl_Position=projectionMatrix*modelViewMatrix*vec4(q.x,941.-q.y,0.,1.);
            }`;
        function plane(box,fragment,extra={},cols=1,rows=1,opaque=false) {
            const geometry=new T.PlaneGeometry(1,1,cols,rows);
            const mat=new T.ShaderMaterial({
                uniforms:{rect:{value:new T.Vector4(...box)},time,air,art:{value:painting},...extra},
                vertexShader:vertex,
                fragmentShader:`
                    uniform sampler2D art;
                    uniform float time, air;
                    varying vec2 v,p;
                    vec3 paint(vec2 pt){return texture2D(art,pt/vec2(1672.,941.)).rgb;}
                    `+fragment,
                transparent:!opaque,depthWrite:false,depthTest:false,side:T.DoubleSide
            });
            mat.forceSinglePass=true;
            const mesh=new T.Mesh(geometry,mat);
            mesh.frustumCulled=false; mesh.renderOrder=parts.length;
            scene.add(mesh);
            parts.push({mesh,box});
            return mesh;
        }
        window.Floracao.instalar(key,{plane,vertex,layers,base,texture});
        window.Orbitas.install(key,base,{plane,texture},decor);

        // A corrente oscila a partir do gancho. A haste floral acumula
        // curvatura e atraso em direção à ponta, com oscilação lateral própria.
        for(const item of layers) {
            const {box,cut,kind,x,y,lag,amplitude}=item;
            if(kind==='vaso-original'){
                const mesh=window.Jardim.instalarVasoOriginal(item,{plane,texture,vertex});
                item.state={mesh,dx:0,angle:0,tip:0};
                // Os ciclos deste arranjo são calculados na GPU; conserva a
                // correspondência entre layers e moving para os demais objetos.
                moving.push(()=>{});
                continue;
            }
            const stem=kind==='stem', flower=stem||kind==='flower'||kind==='silk';
            const mesh=plane(box,`
                uniform sampler2D layer;
                uniform vec4 rect;
                void main(){
                    vec4 color=texture2D(layer,v);
                    ${kind==='globe'?`
                    // O pólen acompanha o balanço do terrário em coordenadas locais.
                    vec2 center=rect.x<600.?vec2(390.,125.):vec2(1111.,130.);
                    float r=rect.x<600.?42.:29.;
                    vec2 d=(p-center)/r;
                    float a=0.;
                    for(int i=0;i<7;i++){
                       float n=float(i), f=time*(.81+.042*n)+n*6.89+center.x;
                       vec2 pos=vec2(.66*sin(f),.41*cos(f*1.44+n)-.08);
                       vec2 delta=(d-pos)*r;
                       a+=exp(-.26*dot(delta,delta))*(.72+.27*sin(time*2.3+n));
                    }
                    color.rgb+=color.a*vec3(.98,.75,.31)*a*(1.-smoothstep(.71,.98,length(d)));
                    ` : ''}
                    gl_FragColor=color;
                }`,
                {layer:{value:texture(cut)}},8,flower?32:15);
            // Interpolar as bordas já pré-multiplicadas evita franja escura
            // em pétalas e correntes quando cruzam frações de pixel.
            mesh.name=kind;
            mesh.material.uniforms.layer.value.premultiplyAlpha=true;
            mesh.material.premultipliedAlpha=true;
            const attr=mesh.geometry.attributes.uv;
            // Geometria deformável em coordenadas da pintura. UVs ficam fixas.
            mesh.material.vertexShader=vertex.replace('vec2 q=p;', 'vec2 q=p+position.xy;');
            const pos=mesh.geometry.attributes.position;
            pos.setUsage(T.DynamicDrawUsage);
            if(item.jardim){
                const flores=texture(item.jardim);
                flores.premultiplyAlpha=true;
                const ramo=plane(box,`
                    uniform sampler2D flores;
                    void main(){gl_FragColor=texture2D(flores,v);}
                `,{flores:{value:flores}},8,15);
                ramo.name='flores-terrario';
                ramo.geometry.setAttribute('position',pos);
                ramo.material.premultipliedAlpha=true;
                ramo.material.vertexShader=vertex.replace('vec2 q=p;',`
                    float livre=1.-smoothstep(105.,139.,p.y);
                    float brisa=sin(time*(1.67+.18*cos(p.x*.16))+p.x*.15);
                    vec2 q=p+position.xy+vec2(livre*brisa*${entry?1.35:1.54},0.);
                `);
            }
            const rows=[];
            for(let i=0;i<pos.count;i+=9) {
                const py=box[1]+attr.getY(i)*box[3];
                const u=Math.max(0,stem?(y-py)/(y-box[1]):(py-y)/(box[1]+box[3]-y));
                rows.push({i,u,py});
            }
            const state={mesh,dx:0,angle:0,tip:0};
            item.state=state;
            const idx=layers.indexOf(item)+(entry?3:0);
            const rate=[1.76,2.29,2.67,3.11,2.48][idx%5];
            const degrees=kind==="globe"?amplitude:[2.5,2.9,2.2,2.45,2.75][idx%5];
            const length=stem?y-box[1]:box[1]+box[3]-y;
            // A pena e as fitas conservam a articulação original.
            const vegetal=kind==='flower'||(stem&&item.gentle);
            const brisaFloral=entry?1:1.14;
            const size=vegetal
                ? Math.min(length*.128, brisaFloral*(item.gentle?Math.min(14.1,amplitude*(item.individualBloom?1.10:1.52)):5+amplitude*1.16))
                : Math.min(7.6,3+amplitude*.8);
            // Uma frente de ar comum, com atraso espacial. As extremidades
            // respondem depois da base, que permanece em repouso.
            const delay=lag+.26*sin(x*.012+y*.009);
            if(vegetal)for(const row of rows){
                // As trepadeiras longas são mais rígidas perto da fixação.
                const u=Math.min(1,row.u*1.07);
                row.flex=1.09*size*u**(length>260?1.78:1.24);
                if(item.tied)row.flex*=1-Math.max(0,(u-.52)/.48)**2;
                row.delay=delay+row.u*Math.min(.45,length*.0026);
            }
            // Mantém a raiz em cada haste. As nervuras laterais ficam
            // defasadas em relação à nervura central do mesmo ramo.
            const phase=x*.026;
            const ritmo=item.flowerRhythm??(2.12+.36*cos(.047*x+y*.083+idx*.71));
            const inicio=item.flowerPhase??(3.06*sin(x*.043+y*.034+idx*.63));
            // A frequência e a fase espacial são pré-calculadas uma vez por
            // vértice, sem repetir trigonometria constante a cada quadro.
            const localRitmo=vegetal&&!item.individualBloom?new Float32Array(pos.count):null;
            const localFase=localRitmo?new Float32Array(pos.count):null;
            if(localRitmo)for(let j=0;j<pos.count;j++){
                const px=box[0]+attr.getX(j)*box[2];
                const py=box[1]+attr.getY(j)*box[3];
                localRitmo[j]=ritmo+.19*cos(px*.071+py*.037);
                localFase[j]=inicio+px*.053+py*.028;
            }
            const butterflyPendant=key==='models'&&box[0]===542;
            const letterDrop=key==='delivery'&&kind==='pendant'&&x>700;
            const tether=kind==='globe'||kind==='lamp'||kind==='pendant';
            const chain=Math.max(0,length-(kind==='globe'?88:kind==='lamp'?94:71));
            const hinge=butterflyPendant ? .83:letterDrop ? .53 : key==='models'&&x===837 ? .18 : 1;
            moving.push(()=>{
                const wind=breeze(t-lag);
                const angle=flower||kind==='airmail'?0:hinge*degrees*Math.PI/180*(
                    .75*sin(rate*(t-lag)+.54*idx+.83+.15*sin(.9*t+idx))+.31*wind);
                const sa=sin(angle),ca=cos(angle)-1;
                const f=t*(.79+lag*.12)+lag+sin(.71*t+lag)*.46;
                const side=sin(f)*amplitude, lift=sin(2*f+.41)*12+cos(.53*f)*7;
                const a=.18*cos(f+.3);
                for(const {i,u,py,flex,delay:offset} of rows) {
                    const s=vegetal?t-offset:0;
                    const bend=vegetal?flex*(
                        .89*sin(ritmo*s+inicio+.14*sin(.83*t+phase+inicio))+.11*wind
                    ):flower?Math.min(size,length*.145)*Math.min(1,u*1.075)**1.77*
                        (.96*breeze(t-lag-(kind==="silk" ? .68 : .29)*u)+.055*sin(t*3.32-3*u+phase)):0;
                    for(let j=i;j<i+9;j++){
                        const px=box[0]+attr.getX(j)*box[2];
                        // No canto do armário, a haste curva-se ao longo da quina.
                        // O extremo horizontal continua solto sobre a parede.
                        const clearance=item.cabinet?Math.max(0,px-375,384-py)/30:1;
                        const border=vegetal?Math.max(0,Math.min(1,clearance,px/22,(W-px)/22)):Math.min(1,px/31);
                        // A haste curva sem ondular a superfície da flor.
                        // A seção transversal acompanha a tangente do ramo.
                        // Nos cachos densos cada zona da inflorescência tem uma pequena
                        // defasagem própria. A articulação de uma corola isolada fica inteira.
                        const local=localRitmo?.length ? .13*flex*sin(localRitmo[j]*s+localFase[j]) : 0;
                        const dx=flower?(bend+local)*border:Math.max(0,py-y)*sa+(px-x)*ca;
                        const dy=vegetal ? (stem?1:-1)*dx*
                            (.54*dx/length+.74*(px-x)/Math.max(78,length,box[2])):flower?(stem?1:-1)*(.57*bend*bend/length+.005*u*bend*(px-x))*Math.min(1,px/31)
                            :Math.max(0,py-y)*ca-(px-x)*sa*Math.min(1,u*10);
                        if(kind==='airmail'){
                            pos.setXYZ(j,side+(px-x)*(cos(a)-1)-(py-y)*sin(a)-.046*(px-x)*sin(f)*sin(f),
                                lift+(px-x)*sin(a)+(py-y)*(cos(a)-1)+.75*sin(f+(px-x)*.064)*(py-y)/17,0);
                        }else if(tether){
                            // Pêndulo composto. A corrente termina na argola, com
                            // pequeno atraso angular do objeto preso a ela.
                            const free=Math.max(0,py-y-chain);
                            const settle=-.34*angle+.006*sin(rate*(t-lag)-.8+idx);
                            const follow=chain>8?Math.min(1,free/14)*settle:0;
                            let sx=dx+free*(sin(angle+follow)-sa)+(px-x)*(cos(angle+follow)-1-ca);
                            let sy=dy+free*(cos(angle+follow)-1-ca)-(px-x)*(sin(angle+follow)-sa);
                            if(key==='models'&&x===837){
                                // As pontas da estrela de vitral são soldadas
                                // ao cruzamento das duas barras.
                                const k=Math.max(0,1-Math.hypot((px-837)/26,(py-67)/30));
                                sx*=k;sy*=k;
                            }
                            if(butterflyPendant){
                                const span=px-578+.52*(py-137);
                                const wing=Math.min(1,Math.max(0,(py-100)/22))*Math.min(1,Math.max(0,(Math.abs(span)-5)/9));
                                sx-=wing*span*.064*(1+sin(rate*t-.022*Math.abs(span)));
                                sy+=wing*Math.abs(span)*.07*cos(rate*t-.022*Math.abs(span));
                            }
                            if(letterDrop){
                                const fold=Math.min(1,Math.max(0,u));
                                sy+=.033*(px-x)*fold*wind;
                                sx-=.023*(px-x)*fold*wind*wind;
                            }
                            pos.setXYZ(j,sx,sy,0);
                        }else pos.setXYZ(j,dx,dy,0);
                        if(u>.99 && j===i+4)state.tip=dx/pixel;
                    }
                }
                state.dx=sa*(box[1]+box[3]*.6-y);
                state.angle=angle*180/Math.PI;
                pos.needsUpdate=true;
            });
        }

        if(key==='models')window.Redomas.install({plane,texture,vertex,base,lights,getTime:()=>t});
        if(entry){
            window.Ceu.voo(decor,{plane,texture,vertex});
            window.Ceu.mecanismo({plane,texture,lights,getTime:()=>t});
        }
        if(isHome){
        // O metal e os troncos permanecem na frente. Apenas a luz quente
        // e os pigmentos luminosos do interior alimentam a convecção.
        plane([196,548,112,157],`
            float flame(vec2 xy,float x,float w,float h,float phase){
                float y=(686.-xy.y)/h;
                float rise=phase+time*3.9-y*5.4;
                float center=x+y*(6.*sin(rise)+4.*sin(rise*.72+phase));
                float width=max(0.,w*(1.-y)*(.94+.22*sin(phase+time*4.)));
                float dx=abs(xy.x-center);
                return (1.-smoothstep(width*.15,width+2.,dx))*smoothstep(-.01,.22,y)*(1.-smoothstep(.66,1.,y));
            }
            void main(){
                vec3 c=paint(p);
                float u=sin(5.3*time)+.47*sin(8.93*time+.15)+.24*sin(13.*time);
                float key=smoothstep(.79,.98,c.r)*smoothstep(.36,.70,c.g);
                float gate=1.-smoothstep(0.77,1.,length((p-vec2(249.,642.))/vec2(51.,62.)));
                float k=key*gate;
                float f=flame(p,228.,12.,71.+11.*sin(time*3.7),1.3)
                  +flame(p,246.,16.,93.+8.*u,3.7)+flame(p,266.,13.,73.+10.*cos(time*4.7),.1);
                // Só luz e línguas de fogo. A grade e as pedras ficam no lugar.
                c+=vec3(.16,.33,.24)*k*(f+.27*u-.67);
                for(int i=0;i<5;i++) {
                    float seed=float(i)*31.39;
                    float life=fract(time*(.34+.06*sin(seed))+seed);
                    vec2 ember=vec2(249.+sin(seed*18.)*24.+sin(life*5.+seed)*5.,658.-life*88.);
                    vec2 d=(p-ember)*vec2(1.14,.74);
                    c+=vec3(.65,.45,.17)*exp(-dot(d,d))*sin(3.14159*life)*smoothstep(.43,.8,c.r);
                }
                gl_FragColor=vec4(c,1.);
            }`,{},8,10);
        // Vapor translúcido. Cada fio nasce no líquido, abre e se dissipa.
        plane([1387,562,84,104],`
            float wisp(float x,float y,float phase,float rate){
                float a=time*rate-y*7.+phase;
                float center=phase+sin(a)*(.9+5.*y)+y*(7.*sin(a*.62+phase)+air*9.);
                float width=1.95+5.6*y;
                float d=(x-center)/width;
                return exp(-d*d)*(.69+.31*cos(a*.93));
            }
            void main(){
                float y=1.-v.y;
                float x=p.x-1428.;
                float s=wisp(x,y,-8.,1.75)+wisp(x,y,1.,2.17)+wisp(x,y,8.,1.52);
                float fade=smoothstep(.02,.13,y)*(1.-smoothstep(.20,.98,y));
                gl_FragColor=vec4(1.,.963,.91,.73*s*fade);
            }`,{},8,9);
        }
        // Iluminação local: núcleo, halo difuso e reflexo da lareira no piso.
        function glow(x,y,rx,ry,power,speed,id=-1) {
            const level={value:0}, drift={value:0};
            const mesh=plane([x-rx,y-ry,rx*2,ry*2],`
                uniform float level,drift;
                void main(){
                    vec2 q=v*2.-1.-vec2(drift,0.);
                    float r=dot(q,q);
                    float falloff=(.67*exp(-5.*r)+.33*exp(-25.*r))*(1.-smoothstep(.68,1.,r));
                    gl_FragColor=vec4(vec3(1.,.69,.28)*falloff*level,1.);
                }`,{level,drift},8,8);
            mesh.material.blending=T.CustomBlending;
            mesh.material.blendSrc=T.OneMinusDstColorFactor;
            mesh.material.blendDst=T.OneFactor;
            lights.push(()=>{
                const phase=speed*t;
                const flicker=speed===5.3 ? .81+.40*(sin(phase)+.47*sin(8.93*t+.15)+.24*sin(13*t)):.77+.39*sin(phase+x)+.18*sin(phase*1.77)+.12*sin(phase*2.39+x);
                level.value=Math.min(.96,power*1.23*flicker);
                if(id>=0) drift.value=layers[id].state.dx/rx;
            });
        }
        let streak;
        if(isHome){
        glow(840,102,159,160,.50,2.74,0);
        glow(285,263,104,110,.47,3.3,1);
        glow(1137,403,74,77,.54,2.7,2);
        glow(1228,449,48,62,.49,3.69,3);
        glow(251,651,167,184,.91,5.3);
        glow(322,744,192,66,.61,5.3);
        glow(373,685,62,73,.42,3.6);
        glow(311,440,58,77,.42,4.1);
        glow(1119,134,94,76,.35,1.65);
        glow(1429,434,99,96,.42,2.3);
        glow(1560,662,118,137,.55,3.14);
        glow(1544,713,99,35,.22,3.14);
        // Pequenas chamas dentro dos dois frascos e do lampião sobre os livros.
        for(const [x,y,height,seed] of [[311,435,18,.24],[373,692,21,3.1],[1560,670,27,5.5]]) {
            plane([x-17,y-height-6,34,height+8],`
                uniform float seed;
                void main(){
                    float h=1.-v.y;
                    float pulse=sin(time*6.1+seed)+.55*sin(time*11.4-seed);
                    float y=h*(1.06+pulse*.11);
                    float drift=h*h*(air*.21+.125*sin(time*5.4-h*5.+seed));
                    float x=abs(v.x-.5-drift);
                    float radius=.17*(1.-y)*smoothstep(.02,.27,y);
                    float body=1.-smoothstep(radius*.36,radius+.058,x);
                    float fade=smoothstep(.02,.24,y)*(1.-smoothstep(.61,.95,y));
                    vec3 gold=mix(vec3(1.,.64,.13),vec3(1.,1.,.94),body*body);
                    gl_FragColor=vec4(gold,fade*body*.95);
                }`,{seed:{value:seed}});
        }

        // A estrela permanece exclusivamente no vão central da janela.
        streak=plane([1351,18,236,237],`
            uniform float pass;
            void main(){
                vec2 dir=normalize(vec2(-1.,.58));
                vec2 d=p-mix(vec2(1589.,40.),vec2(1326.,193.),pass);
                float along=dot(d,dir);
                float side=abs(dot(d,vec2(-dir.y,dir.x)));
                float tail=exp(-side*side/2.2)*smoothstep(-118.,0.,along)*(1.-smoothstep(0.,3.,along));
                float haze=exp(-side*side/39.)*smoothstep(-109.,0.,along)*(1.-smoothstep(0.,11.,along));
                float sparkle=exp(-length(d)*.13)+exp(-abs(d.x)*1.35-abs(d.y)*.12)+exp(-abs(d.y)*1.35-abs(d.x)*.12);
                float edge=smoothstep(1351.,1364.,p.x)*(1.-smoothstep(1575.,1587.,p.x));
                edge*=smoothstep(23.,42.,p.y)*(1.-smoothstep(.77,1.,pass))*smoothstep(0.,.13,pass);
                gl_FragColor=vec4(1.,.974,.79,edge*min(1.,tail+.40*haze+sparkle));
            }`,{pass:{value:0}});

        }else {
            window.Cenarios.setup(key,{plane,glow});
            window.Movimento.install(key,localArt,{plane,texture,vertex,layers,lights,petal,
                getTime:()=>t,breeze});
        }
        // A borda de cada asa se adianta à articulação. O lacre e o corpo
        // da borboleta permanecem rígidos. Cada voo segue uma curva própria.
        function winged(source,isMail) {
            const art=texture(source);
            art.premultiplyAlpha=true;
            art.generateMipmaps=true; art.minFilter=T.LinearMipmapLinearFilter;
            const obj=plane([0,0,1,1],`
                uniform sampler2D sprite;
                uniform float opacity;
                void main(){gl_FragColor=texture2D(sprite,v)*opacity;}
            `,{sprite:{value:art},opacity:{value:1},flap:{value:0},roll:{value:0}},30,18);
            obj.material.premultipliedAlpha=true;
            obj.material.vertexShader='uniform float flap,roll;\n'+vertex.replace('vec2 q=p;',`
                vec2 local=p-rect.xy-.5*rect.zw;
                ${isMail?`
                float span=max(0.,abs(v.x-.5)-.244);
                float wing=smoothstep(0.,.13,span);
                local.y+=span*rect.z*.70*sin(flap-1.7*span);
                local.x-=sign(local.x)*span*rect.z*wing*.21*(1.-cos(flap));
                `:`
                vec2 axis=normalize(vec2(.50,-.866));
                vec2 normal=vec2(-axis.y,axis.x);
                float span=dot(local,normal);
                float beat=sin(flap-abs(span)*.023);
                local-=normal*span*(.35+.31*beat);
                local.y+=abs(span)*.34*cos(flap);
                `}
                float c=cos(roll),s=sin(roll);
                vec2 q=rect.xy+.5*rect.zw+mat2(c,s,-s,c)*local;
            `);
            return (x,y,w,roll,phase,alpha)=>{
                obj.visible=alpha>.005;
                if(!obj.visible)return;
                const u=obj.material.uniforms,h=w*source.height/source.width;
                u.rect.value.set(x-w/2,y-h/2,w,h);
                u.roll.value=roll;u.flap.value=phase;u.opacity.value=Math.min(1,alpha);
            };
        }
        const envelope=isHome&&winged(mail,true), moth=isHome&&winged(butterfly,false);
        // Um único lote para as três profundidades. A pétala é uma amostra
        // da flor rosa acima da porta, conservando a textura do pigmento.
        const petals=texture(petal);
        petals.premultiplyAlpha=true;
        const motes=plane([0,0,W,H],`
            uniform sampler2D petals;
            varying float kind, fade;
            void main(){
                vec2 q=v*2.-1.;
                float r=length(q);
                if(kind>1.5){
                    gl_FragColor=texture2D(petals,v)*fade;
                } else {
                    float a=.49*exp(-r*r*4.)+.67*(1.-smoothstep(.10,.29,r));
                    if(kind>.5) {
                        vec2 z=abs(q);
                        a=.43*exp(-r*r*7.)+1.2*(1.-smoothstep(.64,1.,r))*exp(-37.*z.x*z.y-1.5*r);
                    }
                    a=clamp(a*fade,0.,1.);
                    gl_FragColor=vec4(mix(vec3(1.,.77,.29),vec3(1.,1.,.87),1.-smoothstep(.11,.51,r))*a,a);
                }
            }`,{petals:{value:petals}});
        motes.material.premultipliedAlpha=true;
        motes.material.vertexShader=`
            attribute vec2 style;
            varying vec2 v,p;
            varying float kind,fade;
            void main(){
                v=uv;p=position.xy;kind=style.x;fade=style.y;
                gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,941.-p.y,0.,1.);
            }`;
        const total=key==="editor"?176:132;
        const points=new Float32Array(total*12), props=new Float32Array(total*8), uv=[], faces=[];
        for(let i=0;i<total;i++){
            const n=i*4;
            uv.push(0,0,1,0,0,1,1,1);faces.push(n,n+1,n+2,n+1,n+2,n+3);
        }
        const geo=motes.geometry;
        geo.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
        geo.setAttribute('style',new T.BufferAttribute(props,2).setUsage(T.DynamicDrawUsage));
        geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(faces);
        const clamp=v=>Math.min(1,Math.max(0,v));
        let seed=19609;
        const rand=()=>((seed=seed*16807%2147483647)/2147483647);
        const dust=Array.from({length:total},(_,i)=>{
            const kind=i<86||i>=132?0:i<110?1:2;
            return {kind,x:rand(),y:rand(),phase:rand()*6.28,speed:.72+.63*rand(),scale:.58+.58*rand()};
        });
        let reserved=[];
        function layout(){
            const controls=entry ? (adeus()?'.farewell-core':'.entry-content') : isHome
                ? '.topbar-actions,.brand,.welcome-copy,.lumi-playground,.scene-plaque,.lumi-dialogue:not([hidden])'
                : '#atelierControls,.step-heading,.atelier-tabs,.form-card,.mini-preview,.delivery-card,.model-card,.atelier-home-back';
            reserved=[...document.querySelectorAll(controls)]
                .map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height);
        }
        const ro=new ResizeObserver(()=>{if(frame)layout()});
        for(const el of document.querySelectorAll(entry?'.entry-content,.farewell-core':isHome?'.welcome-copy,.lumi-playground,.lumi-dialogue':'.atelier-step'))ro.observe(el);
        window.addEventListener('scroll',()=>{if(frame)layout();},{passive:true});
        function airspace(x,y,margin=0){
            let gain=1;
            for(const r of reserved) {
                const distance=Math.max(r.x-x,x-r.right,r.y-y,y-r.bottom);
                gain=Math.min(gain,clamp((distance+6-margin)/26));
            }
            return gain;
        }
        function particles(w,h) {
            const narrow=w/pixel<760;
            const step=narrow?2:1;
            let n=0;
            for(let i=0;i<total;i+=step){
                const {x,y,scale,speed,phase,kind}=dust[i];
                const depth=kind===0 ? .27:kind===1 ? .65:1.25, f=t*speed;
                const drift=phase+.93*f;
                let px=x*w,py=y*h,sz,alpha,rot=0,turn=1;
                if(kind===2){
                    const life=(y+f/10.6)%1;
                    py=life*(h+66)-33;
                    px+=63*sin(drift)+31*sin(drift*1.74)+air.value*19;
                    rot=drift*1.72+sin(1.35*f+phase);
                    turn=.23+.77*Math.abs(cos(2.41*f+phase));
                    sz=(narrow?17:23)*scale;
                    alpha=.95*clamp(Math.min(life,1-life)*7);
                } else if(kind===1){
                    px+=17*sin(drift*.46);py+=21*cos(drift*.62);
                    sz=24*scale;alpha=Math.pow(.5+.5*sin(3.1*f+phase),3);
                } else {
                    const life=(y+f/13.6)%1;
                    py=h*(1.-life);px+=26*sin(drift*.74)+19*air.value;
                    alpha=(.66+.32*sin(f*2.76+phase))*clamp(Math.min(life,1-life)*7);
                    sz=12*scale;
                }
                if(i>=132){
                    // Poeira iluminada pela janela do sótão e pela vela.
                    const life=(y+f/9.6)%1;
                    px=(i%4<2?68+x*258:1320+x*288)-camera.left+15*sin(drift);
                    py=(i%4<2?680:651)-life*315-(H-camera.top);
                    sz=13*scale;
                    alpha=(.68+.32*sin(f*2.7+phase))*clamp(Math.min(life,1-life)*8);
                }
                px+=gaze.x*depth*23;py+=gaze.y*depth*18;
                alpha*=airspace(px/pixel,py/pixel);
                if(alpha<.015||px < -30||px>w+30)continue;
                const cx=camera.left+px,cy=H-camera.top+py;
                const a=cos(rot)*sz*.5,b=sin(rot)*sz*.5;
                for(let j=0;j<4;j++){
                    const dx=(j%2?1:-1)*turn,dy=(j<2?-1:1)*(kind===2 ? .75:1);
                    points[n*3]=cx+dx*a-dy*b;
                    points[n*3+1]=cy+dx*b+dy*a;
                    props[n*2]=kind;props[n*2+1]=alpha;
                    n++;
                }
            }
            geo.setDrawRange(0,n/4*6);
            geo.attributes.position.needsUpdate=true;
            geo.attributes.style.needsUpdate=true;
        }
        function events(){
            const w=camera.right-camera.left,h=camera.top-camera.bottom;
            const ox=camera.left,oy=H-camera.top,narrow=w/pixel<760;
            particles(w,h);
            if(!isHome)return;
            // Dois cantos independentes. A velocidade cai perto do pouso e
            // a curva muda gradualmente, sem trajetos de uma borda à outra.
            const a=t*.91+.86*sin(t*.91)+.19*sin(t*.33);
            const b=t*1.14+.84*sin(t*1.14+.3)+.28*cos(t*.57);
            const mx=ox+w*((narrow ? .165:.079)+(narrow ? .05:.034)*sin(a));
            // Em telas baixas, o voo começa abaixo da barra de navegação.
            const mailHeight=narrow ? Math.max(80*pixel,.095*h) : Math.max(111*pixel,.14*h);
            const my=oy+mailHeight+(narrow ? 9*pixel : .048*h)*sin(2*a+.4)+3*sin(t*3.4);
            const bx=ox+w*((narrow ? .871:.927)+(narrow ? .04:.032)*cos(b));
            const by=oy+h*((narrow ? .655:.405)+(narrow ? .036:.061)*sin(b*2+.6))+6*cos(1.72*b);
            envelope(mx,my,pixel*(narrow?53:87),.12+.21*cos(a),t*9.1+.6*sin(3*t),.99);
            moth(bx,by,pixel*(narrow?40:56),-.37+.51*sin(b),20*t+1.3*sin(t*4.1),.99);
            const pass=((t+.87)%10.8-8.34)/1.55;
            streak.visible=pass>=0&&pass<1&&camera.right>1351&&H-camera.top<238;
            if(streak.visible)streak.material.uniforms.pass.value=pass;
        }
        function resize(){
            if(!active()||contextLost)return;
            if(canvas.parentNode!==room)room.prepend(canvas);
            layout();
            // Todas as máscaras usam o mesmo referencial da pintura estática.
            const css=getComputedStyle(art);
            const width=parseFloat(css.width),height=parseFloat(css.height);
            const box={width,height,x:parseFloat(css.left)-width/2,y:parseFloat(css.top)-height/2};
            const w=room.clientWidth, h=room.clientHeight;
            if(!box.width||!w||!h) return;
            pixel=W/box.width;
            camera.left=-box.x*pixel;
            camera.right=camera.left+w*W/box.width;
            camera.top=H+box.y*H/box.height;
            camera.bottom=camera.top-h*H/box.height;
            camera.updateProjectionMatrix();
            const scale=mobile
                ? quality.roomRatio(w,h,devicePixelRatio||1,key,adaptation.factor,Boolean(navigator.connection?.saveData))
                : Math.min(devicePixelRatio,lowPower?1.1:1.65,Math.max(1,H/box.height),Math.sqrt((lowPower?1000000:2100000)/(w*h)));
            const pw=Math.round(w*scale),ph=Math.round(h*scale);
            if(canvas.width!==pw || canvas.height!==ph)renderer.setSize(pw,ph,false);
            for(const {mesh,box:[x,y,bw,bh]} of parts) {
                mesh.visible=x+bw+36>camera.left && x-36<camera.right && y+bh+36>H-camera.top && y-36<H-camera.bottom;
            }
        }
        const observer=new ResizeObserver(resize);
        observer.observe(room); observer.observe(art);
        resize();
        canvas.addEventListener('webglcontextlost',event=>{
            event.preventDefault(); contextLost=true; room.classList.remove('painted'); sync();
        });
        canvas.addEventListener('webglcontextrestored',()=>{contextLost=false;sync();});
        return {resize,draw(){
            time.value=t; air.value=breeze(t);
            moving.forEach((move,i)=>{if(layers[i].state.mesh.visible)move();});
            lights.forEach(light=>light());
            events();
            renderer.render(scene,camera);
            if(entry&&inicio){
                if(!aquecido&&!inicio.paused){aquecido=true;return;}
                liberarInicio();
            }
            if(!room.classList.contains('painted')) room.classList.add('painted');
        }};
    }

    let aquecido=false;
    function render(now) {
        if(!active()||contextLost){sync();return;}
        // Keep the clock based on elapsed time, rendering fewer frames on weaker devices.
        if(last && now-last<frameInterval-1.5){frame=requestAnimationFrame(render);return;}
        const dt=last?Math.min(.125,(now-last)/1000):0;
        if(mobile&&last&&adaptation.sample(now-last))engine.resize();
        last=now; t+=dt;
        if(entry&&inicio?.readyState>=2)t=inicio.currentTime;
        const ease=1-Math.exp(-dt*5.5);
        gaze.x+=(target.x-gaze.x)*ease;
        gaze.y+=(target.y-gaze.y)*ease;
        engine.draw();
        frame=requestAnimationFrame(render);
    }
    function sync(){
        // Um só céu, relógio, câmera e contexto gráfico. A tela de despedida
        // devolve o palco à abertura sem reiniciar as órbitas ou as asas.
        if(entry){
            if(document.body.classList.contains('universe-entered'))liberarInicio();
            const host=adeus()?saida:entrada;
            if(room.parentNode!==host){
                host.prepend(room);
                if(engine&&active())engine.resize();
            }
        }
        if(entry&&(motion.matches||contextLost))estatico();
        if(!active()||contextLost){
            clearTimeout(retryTimer); retryTimer=0; failures=0; retryAfter=0;
            if(document.body.classList.contains('universe-entered')&&(isHome||key==='editor')&&room.classList.contains('is-current')&&!pronta) ilustracao().catch(console.warn);
            cancelAnimationFrame(frame); frame=last=0; adaptation.reset();
            if(room.classList.contains('painted')) room.classList.remove('painted');
            return;
        }
        if(!engine && !loading && failures<2 && performance.now()>=retryAfter) {
            loading=true;
            loadPainting().then(async data=>{
                if(entry)await primeiroQuadro();
                engine=build(data);
                retryAfter=0;
            }).catch(e=>{
                failures++; retryAfter=performance.now()+5000;
                if(entry)estatico();
                console.warn('Sala em modo estático.',e);
            }).finally(()=>{
                loading=false;
                if(engine)sync();
                else if(active()&&!contextLost&&failures<2) { clearTimeout(retryTimer); retryTimer=setTimeout(sync,Math.max(100, retryAfter-performance.now())); }
            });
        } else if(engine && !frame){
            engine.resize();
            frame=requestAnimationFrame(render);
        }
    }
    function follow(e) {
        if(!frame || e.target.closest?.('button,dialog,input,a,textarea,.lumi-wrap,.lumi-playground')) return;
        target.x=1-2*e.clientX/innerWidth;
        target.y=.72-1.44*e.clientY/innerHeight;
    }
    function center(){ target.x=target.y=0; }
    for(const type of ['pointerdown','pointermove']) window.addEventListener(type,follow,{passive:true});
    window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')center();});
    window.addEventListener('pointercancel',center);
    document.documentElement.addEventListener('pointerleave',center);
    const observer=new MutationObserver(sync);
    for(const el of [room,home,document.getElementById('view-atelier'),document.body]) {
        if(el) observer.observe(el,{attributes:true,attributeFilter:['class']});
    }
    document.addEventListener('visibilitychange',sync);
    motion.addEventListener('change',sync);
    sync();
    }
})();

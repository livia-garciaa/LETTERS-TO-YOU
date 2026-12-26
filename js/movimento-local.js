/* As posições são da pintura de 1672 x 941. Cada recorte tem uma máscara de
   tinta, uma camada de fundo fixa e sua própria articulação no espaço da cena. */
(() => {
'use strict';
function canvas(width,height){
    const c=document.createElement('canvas');
    c.width=width;c.height=height;
    return c;
}
function cut(image,box,path,margin=0){
    const [x,y,w,h]=box, c=canvas(w,h),ctx=c.getContext('2d');
    ctx.translate(-x,-y);
    const mask=new Path2D(path);
    ctx.fill(mask);
    if(margin){
        ctx.lineJoin='round';ctx.lineWidth=margin*2;
        ctx.stroke(mask);
    }
    ctx.globalCompositeOperation='source-in';
    ctx.drawImage(image,0,0);
    return {image:c,box};
}
// A faixa visível recebe cor das bordas intactas. O preenchimento
// avança de fora para dentro, preservando as variações locais do papel.
function heal(ctx,box,path,margin,guide,passes=46){
    // Na torre, a glicínia projeta-se sobre céu aberto. Remove também
    // a sombra do contorno e usa o céu livre entre os dois cachos.
    if((box[0]===0&&box[1]===132)||(box[0]===74&&box[1]===119)){
        const maior=box[0]===0;
        const fundo=ctx.getImageData(0,0,1672,941).data;
        const amostra=(u,v)=>{
            const rgb=[0,0,0];
            for(let j=v-3;j<=v+3;j++)for(let i=u-3;i<=u+3;i++){
                for(let k=0;k<3;k++)rgb[k]+=fundo[4*(j*1672+i)+k]/49;
            }
            return rgb;
        };
        guide=(x,y)=>{
            if(maior?y<180:y<158)return;
            if((3*x+y)%7===0)return amostra(maior?75:122,Math.min(y,maior?302:197));
        };
        path+=maior?' M16 254L30 254 27 285 14 285Z M51 173L68 171 66 185 55 183Z':'';
        margin=maior?3:2.4;
        passes=76;
    }
    const [x,y,w,h]=box,brush=canvas(w,h).getContext('2d');
    brush.translate(-x,-y);
    const edge=new Path2D(path);
    brush.lineWidth=margin*2;brush.lineJoin='round';brush.fill(edge);brush.stroke(edge);
    const alpha=brush.getImageData(0,0,w,h).data;
    const img=ctx.getImageData(x,y,w,h),out=img.data;
    const fixed=new Uint8Array(w*h),data=new Float32Array(out);
    // Guarda a granulação real das vizinhanças intactas. Despreza os
    // contornos contrastantes para não carimbar bordas no preenchimento.
    const fibras=[];
    for(let i=w+1;i<w*h-w-1;i++){
        if(alpha[i*4+3]||i%w===0||i%w===w-1)continue;
        const r=4*i;
        const fibra=out[r+1]-.25*(out[r-3]+out[r+5]+out[r+1-4*w]+out[r+1+4*w]);
        if(Math.abs(fibra)<5)fibras.push(fibra);
    }
    const queue=[],gaps=[],borders=[];
    const near=(i,fn)=>{
        if(i%w>0)fn(i-1);
        if(i%w<w-1)fn(i+1);
        if(i>=w)fn(i-w);
        if(i<w*h-w)fn(i+w);
    };
    for(let i=0;i<w*h;i++){
        if(alpha[4*i+3]<64)fixed[i]=1;
        else {
            const rgb=guide?.(x+i%w,y+(i/w|0));
            if(rgb){
                fixed[i]=1;
                for(let k=0;k<3;k++)data[i*4+k]=rgb[k];
            }else gaps.push(i);
        }
    }
    for(const i of gaps)near(i,j=>{if(fixed[j]===1){queue.push(j);fixed[j]=2;}});
    for(let n=0;n<queue.length;n++){
        const i=queue[n];
        near(i,j=>{
            if(fixed[j])return;
            for(let k=0;k<3;k++)data[j*4+k]=data[i*4+k];
            fixed[j]=3;queue.push(j);
        });
    }
    for(const i of gaps)borders.push(i*4,(i%w?i-1:i)*4,(i%w<w-1?i+1:i)*4,(i>=w?i-w:i)*4,(i<w*h-w?i+w:i)*4);
    for(let pass=0;pass<passes;pass++){
        for(let j=0;j<borders.length;j+=5){
            const n=pass%2?j:borders.length-5-j;
            for(let k=0;k<3;k++)data[borders[n]+k]=.25*(data[borders[n+1]+k]+data[borders[n+2]+k]+data[borders[n+3]+k]+data[borders[n+4]+k]);
        }
    }
    for(let i=0;i<w*h;i++)if(alpha[4*i+3]>=64){
        const grain=fibras.length?fibras[(i*113+Math.floor(i/w)*19)%fibras.length]:0;
        for(let k=0;k<3;k++)out[i*4+k]=data[i*4+k]+grain;
    }
    ctx.putImageData(img,x,y);
}
// A água perde densidade no ar. O céu do outro lado da queda, no
// próprio original, dá a cor dos intervalos entre os fios de água.
function dissolve(brush){
    // Conserva a linha da ilha e mantém uma faixa de céu acima das folhas.
    const band=brush.getImageData(145,336,53,82);
    const sky=brush.getImageData(189,336,40,82).data;
    // Recorte entre as três folhas no alto do telhado.
    heal(brush,[145,336,53,82],
        'M155 340H186V421L174 418 174 409 170 401 164 399 165 396 175 394 176 388 169 386 162 389 161 383 156 381 151 387Z',.55,
        (x,y)=>{
           const i=((y-336)*40+(x-149))*4;
           if(x<154||x>184||y>417)return;
           return [sky[i]+2,sky[i+1]+1,sky[i+2]];
        });
    const faded=brush.getImageData(145,336,53,82);
    const smooth=(a,b,value)=>{
        const u=Math.min(1,Math.max(0,(value-a)/(b-a)));
        return u*u*(3-2*u);
    };
    for(let i=0;i<53*82;i++){
        const x=145+i%53,y=336+(i/53|0);
        // Só o lado direito da queda ganha comprimento; a folhagem
        // à esquerda permanece separada da água e da bruma.
        const right=smooth(166,180,x);
        const length=37+17*right;
        const k=smooth(0,length,y-338+2.8*Math.sin(x*1.85)+1.9*Math.sin(x*.54));
        const clearance=(1-smooth(385,398,y))*(1-smooth(372,385,y)*(1-smooth(172,183,x)));
        const mix=1-(1-k)*clearance;
        for(let c=0;c<3;c++)faded.data[4*i+c]=mix*faded.data[4*i+c]+(1-mix)*band.data[4*i+c];
    }
    brush.putImageData(faded,145,336);
}
function skyLayers(image,base){
    const brush=base.getContext('2d');
    const canopy='M142 238L150 235Q130 229 138 220L145 215 140 207 149 207 155 211 165 209 170 203Q158 202 159 195L167 193Q166 181 176 185L186 181 195 183 198 191Q210 182 214 193L212 203 204 205 216 213 226 209 237 212 241 218 238 224 249 222 252 230 242 235 236 234 234 241 246 244 248 254 238 257 226 263 217 258 211 261 202 253 191 260 179 283 166 281 172 259 158 250 143 249 147 244Z';
    const bloom='M0 827L12 830Q5 813 10 791Q24 797 27 814L42 805Q35 787 46 777L52 787 73 781 66 795 70 804 55 811Q82 805 79 837Q84 839 86 844L94 830 103 833Q119 823 127 844Q151 850 131 875L121 879 128 889 143 886Q143 865 152 858Q164 866 153 879L163 874 177 858Q187 861 165 878Q184 881 174 888L157 888 165 897Q185 893 192 911L170 908 164 905Q182 920 173 940L152 922 148 906 137 896 132 919 111 902 104 908Q106 934 92 944L78 942 64 915 71 902 58 897Q52 913 34 924L27 898 0 913Z';
    const tree='M1477 341Q1480 330 1496 330L1501 325 1494 318 1498 312 1507 310 1511 300 1521 296 1530 301 1539 300 1538 312 1547 311 1555 316 1551 323 1550 335 1545 346 1533 352 1539 367 1529 375 1520 363 1510 357 1497 360 1483 354 1486 348Z';
    const pieces={
        canopy:cut(image,[129,176,132,112],canopy,1.8),
        bloom:cut(image,[0,770,202,171],bloom,1.9),
        tree:cut(image,[1467,279,102,106],tree,.3)
    };
    dissolve(brush);
    heal(brush,pieces.canopy.box,canopy,4.1);
    heal(brush,pieces.tree.box,tree,3.25);
    heal(brush,pieces.bloom.box,bloom,3.6);
    return pieces;
}

const leftWing='M280 630Q271 618 262 617Q218 622 202 606Q199 611 210 621Q207 625 219 634Q213 637 230 644Q225 650 244 653Q241 658 255 659Q252 664 266 663Q270 666 281 657Z';
const rightWing='M340 623Q349 607 359 608Q396 609 406 593Q408 598 400 608Q406 612 396 620Q401 625 390 629Q390 634 382 637Q383 641 374 644Q370 651 351 650Z';
const letter='M277 630Q276 628 281 628L343 621Q346 620 347 624L355 665 289 676Q283 676 282 671Z';
function postOffice(image,base,owl){
    const brush=base.getContext('2d');
    const wings=[cut(image,[195,589,93,81],leftWing,.55),cut(image,[334,584,80,75],rightWing,.6)];
    const mail=cut(image,[272,608,89,73],letter,.6);
    // A parte exposta precisa preservar as colunas e o perfil do tampo.
    const region=[192,583,227,100];
    const area=brush.getImageData(150,550,288,137).data;
    function sample(x,y){
        const ix=4*((Math.round(y)-550)*288+Math.round(x)-150);
        return [area[ix],area[ix+1],area[ix+2]];
    }
    const blend=(a,b,t)=>a.map((c,i)=>c+(b[i]-c)*Math.max(0,Math.min(1,t)));
    function ramp(stops,d){
        for(let i=1;i<stops.length;i++){
            const [l,...a]=stops[i-1],[r,...b]=stops[i];
            if(d<=r)return blend(a,b,(d-l)/(r-l));
        }
        return stops.at(-1).slice(1);
    }
    const tabletop=[
        [-1.1,152,89,86],[0,121,69,72],[1.5,190,119,100],[4,207,141,115],
        [9,190,121,102],[14,207,136,111],[20,226,160,127],[27,246,196,149]
    ];
    const cutout=canvas(region[2],region[3]).getContext('2d');
    cutout.translate(-region[0],-region[1]);
    for(const path of [leftWing,rightWing,letter])cutout.fill(new Path2D(path));
    const matte=cutout.getImageData(0,0,region[2],region[3]).data;
    const arch=(x,y)=>{
        // A última faixa de 2 px é misturada com a textura vizinha por heal.
        const at=(dx,dy)=>matte[4*((y-region[1]+dy)*region[2]+x-region[0]+dx)+3];
        if(!at(1,0)||!at(-1,0)||!at(0,1)||!at(0,-1))return;
        const rim=650.7+.00081*(x-312)*(x-312);
        const d=y-rim;
        const sky=sample(261+(x%8),595+(y%11));
        let rgb=blend(sky,[242,187,208],.48);
        // Prolonga o contorno e os veios de cada balaústre até o tampo.
        for(const [center,top,half] of [[197,617,9],[242,611,7],[289,600,8],[333,596,9],[380,591,8]]){
            const u=(y-top)/(rim-top);
            const rad=half*(.87+.41*Math.sin(3.98*u)+.14*u);
            const s=(x-center+.9*Math.sin(6.28*u))/rad;
            if(Math.abs(s)<1.13&&y>=top){
                const wood=ramp([[-1,126,73,81],[-.8,207,135,111],[-.55,226,153,120],
                    [-.18,179,109,98],[.22,141,76,86],[.54,157,92,91],[.95,118,67,79]],s);
                rgb=blend(rgb,wood,(1.13-Math.abs(s))*4);
                break;
            }
        }
        if(y<603)return;
        if(x<213&&y<620){
            // Lábio curvo do arco à esquerda, atrás da primeira fileira de penas.
            const lip=209.2+.13*(y-606)-.076*Math.pow(Math.max(0,y-614),2);
            return blend(sample(201,Math.min(616,y)),rgb,.5+.46*(x-lip));
        }
        if(x<229&&y>=620&&y<rim){
            const inner=205.4-.1*(y-621);
            rgb=blend([133,77,86],rgb,.5+.64*(x-inner));
            const trim=635+.87*(x-217);
            if(x>211)rgb=blend(rgb,[208,149,178],(y-trim)*.61);
        }
        if(x<211&&y>630||x>392&&y>631)return;
        if(d<-1.1)return rgb;
        const grain=sample(361+(x-199)*.23,668+Math.sin(x*.032)*1.9+Math.max(0,d)*.18);
        const oak=ramp(tabletop,d+.32*Math.sin(.143*x));
        return blend(rgb,blend(oak,grain,.14+.24*Math.max(0,Math.min(1,d/10))),d+1.1);
    };

    for(const outline of [leftWing,rightWing,letter])heal(brush,region,outline,2.45,arch);
    // A sombra impressa na tábua pertence ao envelope na posição de descanso.
    // Recompõe essa faixa até o veio mais próximo. A sombra móvel fica num
    // plano separado e perde definição conforme aumenta a distância do tampo.
    const surface=brush.getImageData(245,651,144,37);
    const ease=t=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u)};
    for(let i=0;i<144*37;i++){
        const x=245+i%144,y=651+Math.floor(i/144);

        const v=y+.128*(x-309)+.37*Math.sin(.17*x);
        const weight=ease((x-245)/33)*ease((388-x)/28)*ease((686-v)/7)*ease((y-651)/5);
        if(weight<=0)continue;
        const grain=sample(359+.39*(x-245),Math.min(672,Math.max(659,659+.46*(v-651))));
        const wood=ramp([[643,187,115,98],[652,195,128,105],[660,177,105,95],[666,194,127,109],
            [670,207,143,118],[674,227,164,133],[677,238,176,139],[685,243,191,145]],v);
        const mix=blend(wood,grain,.18+.07*Math.sin(1.06*v));
        for(let k=0;k<3;k++){
            const c=4*i+k;
            surface.data[c]+=(mix[k]+1.8*Math.sin(23.47*i)-surface.data[c])*weight;
        }
    }
    brush.putImageData(surface,245,651);
    // A cabeça e a plumagem usam a mesma ave que acompanha a torre.
    // O recorte segue as garras, excluindo a segunda cesta da imagem-fonte.
    const bodyMask='M0 151L100 146Q180 83 235 116L310 160 322 211 269 316 242 324 244 348 239 363 232 355 224 359 220 369 215 354 200 356 192 373 182 376 174 369 151 354 135 360 103 379 83 404 80 418 62 440 52 448 38 449 21 464 0 472Z';
    const body=cut(owl,[0,0,330,475],bodyMask);
    // Continuação do peito por trás do disco facial, confinada ao pescoço.
    const neck=body.image.getContext('2d');
    neck.save();
    neck.clip(new Path2D('M120 161L143 107 250 98 292 144 291 183Q262 168 220 183L193 160Z'));
    neck.drawImage(owl,218,181,57,36,115,106,179,81);neck.restore();
    const head=cut(owl,[0,0,330,475],'M88 157L82 8H324V146L296 168Q272 181 248 180L207 172Q165 156 144 165L100 167Z');
    return {wings,mail,head,body};
}
function prepare(key,image,base,owl){
    if(key==='entry')return skyLayers(image,base);
    if(key==='delivery')return postOffice(image,base,owl);
}
function install(key,art,{plane,vertex,texture,layers,lights,petal,getTime,breeze}){
    const T=window.THREE;
    const sin=Math.sin;
    // A malha de cada peça usa coordenadas da aquarela. Nenhum destes
    // deslocamentos se aplica à câmara nem aos planos de arquitetura.
    function part(layer,code,extra={},uniforms='',order=40,box=layer.box){
        const sheet=texture(layer.image);sheet.premultiplyAlpha=true;
        const obj=plane(box,`
            uniform sampler2D sprite;
            void main(){gl_FragColor=texture2D(sprite,v);}`,
            {sprite:{value:sheet},...extra},24,28);
        obj.material.premultipliedAlpha=true;
        obj.material.vertexShader=uniforms+`
            mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
        `+vertex.replace('vec2 q=p;','vec2 q=p;\n'+code);
        obj.renderOrder=order;
        return obj;
    }
    if(key==='delivery'){
        // O envelope pousa durante as pausas. A asa adianta a subida,
        // e a ponta de cada pena acompanha o pulso com atraso.
        const pose={value:new T.Vector4()},life={value:new T.Vector4()};
        const uniforms='uniform vec4 pose,life;';
        const flight=`
            vec2 center=vec2(316.,648.);
            q=center+rot(pose.w)*(q-center)+vec2(1.65*sin(time*2.25),-1.)*pose.z*vec2(.115,1.);
        `;
        const shadow=plane([202,641,206,46],`
            uniform vec4 pose;
            void main(){
                vec2 d=v*2.-1.;
                d.y+=.45*d.x;
                float lift=pose.z/13.;
                float a=(.59-.28*lift)*exp(-6.*d.x*d.x-(21.-13.*lift)*d.y*d.y);
                gl_FragColor=vec4(.32,.151,.228,a);
            }`,{pose});
        shadow.renderOrder=43;
        for(let i=0;i<2;i++){
            const side=i?1:-1;
            part(art.wings[i],`
                float side=${side}.;
                vec2 joint=vec2(${i?'345.,635.':'280.,642.'});
                vec2 twig=p-joint;
                float span=clamp(side*twig.x/${i?'63.':'78.'},0.,1.);
                float u=pose.x-(.29+.5*span)*span+${i?'.08':'-.07'};
                float wave=sin(u)+.12*sin(2.*u+.55);
                float a=smoothstep(0.,.28,span)*(pose.y*(.31*wave+.096)+.048*sin(2.4*time+.6*side));
                float bend=pow(span,1.6)*cos(u)*pose.y;
                q=joint+rot(-side*a)*twig;
                q.x-=side*span*span*pose.y*(2.8+2.5*cos(u+.64));
                q.y+=4.6*bend+pose.y*span*(p.y-joint.y)*.095*cos(u);
            `+flight,{pose,life},uniforms,44+i);
        }
        part(art.mail,flight,{pose,life},uniforms,46);
        // O pescoço é a articulação. A expansão do peito some antes das garras.
        const birdBox=[43,565,146,210];
        const breath=`
            float chest=smoothstep(.28,.45,v.y)*(1.-smoothstep(.45,.68,v.y));
            q.x+=life.x*(v.x-.49)*8.*chest;
            q.y+=life.x*2.45*(1.-smoothstep(.38,.70,v.y));
        `;
        // Uma única superfície de plumagem. O ombro transmite o esforço
        // até as penas longas, sem sobrepor uma segunda cópia da asa.
        part(art.body,breath+`
            float wing=(1.-smoothstep(.40,.70,v.x+.45*(v.y-.47)))*smoothstep(.34,.61,v.y);
            float flex=wing*(.023*life.x+.019*sin(2.9*time-3.*v.y)*pose.y);
            vec2 joint=vec2(107.,646.);
            q=joint+rot(flex)*(q-joint);
        `,{life,pose},uniforms,48,birdBox);
        part(art.head,breath+`
            vec2 n=vec2(132.,637.);
            vec2 head=q-n;
            float look=life.y;
            float yaw=look*.32;
            // O bico avança um pouco mais do que as laterais do rosto.
            vec2 f=(p-vec2(132.,608.))/vec2(48.,39.);
            float surface=sqrt(max(.0,1.-min(.995,dot(f,f)*.82)));
            float blend=1.-smoothstep(.282,.382,v.y);
            head.x+=(cos(yaw)-1.)*head.x+sin(yaw)*(22.*surface+2.);
            head.y+=life.w*(3.5+2.3*surface);
            q=mix(q,n+rot(life.z)*head,blend);
        `,{life},uniforms,49,birdBox);

        const smooth=(a,b,t)=>{const k=Math.max(0,Math.min(1,(t-a)/(b-a)));return k*k*(3-2*k)};
        lights.push(()=>{
            const t=getTime(),u=(t+.67+.13*sin(.94*t))%9.75;
            const lift=(x,a,b)=>smooth(a,a+.48,x)*(1-smooth(b-.69,b,x));
            const beat=lift(u,0,3.45)+.87*lift(u,5.38,8.04);
            const phase=t*9.8+.68*sin(t*2.15)+.31;
            const height=lift(u,.38,3.93)+.74*lift(u,5.75,8.35);
            pose.value.set(phase,beat,height*(10.25+2.2*sin(phase+1.42)+1.1*sin(3.08*t)),height*.061*sin(3.4*t-.6));
            const observe=lift(u,.2,4.32)+lift(u,5.52,8.92);
            const tilt=lift(u,1,3.28)-.81*lift(u,6.03,8.05);
            const nod=.9*lift(u,4.55,5.93)+.3*beat*sin(phase*.5);
            life.value.set(sin(2.35*t+.17*sin(t)),.78*observe-.37+.115*sin(2*t),
                .167*tilt+.025*sin(1.95*t)+.054*observe,nod-.46*height);
        });
        return;
    }
    if(key!=='entry')return;
    // A porção inferior corre atrás da casa. O mesmo relógio governa
    // o brilho da nascente e a passagem do vídeo para o palco.
    const queda=window.LTYQueda();
    const pigmento=texture(queda.canvas);
    pigmento.premultiplyAlpha=true;
    const curso=plane(queda.box,`
        uniform sampler2D agua;
        void main(){gl_FragColor=texture2D(agua,v);}
    `,{agua:{value:pigmento}});
    curso.material.premultipliedAlpha=true;
    lights.push(()=>{
        if(curso.visible && queda.pintar(getTime()))pigmento.needsUpdate=true;
    });
    // As linhas de luz aceleram à medida que a água se afasta da borda.
    function waterfall(box,ox,oy,width,depth,nearRoof=false){
    // Limite em coordenadas da pintura, independente da resolução e do vento.
    // Transição dos reflexos superiores para o plano de fundo mascarado.
    const clearance=nearRoof ? `
          (1.-smoothstep(385.,398.,p.y))*
          mix(1.,smoothstep(172.,183.,p.x),smoothstep(372.,385.,p.y))
    ` : '1.';
    plane(box,`
       float strand(float d,float w){return exp(-d*d/(w*w));}
       void main(){
          float y=(p.y-${oy}.)/${depth.toFixed(3)};
          float fall=sqrt(max(0.,y+4.));
          float h=clamp(y/82.,0.,1.);
          float drift=h*h*h*(5.+air*3.);
          float x=(p.x-${ox})/${width.toFixed(3)}+14.*exp(-.17*max(0.,y))-drift;
          float inside=smoothstep(-.5,8.,y)*(1.-smoothstep(44.,82.,y+4.7*sin(x*.78+time*1.86)+2.5*sin(x*2.18+time)));
          float veil=(1.-smoothstep(10.7,15.6,abs(x)))*inside;
          float bright=0.;
          for(int i=0;i<8;i++){
              float k=float(i),t=time*(4.65+.25*sin(7.*k));
              float stream=-13.1+3.74*k+sin(2.28*k+.54*fall)*1.24+.48*sin(t+1.4*k-fall);
              float r=fall*(2.3+.38*cos(k))-t*2.32+7.7*k;
              float w=.77+.26*cos(r);
              bright+=strand(x-stream,w)*(.43+.21*sin(r)+.25*sin(r*.55+.81*k));
          }
          float foam=pow(.5+.5*sin(3.2*fall-10.4*time+.89*x),3.);
          float mist=strand(x,16.+3.*sin(.78*time))*strand(y-61.+3.*sin(time*1.83+.46*x),11.);
          float a=inside*(bright+.115*foam)+veil*.13+mist*.3;
          a*=smoothstep(.0,.19,v.x)*(1.-smoothstep(.81,1.,v.x))*(1.-smoothstep(14.,28.,abs(x)));
          gl_FragColor=vec4(1.,.976,1.,min(.94,a)*(${clearance}));
       }`);
    // As gotículas se separam na bruma e derivam para o céu vazio.
    plane([ox-width*27,oy+depth*39,width*84,depth*47],`
        void main(){
            float a=0.;
            for(int i=1;i<=14;i++){
                float k=float(i);
                float u=fract(time*(.51+.24*fract(k*.317))+k*.613);
                vec2 pos=vec2(168.+11.*sin(k*4.8)+u*(16.+12.*sin(5.1*k)+4.*air),342.+u*31.+cos(k*6.045)*3.);
                vec2 local=(p-vec2(${ox},${oy}.))/vec2(${width.toFixed(3)},${depth.toFixed(3)})+vec2(170.5,296.);
                vec2 d=(local-pos)*vec2(1.,.58+u*.53);
                a+=exp(-dot(d,d)*1.45)*sin(u*3.14159)*.92;
            }
            gl_FragColor=vec4(1.,.976,.95,a*(${clearance}));
        }`);
    }
    waterfall([134,289,80,115],170.5,296,1.0,1.22,true);
    waterfall([1470,651,65,96],1503.5,659,.72,.94);
    // As nuvens têm movimento restrito à área de céu entre as ilhas.
    for(const [x,y,w,h,rate] of [[426,609,623,214,.29],[869,628,521,225,.37],[302,805,1112,136,.24]]){
        plane([x,y,w,h],`
          void main(){
             vec2 edge=smoothstep(vec2(0.),vec2(.26,.32),min(v,1.-v));
             float t=time*${rate};
             vec2 d=vec2(10.*sin(t+p.y*.008),2.85*cos(t*1.42+p.x*.011));
             gl_FragColor=vec4(paint(p+d*edge.x*edge.y),1.);
          }`);
    }
    const wind={value:new T.Vector4()};
    const airUniform='uniform vec4 wind;';
    lights.push(()=>{
        const t=getTime();
        wind.value.set(breeze(t-.12),breeze(t-.41),breeze(t-.59),breeze(t-.88));
    });
    part(art.canopy,`
        float crown=1.-smoothstep(196.,280.,p.y);
        float tip=smoothstep(179.,247.,p.x);
        float b=wind.y*.051+wind.z*.027;
        float branch=smoothstep(0.,60.,abs(p.x-174.));
        float sway=b*(.44+.38*crown)+.023*branch*sin(2.35*time-.095*p.x+.033*p.y);
        q=vec2(174.,279.)+rot(sway*smoothstep(0.,31.,279.-p.y))*(p-vec2(174.,279.));
        q.y+=tip*(3.*wind.z+1.9*sin(time*3.10-.09*p.x));
        q.x+=1.4*tip*sin(time*3.1);
    `,{wind},airUniform);
    part(art.tree,`
        float k=(1.-smoothstep(294.,374.,p.y))*(1.-smoothstep(1536.,1552.,p.x));
        q=vec2(1529.,373.)+rot((.061*wind.w+.028*sin(2.42*time-.09*p.x+.037*p.y))*k*k)*(p-vec2(1529.,373.));
        q.y+=(p.x-1532.)*.03*k*sin(time*2.5);
        q=mix(p,q,1.-smoothstep(1540.,1553.,p.x));
    `,{wind},airUniform);
    part(art.bloom,`
        float tip=smoothstep(17.,180.,p.x)*smoothstep(0.,60.,941.-p.y);
        float up=(1.-smoothstep(810.,942.,p.y))*smoothstep(0.,44.,p.x);
        float wave=wind.x*.36+wind.y*.64;
        q.x+=up*(7.5*wave+1.9*sin(time*2.94-v.x*4.))+.9*tip*wind.x;
        q.y+=tip*(6.7*wind.z+2.7*sin(time*2.84-v.x*4.))*(1.-smoothstep(919.,941.,p.y));
        q.y-=up*2.2*sin(time*2.15+p.x*.045);
    `,{wind},airUniform);
    // Um meteoro breve, apenas no trecho de céu acima dos títulos.
    // O rastro afina e se apaga de trás para frente.
    const streak=plane([291,6,240,148],`
        void main(){
            float u=(mod(time+.18,11.83)-.85)/1.34;
            float s=(502.-p.x)/188.;
            float trail=u-s;
            float w=clamp(1.-trail*2.7,0.,1.);
            float y=29.+s*(68.+30.*s);
            float dy=p.y-y;
            float mask=smoothstep(0.,.24,s)*(1.-smoothstep(.77,1.,s));
            float core=exp(-dy*dy*1.95)+.3*exp(-dy*dy*.14);
            vec2 head=vec2(188.*trail,dy);
            float spark=exp(-.09*dot(head,head))+.64*exp(-.017*dot(head,head));
            float alpha=spark+core*w*w*step(0.,trail);
            gl_FragColor=vec4(mix(vec3(1.,.78,.41),vec3(1.,1.,.93),w),min(1.,alpha*mask));
        }`);
    streak.renderOrder=1;
    lights.push(()=>{
        const age=(getTime()+.18)%11.83;
        streak.visible=age>.82&&age<2.73;
    });
    // As pétalas se soltam das flores e somem antes de chegar ao texto.
    const leaf=texture(petal);leaf.premultiplyAlpha=true;
    for(const [x,y,span,count] of [[181,206,159,8],[1487,310,133,6],[1318,519,142,5],[56,66,108,4]]){
        const seeds={value:new T.Vector4(x,y,span,count)};
        plane([Math.max(0,x-63),y-6,span+120,191],`
            uniform vec4 seeds;
            uniform sampler2D petal;
            void main(){
                vec4 col=vec4(0.);
                for(int i=0;i<8;i++){
                    if(float(i)>=seeds.w)break;
                    float k=float(i)+seeds.x;
                    float u=fract(.731*k+time*(.128+.086*fract(k*.417)));
                    float a=3.24*time+k*2.16;
                    vec2 pos=seeds.xy+vec2(35.*sin(3.7*k)+seeds.z*u*.70+u*(air*15.+24.*sin(8.*u+k)),14.+145.*u+6.*sin(a*.6));
                    vec2 d=mat2(cos(a),sin(a),-sin(a),cos(a))*(p-pos);
                    d/=vec2(10.+4.*sin(k*4.),2.+7.*abs(cos(.72*a)));
                    if(max(abs(d.x),abs(d.y))<.5){
                        vec4 tex=texture2D(petal,d+.5);
                        col+=tex*smoothstep(.0,.1,u)*(1.-smoothstep(.65,.99,u));
                    }
                }
                gl_FragColor=vec4(col.rgb/max(col.a,.001)*vec3(1.,.88,.91),col.a*.95);
            }`,{seeds,petal:{value:leaf}});
    }
}
window.Movimento={prepare,install,dissolve,heal};
})();

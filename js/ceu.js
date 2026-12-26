/* Camadas exclusivas da abertura. As imagens originais continuam intactas. */
(() => {
 'use strict';
 function sheet(w,h) {
    const c=document.createElement('canvas');
    c.width=w;c.height=h;return c;
 }
 // Repõe a textura de céu de ambos os lados do objeto removido.
 function skyPatch(ctx,box,path) {
    const [x,y,w,h]=box;
    const mask=sheet(w,h).getContext('2d');mask.translate(-x,-y);
    const shape=new Path2D(path);
    mask.lineWidth=5;mask.lineJoin='round';mask.fill(shape);mask.stroke(shape);
    const coverage=mask.getImageData(0,0,w,h).data;
    const img=ctx.getImageData(x,y,w,h),data=img.data,src=data.slice();
    const points=[];
    for(let r=0;r<h;r++){
        let l=0,b=w-1;
        while(l<w&&!coverage[(w*r+l)*4+3])l++;
        while(b>l&&!coverage[(w*r+b)*4+3])b--;
        if(l>=w)continue;
        for(let i=l;i<=b;i++){
            const idx=(r*w+i)*4;
            const t=(i-l+1)/(2+b-l);
            points.push(idx);
            for(let k=0;k<3;k++){
                let value=0;
                for(let z=1;z<=5;z++){
                    const a=src[4*(w*r+Math.max(0,l-z))+k],b1=src[4*(w*r+Math.min(w-1,b+z))+k];
                    value+=(a*(1-t)+b1*t)/5;
                }
                data[idx+k]=value;
            }
        }
    }
    const floats=new Float32Array(data);
    for(let pass=0;pass<28;pass++){
        for(const n of points){
            const a=n<4*w?n:n-4*w,b=n>=4*w*(h-1)?n:n+4*w;
            for(let k=0;k<3;k++)floats[n+k]=(floats[n-4+k]+floats[n+4+k]+floats[a+k]+floats[b+k])*.25;
        }
    }
    // Grão com a mesma frequência que o papel junto à borda.
    for(const n of points){
        const grain=Math.sin(72.33*n)*Math.cos(.71*n)*2.6+1.3*Math.sin(.81*(n/4%w)+.57*Math.floor(n/(4*w)));
        for(let k=0;k<3;k++)data[n+k]=floats[n+k]+grain;
    }
    ctx.putImageData(img,x,y);
 }
 function arc(ctx,front) {
    ctx.save();ctx.translate(112,83);ctx.rotate(-.345);
    for(const [radius,thickness,color] of [[18.7,.95,'#fff0ae'],[17,2.4,'#fce7be'],[16.9,.74,'#d4a37f'],[15.8,.9,'#fff8e3'],[14.1,.43,'#ffdb96']]){
        ctx.beginPath();ctx.ellipse(0,0,106-(18.7-radius)*1.4,radius,0,front?0:Math.PI,front?Math.PI:Math.PI*2);
        ctx.lineWidth=thickness;ctx.strokeStyle=color;ctx.stroke();
    }
    ctx.restore();
 }
 // Balão dos correios. Os gomos recebem luz de um só lado. O cesto
 // e os cabos respondem com atraso à aceleração do balão.
 function aerostat(){
    const c=sheet(288,400),g=c.getContext('2d');
    g.scale(2,2);g.translate(72,0);
    const fill=(d,f,s='#86536c',l=1.35)=>{
        const p=new Path2D(d);
        if(f){g.fillStyle=f;g.fill(p);}
        if(s){g.lineWidth=l;g.strokeStyle=s;g.stroke(p)}
    };
    const wash=(a,b,d)=>{
        const grad=g.createLinearGradient(-31,11,46,119);
        grad.addColorStop(0,a);grad.addColorStop(.44,b);grad.addColorStop(1,d);
        return grad;
    };
    const plum=wash('#efc8eb','#be8ace','#70478d'),peach=wash('#fff2cb','#ffd6ae','#c47a86');
    const rose=wash('#ffd7cf','#f5aab7','#ac5889'),gold=wash('#fffaac','#ffd187','#b47340');
    const silk='M0 10 C-36 10 -61 33 -60 66 C-59 99 -27 111 -17 137 L17 137 C27 111 59 99 60 66 C61 33 36 10 0 10Z';
    fill(silk,plum);
    for(const side of [-1,1]){
        g.save();g.scale(side,1);
        fill('M0 10 C30 9 51 36 47 71 C45 94 27 110 15 137 H6 C12 105 23 83 21 56 Q19 22 0 10Z',peach,'#995463');
        fill('M0 10 C21 14 36 37 34 67 C32 93 16 117 11 137 H5 Q15 92 15 60 Q15 27 0 10Z',rose,'#c07b74',1.1);
        g.restore();
    }
    fill('M-5 137 C-12 106 -38 40 0 10 C38 40 12 106 5 137Z',plum,'#bc7e85');
    const light=g.createRadialGradient(-26,32,1,2,60,68);
    light.addColorStop(0,'#fffbdfb3');light.addColorStop(.6,'#ffeacd1a');light.addColorStop(1,'#854b7638');
    fill(silk,light,'#8e5b72',1.55);
    g.lineCap='round';
    for(const side of [-1,1]){
        g.save();g.scale(side,1);
        for(const [w,col] of [[3,'#a05e4a'],[1.8,'#ffe7a3']]){
            fill('M0 82 Q14 105 30 81 Q43 99 56 78',null,col,w);
            fill('M0 78 Q15 97 30 77 Q44 93 58 73',null,col,w*.55);
        }
        fill('M28 81L30 76 34 81 30 89Z',gold);
        fill('M28 94L31 90 33 94 31 101Z','#ffe7ae','#b97d64',.9);
        fill('M11 138L12 168 M-2 139L-2 164',null,'#8d4d48',1.9);
        g.restore();
    }
    fill('M-15 12Q0 5 15 12Q14 19 0 19Q-14 18 -15 12Z',gold);
    fill('M-18 129Q0 134 18 129L15 141H-15Z',gold);
    fill('M-14 134H14',null,'#fff4ce',1.7);
    const star=(x,y,r)=>{
        g.save();g.translate(x,y);g.scale(r,r);
        fill('M0 -1L.22 -.19  .77 0 .22 .17 0 1 -.22 .17 -.77 0 -.22 -.19Z','#fff2b1','#bd784d',.08);
        g.restore()
    };
    star(0,58,18);star(0,92,8);star(-51,58,6);star(49,52,5);
    fill('M-16 162 Q0 158 16 162 L13 185 Q0 190 -13 185 Z',wash('#fff2be','#dd9367','#92543c'),'#784554',2);
    fill('M-17 161Q0 157 17 161L16 167Q0 164 -16 167Z',gold);
    fill('M-12 168H12V182H-12Z','#ffecd2','#8f504a',1.2);
    fill('M-11 169L0 176 11 169',null,'#b57664',1.1);
    g.beginPath();g.arc(0,175,2.7,0,7);g.fillStyle='#bd4c66';g.fill();
    const pixels=g.getImageData(0,0,c.width,c.height);
    for(let i=0;i<pixels.data.length;i+=4){
       const speckle=6*Math.sin(i*6.72)*Math.cos(i*.18)+3.8*Math.sin(i*.06+Math.floor(i/1152)*.3);
       for(let j=0;j<3;j++)pixels.data[i+j]+=speckle;
    }
    g.putImageData(pixels,0,0);
    return c;
 }
 // Dois aros de ourivesaria com eixos fixos. Marcações, engastes e reflexo
 // acompanham a fase de cada aro. O metal não perde a seção ao girar.
 const bussola=[1499,47,108,108];
 function rosa(g,t){
    const {PI,cos,sin}=Math, tau=2*PI;
    g.save();g.translate(54,54);g.lineJoin=g.lineCap='round';
    function tracar(p,largura,cor){
       g.lineWidth=largura;g.strokeStyle=cor;g.stroke(p);
    }
    function brilho(x,y,r,lum){
       const halo=g.createRadialGradient(x,y,0,x,y,r);
       halo.addColorStop(0,'rgba(255,244,178,'+lum+')');
       halo.addColorStop(1,'rgba(255,217,128,0)');
       g.fillStyle=halo;g.fillRect(x-r,y-r,r*2,r*2);
    }
    function estrela(x,y,r,giro,pontas){
       g.save();g.translate(x,y);g.rotate(giro);
       for(let i=0;i<pontas;i++){
          const alt=i%2&&pontas===8;
          const h=alt?r*.65:r,b=r*(pontas===8?.112:.24);
          for(const lado of [-1,1]){
             const face=new Path2D();
             face.moveTo(0,-h);face.lineTo(b*lado,-b*1.7);face.lineTo(0,0);face.closePath();
             tracar(face,r>10?.68:.49,'#a56449');
             g.fillStyle=lado<0?'#fffad8':alt?'#e5a053':'#f6c268';g.fill(face);
          }
          g.rotate(tau/pontas);
       }
       g.fillStyle='#fffbe3';g.beginPath();g.arc(0,0,r*.15,0,tau);g.fill();
       g.restore();
    }
    // Frente do meridiano de norte a sul. Frente da órbita inclinada de
    // oeste a leste. Em cada volta o retorno passa atrás da rosa.
    function banda(deitado,frente){
       const rx=deitado?42:29,ry=deitado?12.3:29;
       const inicio=deitado?0:-PI/2;
       const fase=deitado?PI-.28-t*tau/15.5:inicio+.42+t*tau/12.8;
       g.save();
       if(deitado)g.rotate(-.47);
       const arco=new Path2D(),a=inicio+(frente?0:PI);
       arco.ellipse(0,0,rx,ry,0,a,a+PI);
       tracar(arco,2.08,'#9d5e57b5');
       tracar(arco,1.48,frente?'#ffd18c':'#e4a975');
       tracar(arco,.67,frente?'#fff8ce':'#fce4aa');
       for(let j=0;j<24;j++){
          const f=fase+tau*j/24;
          if((sin(f-inicio)>=0)!==frente)continue;
          const x=rx*cos(f),y=ry*sin(f);
          if(j%3===0){
             const r=j%12===0?5.1:j%6===0?2.55:1.48;
             if(j%12===0)brilho(x,y,9,frente?.76:.28);
             estrela(x,y,r*(frente?1:.64),Math.atan2(ry*cos(f),-rx*sin(f)),4);
          }else{
             g.beginPath();g.arc(x,y,frente?.69:.49,0,tau);
             g.fillStyle=frente?'#ffffe3':'#b66d4c';g.fill();
          }
       }
       g.restore();
    }
    banda(true,false);banda(false,false);
    const eixo=new Path2D('M0 -43V43M-38 -1H-24');
    tracar(eixo,1.6,'#be794e');tracar(eixo,.79,'#ffedaa');
    for(const y of [-40,40])estrela(0,y,4.6,0,4);
    estrela(-38,-1,3.7,.15,4);
    brilho(0,0,20,.4);estrela(0,0,25.5,.038,8);
    banda(false,true);banda(true,true);
    g.restore();
 }
 function mecanismo({plane,texture,lights,getTime}){
    const suporte=sheet(270,270),g=suporte.getContext('2d');
    const tinta=texture(suporte);tinta.premultiplyAlpha=true;
    const mesh=plane(bussola,'uniform sampler2D metal;void main(){gl_FragColor=texture2D(metal,v);}',{metal:{value:tinta}});
    mesh.material.premultipliedAlpha=true;
    g.scale(2.5,2.5);
    lights.push(()=>{
       if(!mesh.visible)return;
       g.clearRect(0,0,108,108);rosa(g,getTime());tinta.needsUpdate=true;
    });
 }
 function ramo(g,image){
    // Mantém o tronco original junto das rosas. A bifurcação termina em
    // folhas do mesmo galho, com o pecíolo encaixado na nova ponta.
    const path='M43 378L51 372 59 363 65 374 78 374 82 382 73 392 73 408 63 418 59 429 54 430 45 416 40 392Z';
    const sky=g.getImageData(182,354,54,80).data;
    Movimento.heal(g,[35,356,54,80],path,1.15,(x,y)=>{
       if(x<45||y<367||y>422||x>77)return;
       const i=((y-356)*54+x-35)*4;
       return [sky[i]+9,sky[i+1]+4,sky[i+2]+6];
    });
    Movimento.heal(g,[35,430,15,14],'M39 435L44 434 45 440 41 441Z',1);
    g.save();g.lineCap='round';
    for(const [thickness,color] of [[3.8,'#794038'],[2.2,'#a16b42'],[.75,'#ebad75']]){
       g.lineWidth=thickness;g.strokeStyle=color;
       g.stroke(new Path2D('M52 437Q47 415 64 402Q71 396 71 389M55 412Q63 408 72 408M53 415Q55 403 50 396'));
    }
    function folha(x,y,angle,scale){
       g.save();g.translate(x,y);g.rotate(angle);g.scale(scale,scale);g.translate(-29,-404);
       g.clip(new Path2D('M29 405Q12 400 22.5 371.5Q40 390 29 405Z'));
       g.drawImage(image,0,0);g.restore();
    }
    folha(70,393,.93,.82);folha(70,394,.17,.71);
    folha(71,408,1.32,.76);folha(52,401,-.09,.75);
    g.restore();
 }
 function compose(image,disk) {
    const sky=sheet(1672,941),g=sky.getContext('2d',{willReadFrequently:true});
    g.imageSmoothingQuality='high';g.drawImage(image,0,0);
    skyPatch(g,[88,20,143,139],'M149 31Q180 27 188 41Q122 63 159 106Q187 126 212 100Q211 141 161 146Q111 147 100 105Q88 53 149 31Z');
    skyPatch(g,[221,0,80,194],'M257 0H263V86L266 109 280 99 276 115 293 121 276 128 282 144 266 135 263 163 267 178 260 188 253 180 256 156 253 136 238 144 244 129 228 123 244 115 238 98 252 109 256 86Z');
    skyPatch(g,[1394,0,40,165],'M1412 0H1416L1417 122 1424 145 1413 160 1404 147 1411 123Z');
    skyPatch(g,[1413,0,68,125],'M1445 0H1450L1451 56 1455 75 1467 64 1462 80 1472 86 1461 90 1467 106 1454 97 1447 116 1442 97 1430 107 1435 91 1422 86 1436 79 1429 63 1440 74Z');
    skyPatch(g,[1241,268,52,66],'M1266 275L1282 294 1275 316 1266 326 1250 296Z');
    // Recupera em conjunto o céu atrás do papel e do pontilhado. A fibra
    // local vem de uma região livre da aquarela, sem copiar outra estrela.
    for(const [box,contour] of [
      [[250,181,175,60],'M263 223Q278 231 296 211Q315 190 337 204Q358 216 367 210L376 192 413 203 403 224 364 215Q350 219 333 209Q315 197 299 214Q278 235 263 223Z'],
      [[1216,142,159,93],'M1229 219Q1244 223 1254 203Q1269 186 1295 195Q1312 201 1328 183L1322 170 1353 153 1363 171 1333 188Q1311 205 1293 200Q1269 192 1258 206Q1246 228 1229 219Z'],
      [[1093,531,196,91],'M1106 606Q1121 609 1134 593Q1148 581 1171 590Q1199 598 1216 575L1208 559 1245 544 1252 557 1275 552 1253 560 1255 565 1219 581Q1197 602 1170 595Q1147 584 1136 597Q1122 614 1106 606Z']
    ]){
       const [x,y,w,h]=box;
       const tecido=g.getImageData(590,y-8,w+16,h+16).data;
       const anterior=g.getImageData(...box).data;
       Movimento.heal(g,box,contour,7.8,null,1350);
       const color=g.getImageData(...box),pixels=color.data;
       for(let i=0;i<w*h;i++){
          const p=i*4,j=4*((8+(i/w|0))*(w+16)+8+i%w);
          if(pixels[p]===anterior[p]&&pixels[p+1]===anterior[p+1]&&pixels[p+2]===anterior[p+2])continue;
          let vizinhos=0;
          for(const d of [-4,-2,0,2,4])for(const e of [-4,-2,0,2,4])
             vizinhos+=tecido[j+1+4*(d*(w+16)+e)];
          const grao=Math.max(-10,Math.min(10,tecido[j+1]-vizinhos/25));
          for(let k=0;k<3;k++)pixels[p+k]+=grao;
       }
       g.putImageData(color,x,y);
    }
    ramo(g,image);
    skyPatch(g,[1497,49,113,107],'M1549 57L1557 57 1558 68 1573 74 1592 78 1591 92 1585 102 1579 123 1561 133 1556 147 1549 147 1546 133 1529 123 1514 123 1511 101 1519 99 1527 84 1523 71 1545 69Z');
    const back=sheet(448,332),front=sheet(448,332);
    for(const c of [back,front]){
        const ctx=c.getContext('2d');ctx.scale(2,2);arc(ctx,c===front);
    }
    const halo=g.createRadialGradient(184,90,53,184,90,101);
    halo.addColorStop(0,'#fff0d152');halo.addColorStop(1,'#ffded200');
    g.fillStyle=halo;g.fillRect(81,0,210,200);g.drawImage(back,72,7,224,166);
    // Céu atrás da margem direita da ilha original, até o fim da antiga ponte.
    const borda=g.getImageData(478,449,88,72).data;
    Movimento.heal(g,[469,449,97,72],
       'M481 470Q505 451 548 460L560 475 554 496 547 511 538 510 529 494 514 486 495 487 485 480 478 480 476 474Z',1.3,(x,y)=>{
          if(x>=483||y<466||y>481)return;
          const t=(y-459)/43;
          return [0,1,2].map(k=>borda[4*(10*88+4)+k]*(1-t)+borda[4*(53*88+10)+k]*t);
       },375);
    // A nascente do gazebo usa o pigmento da primeira cachoeira. A máscara
    // fica sobre a pedra do lado esquerdo, encolhe e termina em névoa.
    const flow=sheet(40,100),f=flow.getContext('2d');
    f.drawImage(image,151,295,37,78,0,0,36,96);
    const stream=f.createLinearGradient(0,0,0,96);
    for(const [t,opacity] of [[0,0],[.08,.84],[.4,.98],[.67,.62],[.95,0]])stream.addColorStop(t,'rgba(255,255,255,'+opacity+')');
    f.globalCompositeOperation='destination-in';f.fillStyle=stream;f.fillRect(0,0,40,100);
    const sides=f.createLinearGradient(0,0,36,0);
    for(const [t,opacity] of [[0,0],[.17,1],[.82,1],[1,0]])sides.addColorStop(t,'rgba(255,255,255,'+opacity+')');
    f.fillStyle=sides;f.fillRect(0,0,40,100);
    g.drawImage(flow,1488,656,30,91);
    const balloon=aerostat(),still=sheet(1672,941),ctx=still.getContext('2d');
    ctx.imageSmoothingQuality='high';ctx.drawImage(sky,0,0);
    for(const [kind,,,,,,d] of Cenarios.masks.entry){
       if(kind!=='airmail')continue;
       ctx.save();ctx.clip(new Path2D(d));ctx.drawImage(image,0,0);ctx.restore();
    }
    window.Movimento.dissolve(ctx);
    const queda=window.LTYQueda();
    ctx.drawImage(queda.canvas,...queda.box);
    ctx.drawImage(disk,117,23,134,134);ctx.drawImage(front,72,7,224,166);
    ctx.save();ctx.translate(...bussola.slice(0,2));rosa(ctx,0);ctx.restore();
    ctx.drawImage(balloon,1236,239,68,94);

    return {sky,front,disk,balloon,still,postal:image};
 }
 function voo(art,{plane,texture,vertex}){
    const paint=texture(art.balloon);paint.premultiplyAlpha=true;
    const mesh=plane([1236,239,68,94],`
      uniform sampler2D silk;
      void main(){gl_FragColor=texture2D(silk,v)*.94;}
    `,{silk:{value:paint}},12,20);
    mesh.material.premultipliedAlpha=true;
    mesh.material.vertexShader=vertex.replace('vec2 q=p;',`
      float a=.028*air+.052*sin(time*1.09);
      vec2 pivot=vec2(1270.,267.);
      vec2 q=pivot+mat2(cos(a),sin(a),-sin(a),cos(a))*(p-pivot);
      q+=vec2(10.*sin(.43*time)+3.5*sin(.88*time),11.*sin(.72*time+.24)+3.*sin(1.42*time));
      q.x+=smoothstep(.68,.89,v.y)*(1.75*sin(2.07*time-.64)+air*.65);
    `);
 }
 window.Ceu={compose,voo,mecanismo};
})();

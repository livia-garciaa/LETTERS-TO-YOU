/* Máscaras locais, em coordenadas da pintura. Mantemos a ilustração original
   disponível para a versão estática e o recorte de cada articulação separado. */
(() => {
 'use strict';
 const tela=(w,h)=>Object.assign(document.createElement('canvas'),{width:w,height:h});
 const copiar=origem=>{
    const c=tela(origem.width,origem.height);
    c.getContext('2d',{willReadFrequently:true}).drawImage(origem,0,0);
    return c;
 };
 // A pena corre sobre uma pauta curva. Cada sinal tem uma haste,
 // um laço ou uma estrela. Os caminhos não dependem de fontes externas.
 const pena=[
  'M0 0Q4 -7 4 -4C3 2 1 1 6 -.9',
  'M0 0C3 -1 6 -8 4 -8C1 -8 1 3 6 -1',
  'M0 0Q3 -1 2 -4Q4 -4 4 0C4 5 -1 3 6 -1',
  'M0 0Q3 -5 3 -3C0 1 5 1 6 -1M4 -6L5 -5',
  'M0 0C3 -6 6 -4 4 -3S1 2 6 -1M3 -8Q6 -6 7 -8',
  'M0 0Q2 -5 2 0Q4 -6 4 -1Q5 0 6 -1',
  'M0 0C4 -4 6 -9 3 -6Q0 -4 2 -2T6 -1M0 -5L6 -5',
  'M0 0Q4 -1 5 -4C4 1 -2 5 0 2Q1 1 6 -1',
  'M0 0C1 -5 4 -5 4 -4C4 -1 -1 -1 6 -1',
  'M0 0Q1 -2 5 -5C0 -2 3 2 6 -1M2 -6L3 -7',
  'M0 0Q4 -7 5 -2Q1 2 6 -1M1 -4Q4 -7 6 -5',
  'M0 0C4 -9 7 -2 2 -2Q4 1 6 -1'
 ].map(s=>new Path2D(s));
 function manuscrito(ctx){
    const star=new Path2D('M0 -5Q.4 -.6 3.7 0Q.4 .3 0 4Q-.5 .4 -3.7 0Q-.5 -.6 0 -5Z');
    for(let page=0;page<2;page++){
      let seed=957+page*123;
      const rand=()=>((seed=seed*16807%2147483647)/2147483647);
      function trace(x,y,d,scale=1,gold=false){
        const u=x/100,v=y/120;
        const spine=200+v*89,top=573+v*107;
        const px=spine+(u+page-1)*(page?76:88);
        const slope=page?-11-v*9:-9-v*8;
        const py=top+slope*(u+page-1)-7.6*Math.sin(Math.PI*u);
        ctx.save();ctx.translate(px,py);
        ctx.transform(page?.76:.88,(slope-23.87*Math.cos(Math.PI*u))/100,.74,.88,0,0);
        ctx.scale(scale,scale);
        ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=.86;
        ctx.strokeStyle=gold?'#ac7129c9':'#7c402da3';
        if(d===star){ctx.fillStyle='#b37429e8';ctx.fill(d)}
        else ctx.stroke(d);
        ctx.restore();
      }
      for(const x of [13,50,87])trace(x,16,star,x===50?1.5:.67);
      const ornament=new Path2D('M0 0C7 -9 9 7 14 0C17 -6 10 -4 15 -2T30 0');
      for(const x of [17,55])trace(x,16,ornament,1,true);
      for(let line=0;line<8;line++){
        let y=29+line*9.7,x=10;
        if(!line){
          trace(x,y+1,new Path2D(page?'M0 -5C6 -17 13 -6 6 -5C-2 -3 0 6 8 -2M1 -4L9 -7':'M0 0C9 -12 1 -12 1 -7C0 -3 8 -8 7 -11Q4 2 10 -1M0 -3L9 -6'),1.19,true);
          x+=12;
        }
        const end=line===7?48+rand()*26:89;
        for(;x<end-4;x+=5.4){
          trace(x,y+rand()*.52,pena[Math.floor(12*rand())],.91+.12*rand());
          if(rand()<.24)x+=3.8;
        }
        if(line===7)trace(x+2,y,ornament,.61,true);
      }
      trace(50,109,star,.95);
      for(const x of [17,55])trace(x,109,ornament,.94,true);
    }
 }
 const arranjos={
   editor:['tulipas',[215,259,83,85],[210,255,98,88],
     'M245 340L228 336 220 326 212 310 213 298 224 300 214 275 219 272 234 289 230 261 234 260 248 282 257 298 267 262 274 260 269 287 280 273 284 278 276 304 301 284 305 289 286 321 297 316 300 323 276 336 267 340Z'],
   home:['lirios',[337,561,73,82],[336,563,76,82],
     'M361 639L349 630 352 620 340 606 338 584 344 583 359 604 361 568 368 568 373 581 383 571 390 576 385 608 400 583 404 586 399 600 407 598 404 608 396 616 401 617 396 633 385 639Z']
 };
 // As novas flores usam as aguadas da própria coleção. Cada corola possui
 // uma haste, textura e ponto de fixação próprios, sem repintar a escada.
 function florRecortada(arte,[x,y,w,h],contorno){
    const c=tela(w,h),g=c.getContext('2d');
    g.translate(-x,-y);
    if(contorno)g.clip(new Path2D(contorno));
    g.drawImage(arte,0,0);
    return c;
 }
 // Arranjo original da Sala: o pequeno atlas contém, na metade superior,
 // as flores recortadas da aquarela original e, abaixo, a escada já limpa.
 // A composição estática permanece a própria pintura, sem flores duplicadas.
 const vasoEscadaBox=[1520,445,152,190];
 function vasoOriginal(g,atlas){
    const [x,y,w,h]=vasoEscadaBox;
    g.drawImage(atlas,0,h,w,h,x,y,w,h);
    const cut=tela(w,h);
    cut.getContext('2d').drawImage(atlas,0,0,w,h,0,0,w,h);
    return {kind:'vaso-original',box:vasoEscadaBox,cut};
 }
 // Cinco hastes da própria pintura, articuladas na boca do vaso. Cada
 // ramo é quase rígido acima da primeira folha: a flor inclina, não ondula.
 // Os pontos seguem as hastes originais até as respectivas inflorescências.
 const ramosVaso=[
    {raiz:[1629,622],eixo:[[1629,622],[1611,561],[1596,519],[1587,486]],raio:23,flexao:.060,atraso:.12,fase:.8},
    {raiz:[1641,622],eixo:[[1641,622],[1636,558],[1642,507],[1652,466]],raio:21,flexao:.055,atraso:.04,fase:1.7},
    {raiz:[1621,622],eixo:[[1621,622],[1592,585],[1571,560],[1547,541]],raio:21,flexao:.062,atraso:.24,fase:2.9},
    {raiz:[1633,622],eixo:[[1633,622],[1618,591],[1608,570],[1602,560]],raio:20,flexao:.037,atraso:.19,fase:4.0},
    {raiz:[1647,622],eixo:[[1647,622],[1653,583],[1662,544],[1669,512]],raio:22,flexao:.040,atraso:.09,fase:5.2}
 ];
 function distanciaEixo(x,y,eixo){
    let minima=Infinity;
    for(let i=1;i<eixo.length;i++){
       const [ax,ay]=eixo[i-1],[bx,by]=eixo[i];
       const vx=bx-ax,vy=by-ay;
       const t=Math.max(0,Math.min(1,((x-ax)*vx+(y-ay)*vy)/(vx*vx+vy*vy)));
       minima=Math.min(minima,(x-ax-t*vx)**2+(y-ay-t*vy)**2);
    }
    return minima;
 }
 function instalarVasoOriginal(item,{plane,texture,vertex}){
    const T=window.THREE;
    const layer=texture(item.cut);
    layer.premultiplyAlpha=true;
    const mesh=plane(item.box,`
       uniform sampler2D layer;
       void main(){gl_FragColor=texture2D(layer,v);}
    `,{layer:{value:layer}},38,48);
    mesh.name='vaso-escada-original';
    mesh.material.premultipliedAlpha=true;
    // Os pesos acompanham o eixo das hastes, não a posição de cada pétala.
    // Transições suaves mantêm os pontos de contato entre ramos sem fendas.
    const uv=mesh.geometry.attributes.uv, a=[],b=[];
    const [x,y,w,h]=item.box;
    for(let i=0;i<uv.count;i++){
       const px=x+w*uv.getX(i),py=y+h*uv.getY(i);
       const pesos=ramosVaso.map(r=>Math.exp(-1.65*distanciaEixo(px,py,r.eixo)/r.raio**2));
       const total=pesos.reduce((sum,p)=>sum+p,0)||1;
       for(let j=0;j<4;j++)a.push(pesos[j]/total);
       b.push(pesos[4]/total);
    }
    mesh.geometry.setAttribute('vasoA',new T.Float32BufferAttribute(a,4));
    mesh.geometry.setAttribute('vasoB',new T.Float32BufferAttribute(b,1));
    const componentes=['x','y','z','w'];
    const movimento=ramosVaso.map((r,i)=>`
       inclinacao+=${i<4?'vasoA.'+componentes[i]:'vasoB'}*inclinar(p,vec2(${r.raiz[0]}.0,${r.raiz[1]}.0),${r.flexao.toFixed(3)},${r.atraso.toFixed(2)},${r.fase.toFixed(2)});`
    ).join('');
    mesh.material.vertexShader='attribute vec4 vasoA; attribute float vasoB;\n'+vertex.replace('void main(){',`
       // A mesma rajada alcança o buquê inteiro. As hastes respondem com
       // flexibilidade e atrasos distintos, e relaxam quando o sopro cessa.
       float sopro(float t){
          float intensidade=.52+.30*sin(t*.61+.45)+.18*sin(t*1.09-1.1);
          return max(0.,intensidade)*(.72+.28*sin(t*1.37+.2))-.08;
       }
       vec2 inclinar(vec2 ponto,vec2 raiz,float flexao,float atraso,float fase){
          float livre=smoothstep(0.,24.,raiz.y-ponto.y);
          float angulo=flexao*livre*(sopro(time-atraso)+.035*sin(time*1.9+fase));
          float s=sin(angulo),c=cos(angulo);
          vec2 d=ponto-raiz;
          return raiz+vec2(c*d.x-s*d.y,s*d.x+c*d.y)-ponto;
       }
       void main(){`).replace('vec2 q=p;',`
          vec2 inclinacao=vec2(0.);
          ${movimento}
          vec2 q=p+inclinacao;
          // O desenho original é cortado na borda da tela. Impede que
          // esse recorte revele uma faixa vazia; a raiz continua imóvel.
          float borda=smoothstep(1657.,1672.,p.x);
          q.x=mix(q.x,max(q.x,p.x),borda);
          q.y=mix(q.y,p.y,borda);`);
    return mesh;
 }
 // As corolas compartilham as folhas no pé do arranjo. As máscaras
 // terminam no cálice ou no primeiro encontro com outra haste.
 const corolas={
    tulipas:[
       [136,173,'M26 39H155L165 141Q166 169 142 177L117 182 78 176 43 136Z'],
       [213,139,'M153 0H282L270 92Q261 134 223 141L203 141Q165 137 159 101Z'],
       [298,190,'M270 154Q285 87 308 71L410 79V203L324 197 304 193Z'],
       [148,291,'M42 222L74 227Q79 182 120 197L130 181Q152 186 168 236Q176 272 150 292L112 303 44 269Z'],
       [233,279,'M201 232Q209 181 228 171L239 181Q282 154 292 207L322 196 278 282 244 284Q194 276 201 232Z']
    ],
    lirios:[
       [280,95,'M273 94L274 51 317 0H363L343 65 291 96Z'],
       [170,151,'M48 111L52 45 130 57 158 6 241 7 226 51 270 62 274 121 252 117 250 99 208 124Q220 152 201 202L187 200 132 160Q77 160 83 202L49 187 55 128 105 117Z'],
       [281,280,'M232 152Q259 109 310 151L355 122 409 137 406 177 367 204Q428 204 420 274L389 270 368 251Q407 299 354 326L338 297 316 280 268 302 265 251Q237 224 207 246Q211 225 224 216Q244 181 262 188L247 150Z'],
       [190,334,'M42 280Q82 236 113 252Q111 182 154 185L177 228Q195 204 221 202L224 214 207 246 213 241 205 257Q267 258 256 336L221 310 204 307 199 342 173 331 139 389 96 366 102 308Q60 294 66 336L32 333Z']
    ]
 };
 function separarArranjo(nome,arte,box){
    const [x,y,w,h]=box, escalaX=w/arte.width, escalaY=h/arte.height;
    const folhas=copiar(arte),g=folhas.getContext('2d');
    const partes=[{box,cut:folhas,x:x+w/2,y:y+h-3,kind:'stem',amplitude:.65,lag:.41,gentle:true}];
    // O movimento diminui até zero no encaixe de cada corola.
    for(const [i,[cx,cy,d]] of corolas[nome].entries()){
       const corte=florRecortada(folhas,[0,0,arte.width,arte.height],d);
       g.globalCompositeOperation='destination-out';g.fill(new Path2D(d));
       partes.push({box,cut:corte,kind:'stem',x:x+cx*escalaX,y:y+cy*escalaY,
          amplitude:1.6+i*.21,lag:.17*i,gentle:true,individualBloom:true,
          flowerRhythm:1.56+i*.154,flowerPhase:i*2.41});
    }
    // Compacta apenas a região ocupada. A resolução de duas amostras
    // por pixel é a mesma do arranjo no quadro sem movimento.
    for(const parte of partes){
       const origem=parte.cut;
       const rgba=origem.getContext('2d').getImageData(0,0,origem.width,origem.height).data;
       let x0=origem.width,y0=origem.height,x1=0,y1=0;
       for(let i=3;i<rgba.length;i+=4)if(rgba[i]>4){
          const px=(i>>2)%origem.width,py=Math.floor((i>>2)/origem.width);
          x0=Math.min(x0,px);x1=Math.max(x1,px);
          y0=Math.min(y0,py);y1=Math.max(y1,py);
       }
       const l=Math.floor(x0*escalaX)-2,t=Math.floor(y0*escalaY)-2;
       const largura=Math.ceil((x1+1)*escalaX)-l+2,altura=Math.ceil((y1+1)*escalaY)-t+2;
       parte.box=[x+l,y+t,largura,altura];
       parte.cut=tela(largura*2,altura*2);
       const ctx=parte.cut.getContext('2d');
       ctx.imageSmoothingQuality='high';
       ctx.drawImage(origem,-2*l,-2*t,w*2,h*2);
    }
    return partes;
 }
 function preparar(key,original,artes,atlasVaso){
    if(!arranjos[key])return {img:original,extras:[]};
    const [name,box,area,contorno]=arranjos[key], [x,y,w,h]=box;
    const img=copiar(original),g=img.getContext('2d');
    // Recompõe a madeira atrás das folhas com a textura do mesmo vão.
    const cor=g.getImageData(0,0,img.width,img.height).data;
    Movimento.heal(g,area,contorno,1.62,(x,y)=>{
        if(key==='editor'){
           if(x<219||y>336||x>298)return;
           if(y<267&&x>255)return;
           const u=207+Math.floor((x-207)*.079);
           const i=(u+img.width*y)*4;
           const a=cor[i]*.79+12;
           return [a,a*.62,a*.55];
        }
        if(y>=604&&y<614&&x>376){
           const i=(411+img.width*(y-2))*4;
           return [cor[i],cor[i+1],cor[i+2]];
        }
    });
    if(key==='editor'){
       Movimento.heal(g,[277,279,32,56],'M282 316L297 286 305 286 303 303 293 310 302 323 298 329 282 332Z',1.3);
       manuscrito(g);
    }else{
       Movimento.heal(g,[345,613,57,28],'M349 623L358 618 386 616 398 621 397 631 378 638 357 638Z',1.2,
         (x,y)=> (x>351&&x<395&&y<635) ? [126+12*Math.cos(.64*x),77+6*Math.cos(.64*x),72+6*Math.cos(.64*x)] : null);
    }
    const cut=tela(w*2,h*2),c=cut.getContext('2d');
    c.imageSmoothingQuality='high';c.drawImage(artes[name],0,0,w*2,h*2);
    const still=copiar(img);still.getContext('2d').drawImage(cut,...box);
    if(key==='editor'){
      Movimento.heal(g,[93,602,24,48],'M104 606Q103 613 99 626Q95 640 103 646L106 646Q116 639 104 606Z',.85);
      g.strokeStyle='#73351f';g.lineWidth=1.35;g.stroke(new Path2D('M104 654Q105 648 103 642'));
    }
    const extras=separarArranjo(name,artes[name],box);
    if(key==='home'&&atlasVaso)extras.push(vasoOriginal(g,atlasVaso));
    return {img,still,extras};
 }
 // Sinal da amplitude indica se o ponto preso fica acima ou abaixo.
 // As trepadeiras soltas têm contornos próprios. O primeiro ponto
 // preso de cada uma fica acima da ponta, mesmo nos ramos diagonais.
 const ramos={
   decorate:[
     // A haste desce à direita do armário e se abre acima da moldura.
     [9.6,[365,240,154,340],
       'M392 250L403 250 411 275 420 267 425 254 431 256 440 277 432 274 425 267 422 290 433 292 434 304 424 301 430 313 435 319 431 342 425 337 420 320 413 320 403 329 406 343 402 353 411 354Q420 345 427 363L425 369 410 363 407 384Q424 384 425 401L415 399 408 391 409 410 404 414 406 425Q418 431 413 440L406 434 404 442 409 456 405 471 401 466 401 478 398 488 407 500Q416 478 427 482L425 493 417 495 407 504 408 518 420 503 422 514 415 524 425 526 430 528 439 528 444 541 433 550 436 551 439 554 442 549 448 547 449 554 455 548 462 553 457 565 473 562 480 555 486 555 488 565 501 560 515 570 505 571 491 568 482 569 484 575 475 574 471 568 452 568 446 575 439 570 422 570 422 576 408 575 404 569 390 575 383 570 391 563 380 557 382 527 393 532 395 507 381 509 381 478 386 457 398 455 400 442 384 449 386 440 401 435 400 420 392 422 393 411 401 406 401 394 398 401 398 392 404 381 403 356 396 360 399 369 397 377 390 371 394 358 386 366 382 377 376 363 369 365 372 353 386 349 386 340 391 330 378 339 378 323 391 315 392 301 385 302 388 293 397 285 397 274 387 282 383 270Z'],
     [8.4,[955,424,78,148],
       'M1012 432L1028 431 1025 449 1016 458 1020 465 1014 477 1024 488 1025 499 1019 499 1025 514 1018 513 1012 503 1009 514 1011 525 1004 524 1005 532 1014 538 1011 546 1003 543 1007 555 1008 561 1001 557 998 550 994 558 986 564 986 555 981 557 978 564 967 568 958 567 964 558 972 560 966 552 967 549 979 552 987 548 996 538 999 528 988 528 988 513 1005 506 1004 496 1006 487 1015 481 1018 465 1007 473 1002 472 1003 458Z'],
     [5.3,[959,423,46,81],
       'M991 432L1002 440 994 448 991 456 989 469 978 472 982 481 978 487 973 481 970 485 972 495 969 498 965 488 968 478 966 471 981 465 989 457 989 449 982 448Z']
   ],
   editor:[
     [4.9,[406,216,58,151],
       'M415 222L422 227 430 235 439 241 450 234 458 257 452 286 446 320 447 337 435 357 425 359 415 339 415 321 421 311 415 289 418 276 422 254 419 241Z'],
     // A base das hortênsias fica no gargalo. Só o topo do buquê cede.
     [-4.1,[341,160,117,85],
       'M347 212Q351 195 367 192Q376 172 390 173Q401 156 412 171Q421 159 427 178Q441 178 441 196Q455 196 450 208Q460 224 439 239L425 234 414 214 403 211 395 219 385 207 366 221 352 224Z'],
     [6.8,[1060,598,53,61],
       'M1099 620L1108 619 1100 625 1105 633 1100 642 1090 645 1079 650 1080 639 1084 632 1080 627 1090 619 1099 620Z'],
     [5.8,[1058,696,54,53],
       'M1102 702L1105 709 1098 725 1091 730 1085 739 1066 744 1068 734 1074 721 1084 720 1091 725 1098 718Z'],
     [4.3,[1084,196,30,48],
       'M1099 201L1104 204 1103 210 1110 219 1106 227 1104 235 1096 240 1094 234 1100 228 1099 215 1092 220 1090 215 1096 207Z'],
     [5.8,[1146,438,42,54],
       'M1178 443L1184 448 1179 462 1177 472 1167 480 1151 481 1155 471 1157 463 1166 458 1174 460Z']
   ],
   home:[
     [6.7,[1567,290,36,83],
       'M1574 298Q1583 293 1594 298L1592 309 1589 313Q1596 321 1587 324L1590 330 1586 336Q1594 339 1585 345L1590 351 1587 361 1580 365 1575 359 1577 345 1574 341 1578 332 1575 326 1579 320 1574 316Z'],
     [7.9,[1601,278,41,121],
       'M1613 290L1623 281Q1636 284 1638 294L1633 302 1638 308 1634 321 1624 318 1621 322 1626 334 1622 341 1631 345 1634 354 1636 367 1633 379 1631 390 1625 394 1622 381 1617 374 1617 364 1613 356 1610 354 1612 347 1606 340 1609 333 1607 328 1615 321 1610 313 1613 305 1610 299Z'],
     [7.1,[956,75,42,99],
       'M962 91L972 83 985 85 988 93 983 98 990 104 985 108 977 106 977 116 982 119 980 128 985 134 984 145 991 148 989 157 984 157 982 168 978 164 978 150 972 143 975 131 971 126 965 131 962 125 967 114 962 111 966 103 961 100Z'],
     [5.9,[485,150,38,65],
       'M491 157L509 155 512 166 509 174 511 186 507 195 507 204 502 210 498 205 499 193 496 188 498 174 491 169Z']
   ],
   models:[
     // Abaixo dos arcos de vidro e dos encaixes dos montantes.
     [5.8,[119,105,46,70],
       'M125 112L146 110 155 113 162 120 158 124 151 123 158 131 155 135Q160 139 154 146Q160 155 151 157L151 165 147 169 140 172 135 168 134 159Q128 158 131 145L124 143 121 128Z',null,null,true],
     [7.4,[458,265,44,113],
       'M470 274L487 271 495 282 492 288 488 292 493 302 488 305 491 310 491 319 487 325 489 338 486 340 487 355 480 357 480 367 477 374 473 367 475 355 472 357 469 349 475 342 470 340 470 330 473 320 463 315 469 305 466 298 468 292 462 283Z'],
     [6.4,[669,215,33,60],
       'M675 219L693 219Q697 226 691 232L694 240 688 244 690 252 686 254 687 265 683 269 679 262 681 254 676 252 678 243 673 240 675 234 672 230Z'],
     [5.8,[1630,512,42,86],
       'M1646 523L1660 519 1672 526V548L1661 552 1666 561 1660 568 1662 584 1656 594 1650 590 1652 579Q1641 579 1642 566L1645 558 1638 554 1634 545Z'],
     [5.2,[1611,457,40,86],
       'M1622 482L1638 468 1646 474 1641 494 1642 501 1636 508 1640 518 1635 531 1625 534 1619 529 1620 520 1616 514 1622 505 1618 499 1621 495Z']
   ],
   entry:[
     [5.9,[8,289,30,56],
       'M12 297L28 295 28 305 32 311 27 313 28 320 24 324 26 333 23 341 19 336 20 325 16 324 18 317 14 314Z'],
     [5.5,[1456,647,37,58],
       'M1461 658L1477 652 1485 660 1482 665 1487 673 1481 676 1482 682 1477 686 1479 691 1476 699 1472 694 1473 685 1467 683 1468 673 1460 674Z'],
     [6.9,[1566,645,29,86],
       'M1570 654L1587 650 1590 660 1586 668 1588 673 1586 685 1589 694 1584 698 1586 704 1583 715 1585 722 1582 726 1578 717 1579 708 1574 700 1576 692 1573 687 1576 678 1571 674 1573 664Z']
   ],
   delivery:[
     [6.4,[445,627,33,84],
       'M454 635L468 632 475 637 471 646 475 656 469 657 466 655 470 668 470 682 473 689 470 696 463 691 462 703 458 708 455 699 457 693 452 693 451 684 456 679 456 675 450 677 450 664 454 656 449 657Z'],
     [5.2,[1137,597,48,63],
       'M1175 603L1180 608 1168 620 1172 628 1163 631 1155 636 1151 649 1144 652 1144 644 1149 632 1147 628 1155 620 1162 617Z']
   ]
 };
 const recortes={
   models:[
     [3.7,[335,0,111,178],'M382 0H386L388 59Q398 65 389 70L393 78C417 80 438 97 437.2 125C436.5 153 416 172 389 172C364 172 341 151 341 125C341 103 356 82 379 79L382 71Q374 64 383 60Z',385,0],
     [4.6,[1071,15,83,169],'M1105 18H1108L1110 80Q1121 83 1112 91L1116 98C1138 100 1147 114 1147 131C1147 148 1137 157 1120 163Q1120 169 1114 171L1111 179 1108 171 1100 168 1099 163C1086 158 1077 146 1077 131Q1076 105 1104 98L1106 91Q1095 82 1106 80Z',1107,18],
     [-5.3,[17,780,173,159],'M28 855Q19 837 42 835Q31 810 61 814Q64 790 85 802Q96 771 112 795Q143 783 139 803Q162 795 161 830Q183 827 177 855L171 865Q187 880 162 900Q154 930 138 915Q117 942 114 911L90 900 71 893Q56 904 42 887Q18 890 28 866Z'],
     [-3.4,[242,873,120,68],'M248 940Q252 923 270 919Q253 891 281 904Q303 862 321 892Q345 882 357 909L359 941H248Z'],
     [-4.3,[1411,825,181,116],'M1415 923Q1419 877 1442 883Q1441 830 1481 844Q1503 818 1522 849Q1551 838 1555 870Q1579 862 1576 889Q1598 895 1573 911L1561 930 1534 924 1517 941H1430Z'],
     [-4.7,[1529,747,143,129],'M1536 839Q1533 817 1548 812Q1548 783 1577 785Q1572 761 1593 768Q1610 744 1632 768Q1652 749 1672 768V827Q1653 843 1648 832Q1656 867 1622 852Q1619 877 1597 861Q1576 873 1567 848Q1542 860 1536 839Z'],
   ],
   entry:[
     [6.2,[1485,390,44,54],'M1497 397L1525 394 1520 414 1522 419 1518 423 1517 437 1512 440 1508 425 1509 411 1500 423 1497 417 1498 409 1490 410Z'],
     [4.8,[1524,387,36,48],'M1528 395L1552 390 1542 402 1545 409 1539 410 1539 423 1533 431 1532 412 1526 409Z'],
     [4.2,[1570,496,25,45],'M1574 504L1588 501 1589 513 1582 518 1584 526 1579 534 1576 524 1578 514Z'],
   ],
   home:[
     [7.3,[957,207,41,111],'M967 218L988 212 991 228 985 239 990 249 985 261 989 276 981 279 986 297 983 314 979 298 978 281 973 276 979 264 965 262 973 251 967 245 977 236Z'],
     [6.6,[1053,527,43,91],'M1072 535L1088 538 1082 558 1088 573 1079 572 1074 582 1079 592 1072 611 1067 596 1064 583 1069 572 1057 574 1061 554Z'],
     [-4.8,[1489,802,150,139],'M1498 880Q1492 857 1517 849Q1510 829 1537 824Q1540 803 1564 817Q1585 796 1596 813Q1618 800 1623 829Q1638 845 1628 860Q1621 896 1592 881Q1586 896 1575 897Q1593 928 1552 922Q1534 936 1521 917L1501 914Z'],
     [-3.5,[1614,773,58,100],'M1624 824Q1614 802 1633 796Q1637 777 1654 784L1672 776V851Q1660 861 1648 850Q1626 856 1624 824Z'],
     [-4.4,[0,755,132,170],'M0 763Q25 762 20 789Q46 781 49 801Q71 775 78 818Q103 822 95 856Q115 842 116 859Q137 873 122 888Q133 903 113 915L82 912Q70 890 44 900L34 881 16 857 0 857Z']
   ],
   editor:[
     // Pés de cada haste atrás da boca do vaso. A vela, a bandeja e
     // o livro são excluídos, inclusive no limite de uma rajada.
     [-4.7,[0,465,116,155],'M0 484L9 490 10 480 18 476 22 482Q34 471 43 485Q56 481 53 502L49 513 60 520Q61 499 73 505Q88 493 89 519Q109 513 100 535Q99 550 84 542L77 546 68 539 60 547 65 554 51 561 35 561 27 578 17 610 0 614Z'],
     [-3.7,[18,537,94,79],'M21 608Q21 574 54 568Q49 553 63 554Q71 539 82 554L85 563Q97 556 104 568Q111 577 98 580Q105 592 89 592Q75 615 64 594L54 583 43 592 36 608Z'],
     [-5.2,[0,721,83,131],'M3 771Q-1 758 12 757Q-2 737 19 736Q28 720 41 739Q62 726 61 752Q74 765 54 769Q48 784 32 778L28 784Q49 801 52 836L43 839Q37 796 21 782L10 784Z'],
     [-4.9,[116,746,111,69],'M134 795Q144 779 151 779Q148 758 160 765Q166 752 179 766Q194 746 203 775Q225 772 215 795L201 799Q193 796 181 784Q155 786 140 801Z'],
     [-4.8,[70,776,103,104],'M83 821Q71 806 97 804Q108 776 124 791Q132 798 129 810Q152 797 161 820Q166 845 144 843Q147 864 125 864Q104 862 106 842Q82 849 80 837Z'],
   ],
   decorate:[
     [10.8,[948,161,78,205],'M987 174L1006 170 1018 183 1008 194 1019 202 1008 210 1019 218 1015 228 1013 236 1020 245 1019 257 1008 248 1002 262 1019 278 1017 295 1000 287 996 303 1006 321 1001 324 1018 350 1007 343 998 330 994 346 982 362 984 349 995 337 992 319 985 319 987 308 996 303 998 289 987 299 992 283 999 273 995 266 981 278 972 303 956 313 963 299 974 295 976 280 964 289 969 279 978 276 968 269 975 261 980 268 993 253 986 248 988 228 971 235 982 220 989 217 982 205 973 211 977 198 990 194Z'],
     [7.8,[906,150,49,90],'M936 156L951 163 938 178 948 184 944 196 935 188 939 204 932 219 928 213 925 235 920 223 912 227 918 215 927 208 924 201 933 181 926 192 928 180Z'],
     [4.7,[888,148,49,56],'M924 153L932 160 909 177 917 187 905 191 896 200 894 186 902 182 896 174 910 169Z'],
   ],
   delivery:[
     [5.4,[74,119,57,94],'M95 128.5L104.5 127 108.5 134.5Q118.5 136 118 147.5Q126 149 118.5 157L109 152 115 161 110.5 164.5Q119.5 175 111 177.5L103.5 172.5 108.5 182.5 107.5 190 104.5 191Q111.5 200.5 99.5 206Q90 199.5 93 190Q85.5 191.5 90.5 181L95.5 171.5 90 173.5 87 167.5Q78.5 175 82.5 163L88.5 155.5 86 150.5 94 141.5Z'],
     [6.1,[180,42,51,79],'M190 51L209 47 224 62 218 79 210 80 215 91 207 102 207 115 199 110 195 95 194 84 182 79 188 65Z'],
     [7.9,[620,114,61,131],'M629 123L653 119 661 136 650 141 667 153 652 157 674 179 674 192 659 186 668 210 660 210 662 226 653 239 650 229 655 215 645 216 653 202 646 190 637 207 631 226 633 206 640 191 633 182 641 169 650 151 635 155 635 146Z'],
     [4.5,[672,98,36,78],'M681 102L700 116 694 128 701 134 693 148 699 158 697 171 690 167 682 155 684 139 677 136Z'],
   ]

 };
 // As duas travessas da estufa continuam atrás dos globos.
 function fundoVidro(g,box,d,esquerda){
    const [left,top,w,h]=box;
    const buffer=tela(w,h),c=buffer.getContext('2d');
    c.translate(-left,-top);
    c.fillStyle='#dcc5e4';
    c.fillRect(left,top,w,h);
    const luz=c.createLinearGradient(0,60,0,180);
    luz.addColorStop(0,'#d2b2df');luz.addColorStop(.64,'#ebd2eb');luz.addColorStop(1,'#d9bfe6');
    c.fillStyle=luz;c.fillRect(left,top,w,h);
    const viga=(path,weight)=>{
        c.lineCap='round';
        for(const [largura,cor] of [[weight,'#936072'],[weight-1.8,'#daa785'],[weight-3.5,'#ffe5c3']]){
            c.strokeStyle=cor;c.lineWidth=largura;c.stroke(new Path2D(path));
        }
    };
    if(esquerda){
       viga('M320 112Q386 144 450 169',20);
       viga('M370 153L369 208',5);
       viga('M457 30L399 89',5);
       viga('M364 31L454 80',5);
    }else{
       viga('M1069 39L1162 161',5);
       viga('M1066 144Q1108 132 1154 118',7);
       viga('M1162 126L1113 179',5);
    }
    const guide=c.getImageData(0,0,w,h).data;
    Movimento.heal(g,box,d,2.2,(x,y)=>{
       if(y<(esquerda?77:91))return;
       const i=((y-top)*w+x-left)*4;
       const grao=3.5*Math.sin(i*37)*Math.cos(i*.13);
       return [guide[i]+grao,guide[i+1]+grao,guide[i+2]+grao];
    });
 }
 // Prolonga os filetes do vidro na parte que estava escondida pela
 // glicínia. A travessa continua na camada fixa em toda a oscilação.
 function fundoGlicinia(g,box,path){
    const [left,top,w,h]=box;
    const data=g.getImageData(left,top,w,h).data;
    const amostra=(x,y)=>{
        const i=4*((Math.round(y)-top)*w+x-left);
        return [data[i],data[i+1],data[i+2]];
    };
    Movimento.heal(g,box,path,1.4,(x,y)=>{
        if(y<306)return;
        if(Math.abs(y-315-.268*(x-480))<7)return amostra(497,y+.268*(497-x));
        if(y>=322&&x>=478&&x<=485)return amostra(x,376);
        if(y>337)return amostra(493,y);
    });
 }
 function adicionar(key,{base,layers}){
    const g=base.getContext('2d');
    if(key==='models'){
       // Estende a travessa atrás da corrente de cristal e o arco que
       // passa entre as duas hastes da glicínia da esquerda.
       g.save();
       g.beginPath();g.rect(329,93,14,48);g.clip();
       g.fillStyle='#e5c9e8';g.fillRect(328,75,18,85);
       const travessa=new Path2D('M320 112Q386 144 450 169');
       for(const [peso,cor] of [[21,'#8a596e'],[18,'#d7a68b'],[13,'#f6d3b4']]){
          g.strokeStyle=cor;g.lineWidth=peso;g.stroke(travessa);
       }
       g.restore();
       Movimento.heal(g,[401,76,19,18],'M403 80L410 78 417 86 411 91Z',1.1);
    }
    for(const [amp,box,path,hook,top,tied] of [...recortes[key],...ramos[key]]){
       // Floracao separa os arranjos densos em uma camada transparente.
       if(amp<0){
          (layers.bouquets??=[]).push({box,path,amp:-amp});
          continue;
       }
       const [left,up,w,h]=box,cut=tela(w,h),c=cut.getContext('2d');
       const p=new Path2D(path);
       c.translate(-left,-up);c.fill(p);c.lineJoin='round';c.lineWidth=.26;c.stroke(p);
       c.globalCompositeOperation='source-in';c.drawImage(base,0,0);
       if(hook)fundoVidro(g,box,path,hook<500);
       else if(key==='models'&&left===458)fundoGlicinia(g,box,path);
       else {
          // A borda da pintura removida deve abranger a penumbra das
          // pétalas. O contorno da peça móvel permanece inalterado.
          const margem=key==='decorate'||key==='entry'?4:3.3;
          Movimento.heal(g,box,path,margem);
       }
       // Nos terrários, as pequenas flores acompanham o pêndulo
       // e oscilam em relação à terra, preservando o contorno do vidro.
       let jardim;
       if(hook){
          const d=hook<500
             ? 'M349 114L360 101 365 107 368 90 390 90 386 104 399 116 417 110 421 129 412 137 353 133Z'
             : 'M1084 125L1095 115 1104 120 1127 114 1133 135 1124 140 1087 144Z';
          const forma=new Path2D(d);
          const parte=tela(w,h),pincel=parte.getContext('2d');
          pincel.translate(-left,-up);pincel.clip(forma);pincel.drawImage(cut,left,up);
          c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';
          const local=new Path2D();
          local.addPath(forma,new DOMMatrix().translate(-left,-up));
          // A máscara de fundo recebe a cor do vidro adjacente.
          Movimento.heal(c,[0,0,w,h],local,.4);
          jardim=parte;
       }
       const kind=hook?'globe':'flower';
       const cabinet=key==='decorate'&&left===365;
       layers.push({kind,cut,box,jardim,tied,cabinet,x:hook??left+w/2,y:top??(up+5),
          amplitude:amp,lag:.14+.57*(.5+.5*Math.cos(left)),gentle:true});
    }
 }
 window.Jardim={preparar,adicionar,instalarVasoOriginal};
})();

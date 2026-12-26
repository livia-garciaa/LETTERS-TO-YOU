/* Uma única malha transparente para as doze redomas. A pintura permanece
   imóvel. As posições, velocidades e trajetórias estão no espaço de cada vidro. */
(() => {
 'use strict';
 // O vitral abre e recolhe as asas em torno do eixo do corpo inclinado.
 // A largura visível é a projeção da asa em torno da dobradiça.
 function borboleta({plane,texture,vertex,base}){
    const g=base.getContext('2d');
    const asas=[
      [[88,554,82,86],'M165 630C153 578 114 558 98 560Q90 561 94 569Q105 583 104 592Q104 600 111 607Q107 623 125 631Q134 636 164 634Z'],
      [[165,560,56,78],'M168 628Q171 593 196 572Q208 563 215 567Q216 570 212 577Q208 587 207 599L205 606Q204 627 190 633L170 635Z'],
      [[106,630,63,53],'M164 635Q154 633 139 635Q117 639 119 657Q118 667 109 678Q121 674 130 666Q149 670 164 639Z'],
      [[164,629,37,41],'M170 635Q185 632 193 641Q199 649 192 659Q191 663 193 666Q172 664 169 638Z']
    ];
    for(const [[x,y,w,h],contour] of asas){
        const layer=document.createElement('canvas');layer.width=w;layer.height=h;
        const ctx=layer.getContext('2d'),path=new Path2D(contour);
        ctx.translate(-x,-y);
        ctx.lineWidth=1.15;ctx.lineJoin='round';ctx.fill(path);ctx.stroke(path);
        ctx.globalCompositeOperation='source-in';ctx.drawImage(base,0,0);
        Movimento.heal(g,[x,y,w,h],contour,1.28,(px,py)=>{
           const dist=Math.abs(px-166);
           const inset=py<628?Math.min(py-565,211-px,px-101,70-dist-(py-563)*.54):Math.min(py-633,661-py,px-124,188-px);
           if(dist<10||inset<5)return;
           const k=(py-561)/99,lit=3*Math.sin(.36*px+.15*py)+3*Math.cos(py*.49-.53*px);
           if((px+py)%6!==0)return;
           return [169+42*k+lit,126+24*k+lit,160+8*k+lit];
        },88);
        const ink=texture(layer);ink.premultiplyAlpha=true;
        const mesh=plane([x,y,w,h],`
          uniform sampler2D wing;
          void main(){
            vec4 c=texture2D(wing,v);
            float glint=sin(time*3.1+.09*abs(p.x-166.)+.04*p.y);
            c.rgb+=vec3(.067,.055,.06)*clamp(glint,0.,1.)*c.a;
            gl_FragColor=c;
          }`,{wing:{value:ink}},12,10);
        mesh.material.premultipliedAlpha=true;
        mesh.material.vertexShader=vertex.replace('vec2 q=p;',`
           vec2 axis=normalize(vec2(.24,-1.)),across=vec2(-axis.y,axis.x);
           float u=dot(p-vec2(167.,633.),across);
           float wingbeat=3.26*time+.44*sin(1.89*time)-.004*abs(u);
           float turn=(.295+.258*sin(wingbeat)+.065*sin(2.*wingbeat))*(.88+.15*sin(1.27*time));
           turn*=1.-.25*smoothstep(632.,658.,p.y);
           float off=u*(cos(turn)-1.)*smoothstep(1.,13.,abs(u));
           vec2 q=p+across*off+axis*abs(u)*sin(turn)*.055;
        `);
    }
 }
 function install(api) {
    const {plane,lights,getTime}=api;
    borboleta(api);
    const T=window.THREE;
    const pi=Math.PI,sin=Math.sin,cos=Math.cos;
    const flecks=[],quads=[],uv=[],tint=[],kind=[];
    const pearl=[1,.998,.954],amber=[1,.852,.41],rose=[1,.615,.73],ice=[.84,.975,1];
    function effect(style,rgb,move) {
        const n=4*flecks.length;
        quads.push(n,n+1,n+2,n+1,n+2,n+3);
        uv.push(-1,-1,1,-1,-1,1,1,1);
        for(let i=0;i<4;i++){tint.push(...rgb);kind.push(style)}
        flecks.push(move);
    }
    const random=i=>((i*137.2417)%1+1)%1;
    function glint(x,y,r,c,period,phase) {
        effect(1,c,t=>{
            const flash=(.5+.5*cos(t*2*pi/period+phase))**5;
            const size=r*(.58+.42*flash);
            return [x,y,size*.8,size,0,.04+.93*flash];
        });
    }
    function lantern(x,y,r,f,c=amber) {
        effect(0,c,t=>[x,y,r,r*.95,0,.24+.105*sin(f*t+x)+.066*sin(1.71*f*t+y)]);
        effect(0,pearl,t=>[x+.5*sin(t*f),y,3.8,5.9+.61*cos(t*5),0,.72+.21*sin(f*t)]);
    }
    function shower(x,y,w,h,n,type,pace) {
        const snow=type==='floco',autumn=type==='folha';
        for(let i=1;i<=n;i++){
            const size=.55+random(i+17)*.69,seed=i*5.8+x;
            const x0=(random(i+2)-.5)*w;
            const color=type==='jardim'?(i%3?[.93,.32,.55]:pearl):snow?(i%3?pearl:ice):autumn?(i%2?amber:[1,.49,.22]):i%3?rose:pearl;
            effect(snow?2:3,color,t=>{
                const u=(t*(.81+.43*random(i*7))/pace+random(i*11))%1;
                const j=t*(1.78+.21*size)+seed;
                const dx=x0+(snow?3.7:7.8)*sin(j*.69)+2.9*sin(u*7+seed);
                const rad=(snow?2.65:type==='jardim'?6.17:4.86)*size;
                const fade=Math.min(1,u*5,(1-u)*6,Math.max(0,(w*.57-Math.abs(dx))*.15));
                return [x+dx,y+h*u+1.6*sin(j),rad,snow?rad:rad*(.27+.48*Math.abs(cos(j))),j*.72,fade*.94];
            });
        }
    }
    // Jardim, cerejeira, inverno e outono. Os pontos de partida ficam
    // abaixo do topo de vidro e o pigmento some antes da base de latão.
    shower(143,350,119,119,23,'jardim',5.85);
    shower(1261,403,79,84,17,'rosa',5.5);
    shower(1397,391,87,97,36,'floco',6.05);
    shower(1545,365,104,116,15,'folha',7.08);
    glint(1381,444,13,ice,4.1,1);glint(1411,451,10,pearl,3.5,3.1);
    glint(1401,410,9,pearl,4.62,3.1);
    // A maré é desenhada com bolhas e luz nas cristas.
    for(let i=1;i<=16;i++)effect(4,ice,t=>{
        const u=(random(i*2)+t*(.19+.026*sin(i)))%1;
        const size=(2.65+2.12*random(i))*Math.sqrt(.32+u);
        return [253+86*random(i+5)+2.35*sin(u*7+i),475-76*u,size,size,0,.85*sin(pi*u)];
    });
    for(const [x,y,k] of [[264,418,0],[285,400,.77],[306,408,1.7],[326,433,2.8],[289,457,3.87]])
        glint(x,y,8,pearl,3.3,k);
    // Reflexos horizontais pequenos na trilha do sol.
    for(let i=0;i<6;i++)effect(5,pearl,t=>[446+3*sin(t+i),459+i*3.3+.77*cos(t*1.67+i),8+5*sin(t*2+i),1.04,0,.48+.39*cos(2.6*t+2*i)]);
    effect(0,amber,t=>[447,451,26,26,0,.21+.14*sin(t*1.57)]);
    // Brilhos que seguem as nervuras das asas e a constelação.
    for(const [x,y,delay] of [[113,575,0],[143,606,1.2],[193,582,2.6],[157,624,3.7],[119,658,4.4]])
        glint(x,y,13,[1,.89,.98],4.8,delay);
    for(const [x,y,k] of [[406,594,0],[435,608,.78],[457,578,2.4],[428,649,4.3],[391,633,3.5]])
        glint(x,y,12,pearl,3.8+k*.28,k);
    // Vaga-lumes, pólen e luzes das janelas.
    for(const [x,y,w,h,n] of [[302,614,53,48,14],[1250,621,49,35,10],[1392,610,42,37,6]]){
        for(let i=1;i<=n;i++)effect(6,i%3?amber:pearl,t=>{
            const phase=7.32*i+x,age=t*(.62+.25*random(i))+phase;
            const u=cos(age*.67+i)*.73+sin(age*2.14)*.18;
            const v=sin(age*.79)*.77+.21*cos(age*1.97);
            const r=(x<500?6.6:3.8)+2.7*random(i+2);
            return [x+w*u,y+h*v,r,r,0,(x<500?.31:.12)+.85*(.5+.5*cos(t*2.39+phase))**2];
        });
    }
    lantern(334,635,17,3.07);lantern(1381,611,14,1.87);
    lantern(1574,589,24,2.54);glint(1553,660,8,pearl,4.33,1);
    glint(1509,602,9,amber,5.39,.4);
    // Filetes seguindo caminhos pintados. Só os reflexos correm na água.
    function corrente(points,n,period,width,c){
        for(let i=0;i<n;i++)effect(5,c,t=>{
            const u=(t/period+i/n)%1,f=u*(points.length-1),j=Math.floor(f),v=f-j;
            const [x,y]=points[j],[nx,ny]=points[j+1];
            return [x+(nx-x)*v,y+(ny-y)*v+Math.sin(8*u+i)*width,
                width*(3.2+sin(11*u)),width,Math.atan2(ny-y,nx-x),.97*sin(pi*u)];
        });
    }
    corrente([[139,441],[153,450],[170,456],[183,458],[174,469],[188,477]],8,2.95,2.36,pearl);
    corrente([[250,448],[260,426],[275,411],[300,402],[317,405],[329,414],[324,424]],10,2.85,2.54,ice);
    corrente([[315,444],[333,451],[343,443],[338,440]],5,2.8,1.55,pearl);
    corrente([[1541,456],[1521,466],[1514,473],[1532,477],[1519,484]],6,3.64,1.56,ice);
    // A espuma abre na crista e se desfaz antes de alcançar o vidro.
    for(let i=0;i<17;i++)effect(2,pearl,t=>{
        const u=(t*.49+.19*i)%1,dx=(i/16-.5)*28;
        return [302+dx+13*u,405+dx*.18-14*sin(u*pi)+9*u,3.2,3.1,0,.98*sin(u*pi)];
    });
    // Pôr do sol. O par de aves faz apenas uma travessia por ciclo.
    for(let i=0;i<2;i++)effect(7,[.47,.26,.46],t=>{
        const f=(t/8.6+.14)%1,u=Math.min(1,f*1.18);
        return [393+62*u+8*i,438-17*sin(u*2.61)+5*i,8-i,3.7*cos(t*5.7+i),-.19,.96*sin(u*pi)];
    });
    // Um lampejo percorre o veio de cada asa da borboleta de vitral.
    for(const path of [
        [[164,629],[145,599],[122,576],[99,566]],
        [[166,629],[178,601],[195,579],[210,570]],
        [[162,636],[143,644],[129,660],[113,670]],
        [[168,635],[181,641],[189,656],[187,663]]
    ])corrente(path,2,4.86,2.4,[1,.91,.71]);
    function voar(x,y,rx,ry,period,scale,cor){
       for(const lado of [-1,1])effect(8,cor,t=>{
            const f=t*2*pi/period,roll=.42*sin(f*1.8)+.26*cos(f);
            const wing=scale*(.61+.39*sin(t*14.1+1.6*cos(f)));
            return [x+rx*cos(f)+lado*wing*cos(roll),y+ry*sin(2*f+.2)+2.2*cos(f*4)+lado*wing*sin(roll),lado*wing,scale*1.05,roll,.93];
       });
    }
    voar(138,405,40,22,9.18,7.7,[1,.9,.47]);
    voar(1248,608,31,14,9.76,6.9,[1,.77,.89]);
    // Constelação e uma pequena cauda que se apaga partícula a partícula.
    for(let i=0;i<19;i++)effect(i?2:1,i?ice:pearl,t=>{
       const u=Math.min(1,((t+3.65-i*.035)%3.65)*.51);
       const r=i?4.05-i*.148:13;
       return [467-66*u,575+62*u+5*u*u,r,r,-.54,(1-i/19)*sin(pi*u)];
    });
    // Brilho da pérola sob a crista, reflexos do pôr do sol e esporos.
    effect(0,amber,t=>[294,457+2.25*sin(t*1.45),19,14,0,.43+.24*sin(t*1.45)]);
    glint(294,455,12,pearl,3.4,.38);
    for(const [x,y] of [[420,470],[453,461],[434,477],[463,470]])glint(x,y,7,amber,2.7,x);
    for(let i=0;i<10;i++)effect(6,i%2?ice:pearl,t=>{
       const age=(t/4.75+i*.33)%1;
       return [277+50*random(i)+4*sin(t*2+i),649-78*age,6,6,0,.98*sin(pi*age)];
    });
    for(let i=0;i<4;i++) {
       const shift=i*.37;
       effect(1,i%2?amber:ice,t=>{
          const f=t*1.57+shift, a=4.35+3.7*(1+sin(t*2.44+shift))*.5;
          return [435+31*cos(f),597-14*cos(f)+13*sin(f),a,a,0,.82-i*.16];
       });
    }
    // A luz percorre as faces dos cristais. O brilho fica atrás da neve.
    for(const [x,y,h,angle] of [[1399,429,25,0],[1387,448,14,-.29],[1415,448,18,.35]]){
        effect(5,ice,t=>[x,y,h,3,angle+pi/2,.22+.61*(.5+.5*sin(t*1.7+x))**3]);
        effect(1,pearl,t=>{
            const f=t*.96+x;
            return [x+sin(angle)*h*cos(f),y-h*cos(angle)*cos(f),8,10,angle,.89*sin(f)**2];
        });
    }
    // Céu da ilha em miniatura. Nuvens translúcidas nas cores da aquarela.
    for(let i=0;i<5;i++)effect(0,pearl,t=>{
        const f=(t*.076+.21*i)%1;
        return [1343+88*f,649+9*sin(f*6+i),24,10,0,.72*sin(f*pi)];
    });
    for(const [x,y] of [[1404,591],[1424,607],[1376,616],[1405,612]])
        lantern(x,y,8,1.31+x*.0001);
    // O chá e a lâmpada do último vidro têm ritmos distintos.
    for(let j=0;j<2;j++)for(let i=0;i<12;i++)effect(0,pearl,t=>{
        const f=(t*.27+i/12+j*.28)%1;
        return [1550+7*j+3.4*sin(f*8+t*1.27+j*2)*f,660-26*f,2.2+f*3,4,.27,.54*sin(pi*f)];
    });
    glint(1558,596,10,pearl,3.81,2);
    // Limite interior de cada vidro. A meia elipse protege o topo curvo
    // e a linha inferior mantém os enfeites afastados da base de latão.
    const bounds=[
        [143,342,76,477],[294,367,60,485],[418,393,52,492],
        [1266,395,57,498],[1397,377,59,490],[1540,349,66,481],
        [145,536,76,677],[305,542,63,671],[437,557,54,667],
        [1250,559,56,663],[1393,546,64,670],[1548,548,73,678]
    ];
    const limites=[];
    for(const move of flecks){
        const [x,y]=move(0);
        const glass=bounds.reduce((a,b)=>Math.hypot(x-a[0],y-(a[1]+a[3])/2)<Math.hypot(x-b[0],y-(b[1]+b[3])/2)?a:b);
        for(let j=0;j<4;j++)limites.push(...glass);
    }
    const mesh=plane([40,320,1580,395],`
        varying vec4 glass;
        varying vec3 color;
        varying float style,opacity;
        void main(){
            vec2 q=v;
            vec2 d=p-glass.xy;
            d.y=min(0.,d.y-glass.z);
            float clipMask=smoothstep(0.,3.,min(glass.w-p.y,glass.z-length(d)));
            if(clipMask<=0.)discard;
            float r=dot(q,q);
            vec3 tinta=color;
            float a;
            if(style<.5) a=exp(-3.7*r);
            else if(style<1.5) a=.47*exp(-5.*r)+exp(-33.*abs(q.x*q.y)-1.66*r);
            else if(style<2.5) a=.87*(1.-smoothstep(.13,.55,r))+.28*exp(-2.85*r);
            else if(style<3.5) {
                float m=length(vec2(q.x*1.13,(q.y+.34*q.x*q.x)*(1.44+.39*q.x)));
                a=(1.-smoothstep(.71,1.,m))*(.83+.17*q.y);
            }
            else if(style<4.5) a=.63*exp(-41.*(r-.46)*(r-.46))+exp(-13.*dot(q+.4,q+.4));
            else if(style<5.5) a=exp(-3.7*r);
            else if(style<6.5)a=.57*exp(-4.1*r)+.95*exp(-35.*r);
            else if(style<7.5){
                float b=abs(q.y-.61+1.24*sqrt(abs(q.x)));
                a=1.-smoothstep(.09,.51,b);
            } else {
                vec2 up=(q-vec2(.07,-.26))*vec2(1.12,1.7);
                vec2 down=(q-vec2(-.14,.27))*vec2(1.56,2.);
                float rim=min(dot(up,up),dot(down,down));
                a=1.-smoothstep(.67,1.,rim);
                tinta=mix(tinta,vec3(.73,.38,.43),smoothstep(.35,.93,rim));
            }
            gl_FragColor=vec4(tinta,clipMask*min(1.,a*opacity)*(1.-smoothstep(.83,1.,r)));
        }`);
    mesh.material.vertexShader=`
        attribute vec4 dome;
        attribute vec3 pigment;
        attribute float type,fade;
        varying vec4 glass;
        varying vec3 color;
        varying float style,opacity;
        varying vec2 v,p;
        void main(){
            glass=dome;color=pigment;style=type;opacity=fade;
            v=uv;p=position.xy;
            gl_Position=projectionMatrix*modelViewMatrix*vec4(p.x,941.-p.y,0.,1.);
        }`;
    const geom=mesh.geometry,coords=new Float32Array(flecks.length*12),fade=new Float32Array(flecks.length*4);
    geom.setIndex(quads);
    geom.setAttribute('dome',new T.Float32BufferAttribute(limites,4));
    geom.setAttribute('position',new T.BufferAttribute(coords,3).setUsage(T.DynamicDrawUsage));
    geom.setAttribute('fade',new T.BufferAttribute(fade,1).setUsage(T.DynamicDrawUsage));
    geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geom.setAttribute('type',new T.Float32BufferAttribute(kind,1));
    geom.setAttribute('pigment',new T.Float32BufferAttribute(tint,3));
    lights.push(()=>{
       const t=getTime();
       for(let i=0;i<flecks.length;i++){
          const [x,y,w,h,a,opacity]=flecks[i](t),c=cos(a),s=sin(a);
          for(let j=i*4;j<i*4+4;j++){
             const dx=uv[2*j]*w,dy=uv[2*j+1]*h;
             coords[j*3]=x+dx*c-dy*s;
             coords[j*3+1]=y+dx*s+dy*c;
             fade[j]=opacity;
          }
       }
       geom.attributes.position.needsUpdate=geom.attributes.fade.needsUpdate=true;
    });
 }
 window.Redomas={install};
})();

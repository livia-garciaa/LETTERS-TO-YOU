function criarLumi(T, sala=false, mobile=false) {
  const root = new T.Group(), V=(x,y,z)=>new T.Vector3(x,y,z);
  const materiais = {};
  function mat(nome,cor,extra={}) {
    // Reflexos largos e suaves reduzem o cintilar de detalhes subpixel no
    // celular. A versão de computador mantém exatamente os materiais originais.
    const options={color:cor,roughness:.34,metalness:0,...extra};
    if(mobile){
      options.roughness=Math.max(.32,options.roughness);
      if(options.clearcoat)options.clearcoatRoughness=Math.max(.25,options.clearcoatRoughness||0);
      if(options.iridescence)options.iridescence*=.8;
    }
    const m=new T.MeshPhysicalMaterial(options);
    m.name=nome; materiais[nome]=m; return m;
  }
  const gold=mat('Ouro rosado','#e9b56b',{metalness:.58,roughness:.26,clearcoat:.5});
  const paleGold=mat('Ouro claro','#ffd16b',{metalness:.32,roughness:.29,emissive:0xb97b22,emissiveIntensity:.24});
  const darkGold=mat('Costura dourada','#a97845',{metalness:.18,roughness:.49});
  const lavender=mat('Lilás acetinado','#b99ae7',{roughness:.41,clearcoat:.3});
  const violet=mat('Violeta profundo','#7445bb',{roughness:.27,clearcoat:.55});
  const paper=mat('Papel creme','#fff1d5',{roughness:.53});
  const paperShade=mat('Papel sombra','#d9bda1',{roughness:.53});
  const leather=mat('Couro da bolsa','#d9ad87',{roughness:.7});
  const leatherLight=mat('Couro marfim','#f1cba9',{roughness:.61});
  const wax=mat('Lacre rosa','#b96063',{roughness:.34,metalness:.12,clearcoat:.65});
  const blush=mat('Bochechas','#f29ac9',{roughness:.62});
  const white=mat('Branco dos olhos','#fff4ff',{roughness:.21,clearcoat:.6});
  const eyeEdge=mat('Cílios','#51355f',{roughness:.4});
  const pupil=mat('Pupila','#160c39',{roughness:.15,clearcoat:1});
  const gleam=mat('Reflexos','#fff9e9',{emissive:0xfff8e8,emissiveIntensity:.8,roughness:.12});
  const mouth=mat('Boca','#5b224e',{roughness:.6});
  const tongue=mat('Língua','#f5a3b7',{roughness:.4});
  const glow=mat('Luz das antenas','#f7b8ec',{emissive:0xff9bd4,emissiveIntensity:1.12,roughness:.18,clearcoat:1});
  const sphere=new T.SphereGeometry(1,mobile?24:32,mobile?18:24);
  function mesh(parent,geo,material,pos=[0,0,0]) {
    const o=new T.Mesh(geo,material); o.position.set(...pos); o.castShadow=true; o.receiveShadow=true; parent.add(o); return o;
  }
  const pequena=sala||mobile?new T.SphereGeometry(1,mobile?10:12,mobile?8:9):sphere;
  const media=sala||mobile?new T.SphereGeometry(1,mobile?18:22,mobile?13:16):sphere;
  function ball(parent,material,pos,scale,rotation) {
    const size=Math.max(...scale);
    const o=mesh(parent,size<.065?pequena:size<.25?media:sphere,material,pos);o.scale.set(...scale);if(rotation)o.rotation.set(...rotation); return o;
  }
  function curve(points){return new T.CatmullRomCurve3(points.map(p=>V(...p)));}
  function tube(parent,pts,r,m,steps=32) {
    return mesh(parent,new T.TubeGeometry(curve(pts),mobile?Math.max(8,Math.ceil(steps*.72)):steps,r,mobile?6:8,false),m);
  }
  function taperedTube(parent,pts,radii,m,steps=55) {
    const c=curve(pts), frames=c.computeFrenetFrames(steps,false), a=[], indices=[], segments=12;
    for(let i=0;i<=steps;i++){
      const t=i/steps,p=c.getPointAt(t),s=t*(radii.length-1),j=Math.min(radii.length-2,Math.floor(s)),r=T.MathUtils.lerp(radii[j],radii[j+1],s-j);
      for(let k=0;k<=segments;k++){const b=k/segments*Math.PI*2,q=p.clone().addScaledVector(frames.normals[i],r*Math.cos(b)).addScaledVector(frames.binormals[i],r*Math.sin(b));a.push(q.x,q.y,q.z);}
    }
    for(let i=0;i<steps;i++)for(let k=0;k<segments;k++){const x=i*(segments+1)+k,y=x+segments+1;indices.push(x,x+1,y,x+1,y+1,y);}
    // Fecha as pontas e mantém as normais voltadas para fora.
    const start=a.length/3, first=c.getPointAt(0);a.push(first.x,first.y,first.z);
    const end=a.length/3, last=c.getPointAt(1);a.push(last.x,last.y,last.z);
    for(let k=0;k<segments;k++){indices.push(start,k+1,k);const j=steps*(segments+1)+k;indices.push(end,j,j+1);}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setIndex(indices);g.computeVertexNormals();
    return mesh(parent,g,m);
  }
  function colored(geo,fn){
    const p=geo.attributes.position,a=[];for(let i=0;i<p.count;i++){const c=fn(p.getX(i),p.getY(i),p.getZ(i));a.push(c.r,c.g,c.b);}
    geo.setAttribute('color',new T.Float32BufferAttribute(a,3));return geo;
  }
  const C=c=>new T.Color(c), mix=(a,b,t)=>C(a).lerp(C(b),T.MathUtils.clamp(t,0,1));
  const bodyGeo=colored(new T.SphereGeometry(1,mobile?48:64,mobile?36:48),(x,y,z)=>{
    let c=mix('#9b73cc','#e2c7fb',(y+1)/2);c.lerp(C('#f5c6e5'),Math.max(0,z)*.17);c.lerp(C('#a9b6f3'),Math.max(0,-x)*.09);return c;
  });
  const bodyMat=mat('Pele perolada','#ffffff',{vertexColors:true,roughness:.44,clearcoat:.22,iridescence:.13,iridescenceIOR:1.3});
  const body=mesh(root,bodyGeo,bodyMat,[0,0,0]);body.scale.set(1.04,1.13,.78);
  function surface(x,y){return .78*Math.sqrt(Math.max(.01,1-(x/1.04)**2-(y/1.13)**2));}
  const starShape=(radius,inner=radius*.30)=>{
    const s=new T.Shape();for(let i=0;i<8;i++){const a=Math.PI/2+i*Math.PI/4,r=i%2?inner:radius;(i?s.lineTo.bind(s):s.moveTo.bind(s))(Math.cos(a)*r,Math.sin(a)*r);}s.closePath();return s;
  };
  function star(parent,x,y,z,r,m=paleGold){return mesh(parent,new T.ExtrudeGeometry(starShape(r),{depth:r*.12,bevelEnabled:true,bevelSize:r*.08,bevelThickness:r*.05,bevelSegments:2,steps:1}),m,[x,y,z]);}
  function heartShape(r){
    const s=new T.Shape();s.moveTo(0,-r*.9);s.bezierCurveTo(-1.24*r,-.05*r,-1.04*r,.81*r,-.49*r,.72*r);s.bezierCurveTo(-.13*r,.7*r,0,.48*r,0,.36*r);s.bezierCurveTo(.05*r,.61*r,.3*r,.77*r,.57*r,.7*r);s.bezierCurveTo(1.2*r,.6*r,1.1*r,-.05*r,0,-r*.9);return s;
  }
  // Asas semitranslúcidas, em forma de papel dobrado, com veios e bordas metálicas.
  const wingPivots=[], wingFaces=[], secondary=[];
  function wing(side){
    const pivot=new T.Group();pivot.position.set(side*.63,.14,-.35);root.add(pivot);wingPivots.push(pivot);
    const mirror=new T.Group();mirror.scale.x=side;pivot.add(mirror);
    // Membrana, contorno e detalhes das duas faces compartilham a articulação.
    const underside=new T.Group(), lowerFront=new T.Group(), lowerRear=new T.Group();
    mirror.add(underside); secondary.push([underside,lowerFront,lowerRear]);
    const upper=new T.Shape();
    upper.moveTo(0,0);upper.bezierCurveTo(.43,.44,1.12,.91,1.83,.98);upper.bezierCurveTo(2.11,1.02,2.1,.80,1.91,.48);upper.bezierCurveTo(1.56,-.05,1.12,-.41,.72,-.35);upper.bezierCurveTo(.38,-.29,.12,-.11,0,0);
    const lower=new T.Shape();
    lower.moveTo(.04,-.11);lower.bezierCurveTo(.48,-.05,1.27,.07,1.67,-.18);lower.bezierCurveTo(1.92,-.42,1.31,-.87,.95,-.91);lower.bezierCurveTo(.46,-.87,.12,-.42,.04,-.11);
    function drawWing(shape,lowerWing){
      const geo=new T.ShapeGeometry(shape,38);
      const coloredGeo=colored(geo,(x,y,z)=>{
        let c=mix(side<0?'#e889cf':'#7ac9f1',side<0?'#ac9ef5':'#bea1f5',x/1.9);
        c.lerp(C('#f8dcff'),Math.max(0,1-Math.abs(y-.18)*1.45)*.19);return c;
      });
      // Leve curvatura física: a asa não se comporta como uma folha plana.
      const p=coloredGeo.attributes.position;
      for(let k=0;k<p.count;k++)p.setZ(k, .10*Math.sin(p.getX(k)*1.15)*(1-Math.abs(p.getY(k))*.26)+(lowerWing?-.10:0));
      coloredGeo.computeVertexNormals();
      const wm=mat('Membrana '+side+' '+lowerWing,'#ffffff',{vertexColors:true,side:T.DoubleSide,transparent:false,opacity:1,roughness:.26,metalness:.05,clearcoat:.75,iridescence:.55,depthWrite:true});
      const joint=lowerWing?underside:mirror;
      mesh(joint,coloredGeo,wm);
      const outline=shape.getPoints(42).map(p=>[p.x,p.y,.10*Math.sin(p.x*1.15)*(1-Math.abs(p.y)*.26)+(lowerWing?-.10:0)]);outline.push(outline[0]);tube(joint,outline,.016,paleGold,100);
    }
    drawWing(lower,true);drawWing(upper,false);
    const front=new T.Group(), rear=new T.Group();mirror.add(front,rear);front.add(lowerFront);rear.add(lowerRear);wingFaces.push({mirror,front,rear});
    const lines=[[[.06,.03,.05],[.73,.16,.10],[1.35,.41,.11],[1.98,.91,.09]],[[.06,.03,.04],[.70,-.13,.11],[1.32,-.05,.12],[1.91,.48,.10]],[[.72,.16,.12],[.95,.48,.13],[1.22,.77,.11]],[[.72,.16,.12],[.99,-.09,.15],[1.19,-.21,.12]],[[.07,-.16,-.06],[.72,-.39,-.01],[1.63,-.23,-.04]],[[.72,-.39,-.01],[1.06,-.68,-.02]]];
    lines.forEach((l,i)=>tube(i>=4?lowerFront:front,l,.011,paleGold,22));
    [[.82,.35,.14,.09],[1.46,.55,.13,.07],[1.15,-.48,.03,.055],[1.74,.67,.12,.04]].forEach(([x,y,z,r])=>star(y<-.4?lowerFront:front,x,y,z,r,paleGold));
    // Decoração traseira completa, recortada apenas no encaixe com o corpo.
    function rearZ(x,y,lower){return .10*Math.sin(x*1.15)*(1-Math.abs(y)*.26)+(lower?-.10:0)-.025;}
    // Verifica a folga em toda a amplitude da animação das asas.
    function clearBack(x,y,z,r){
      for(const ry of [-.05,.08,.21])for(const rz of [-.045,0,.045]){
        const xx=x*Math.cos(ry)+z*Math.sin(ry), zz=-x*Math.sin(ry)+z*Math.cos(ry);
        const X=.63+xx*Math.cos(rz)-y*Math.sin(rz),Y=.14+xx*Math.sin(rz)+y*Math.cos(rz),Z=-.35+zz;
        if((X/(1.04+r))**2+(Y/(1.13+r))**2+(Z/(.78+r))**2<1)return false;
      }
      return true;
    }
    function rearStroke(points,lower,r){
      let run=[];
      function flush(){if(run.length>1)tube(lower?lowerRear:rear,run,r,paleGold,Math.max(8,run.length*2));run=[];}
      for(const p of points){const z=rearZ(p.x,p.y,lower);if(clearBack(p.x,p.y,z,r+.012))run.push([p.x,p.y,z]);else flush();}flush();
    }
    lines.forEach((l,i)=>rearStroke(curve(l).getPoints(mobile?104:160),i>=4,.011));
    [[.82,.35,.09,false],[1.46,.55,.07,false],[1.15,-.48,.055,true],[1.74,.67,.04,false]].forEach(([x,y,r,lower])=>{
      const z=rearZ(x,y,lower);if(clearBack(x,y,z,r)){
        const o=star(lower?lowerRear:rear,x,y,z,r,paleGold);o.rotation.y=Math.PI;
      }
    });
    for(let k=0;k<11;k++){
      const x=.45+k*.115,y=.18+Math.sin(k*2.4)*.14,z=rearZ(x,y,false);
      if(clearBack(x,y,z,.025))ball(rear,gleam,[x,y,z],[.014,.014,.009]);
    }
    // Pontos de brilho sutis e presos à malha.
    for(let k=0;k<11;k++){let x=.45+k*.115,y=.18+Math.sin(k*2.4)*.14;ball(front,gleam,[x,y,.13],[.014,.014,.009]);}
    // Desenhos do verso acima da membrana translúcida, respeitando a profundidade do corpo.
    rear.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=1;o.material.depthTest=true;o.material.depthWrite=false;o.renderOrder=5;}});
  }
  wing(-1);wing(1);
  // Aletas laterais que preservam a identidade rosa e azul da Lumi.
  for(const side of [-1,1]){
    const fin=new T.Group();fin.position.set(side*.90,.26,.05);root.add(fin);
    const fm=mat('Aleta '+side,side<0?'#f2a8d8':'#9cdbf6',{roughness:.26,clearcoat:.8,iridescence:.4});
    for(let k=0;k<2;k++){
      const o=ball(fin,fm,[side*(.20-k*.04),.10-k*.27,-.01],[.24,.38-k*.065,.115],[0,side*.26,-side*(.60+k*.11)]);
      tube(fin,[[side*.06,-.02-k*.21,.11],[side*.22,.10-k*.23,.14],[side*.38,.26-k*.21,.10]],.012,paleGold,16);
    }
  }
  // Olhos grandes com íris em degradê, cílios, reflexos e estrelas.
  const eyes=[],lids=[],cheeks=[];
  for(const side of [-1,1]){
    const x=side*.355,y=.25,z=surface(x,y);
    const eye=new T.Group();eye.position.set(x,y,z-.043);eye.scale.set(.88,.86,.60);root.add(eye);eyes.push(eye);
    eye.rotation.y=side*.12;
    ball(eye,eyeEdge,[0,0,0],[.307,.365,.105]);
    ball(eye,white,[0,-.015,.051],[.293,.35,.105]);
    const irisGeo=colored(new T.SphereGeometry(1,mobile?32:48,mobile?24:36),(x,y,z)=>{
      let c=mix('#a68bf4','#482078',(y+1)/2);c.lerp(C('#77c8ff'),Math.exp(-((y+.69)**2)*22)*.38);c.lerp(C('#c18dff'),Math.exp(-((y+.32)**2)*18)*.25);
      const a=Math.atan2(y,x),edge=Math.sqrt(x*x+y*y);c.lerp(C('#8c61e4'),Math.max(0,Math.sin(a*(mobile?21:31)))*edge*(mobile ? .13 : .23));return c;
    });
    const irisM=mat('Íris '+side,'#ffffff',{vertexColors:true,roughness:.18,clearcoat:1,clearcoatRoughness:.07});
    const ir=mesh(eye,irisGeo,irisM,[.013,.006,.123]);ir.scale.set(.254,.315,.12);
    ball(eye,pupil,[.025,.055,.217],[.153,.197,.076]);
    ball(eye,gleam,[-.069,.126,.280],[.045,.057,.022],[0,0,-.36]);
    ball(eye,gleam,[.103,-.114,.266],[.021,.027,.014]);
    star(eye,.091,.153,.29,.047,gleam);
    for(let i=0;i<3;i++){const a=-2.5+i*.45;ball(eye,gleam,[.18*Math.cos(a),.225*Math.sin(a),.221],[.009,.012,.007]);}
    for(let k=0;k<2;k++){
      const a=side*(.15+k*.08),b=.28-k*.03;
      taperedTube(eye,[[a,b,.018],[a+side*.05,b+.032,.017],[a+side*.10,b+.072,.001]],[.014,.009,.001],eyeEdge,16);
    }
    tube(root,[[x-.10,y+.365,surface(x-.10,y+.365)+.012],[x,y+.397,surface(x,y+.397)+.015],[x+.10,y+.365,surface(x+.10,y+.365)+.012]],.010,lavender,18);
    // Curva das pálpebras sobre o elipsoide, visível também de perfil.
    const lid=new T.Group();root.add(lid);lids.push(lid);lid.visible=false;
    function point(dx,dy){
      const u=x+side*dx,v=y+dy;
      return [u,v,surface(u,v)+.024];
    }
    taperedTube(lid,[point(-.21,-.025),point(-.13,-.067),point(-.012,-.082),point(.11,-.06),point(.205,.013)],
                [.005,.016,.021,.021,.005],eyeEdge,27);
    for(const [a,b] of [[.107,-.063],[.156,-.032]])taperedTube(lid,
      [point(a,b),point(a+.052,b-.004),point(a+.092,b+.018)],[.014,.009,.001],eyeEdge,11);
    const cheekGroup=new T.Group();
    cheekGroup.position.set(side*.61,-.105,surface(side*.61,-.105)+.006);root.add(cheekGroup);
    cheeks.push(cheekGroup);
    ball(cheekGroup,blush,[0,0,0],[.105,.050,.014],[0,side*.48,side*.12]);

  }
  ball(root,mat('Nariz','#eda2c1',{roughness:.3}),[0,-.066,surface(0,-.066)+.018],[.044,.029,.018]);
  const smile=new T.Shape();smile.moveTo(-.135,.02);smile.quadraticCurveTo(0,-.025,.135,.02);smile.bezierCurveTo(.105,-.135,-.105,-.135,-.135,.02);smile.closePath();
  const mouthG=new T.Group();mouthG.position.set(0,-.20,surface(0,-.20)+.037);mouthG.scale.set(.68,.68,.70);root.add(mouthG);
  mesh(mouthG,new T.ShapeGeometry(smile,24),mouth);
  ball(mouthG,tongue,[0,-.073,.012],[.066,.031,.012]);
  // Pequenas estrelas e detalhes da testa.
  star(root,0,.73,surface(0,.73)+.015,.072);
  for(const side of [-1,1])for(let k=0;k<2;k++){const x=side*(.108+k*.063),y=.70+k*.027;ball(root,paleGold,[x,y,surface(x,y)+.009],[.015-k*.002,.015-k*.002,.009]);}
  // Mechinhas opacas, de acabamento acetinado e arredondado.
  const hairMat=mat('Mechas lilás','#c6a9ed',{roughness:.44,clearcoat:.18,transparent:false,opacity:1});
  taperedTube(root,[[-.23,.96,.25],[-.10,1.04,.30],[.025,1.13,.27],[.028,1.19,.20],[-.009,1.22,.16]],[.082,.092,.073,.042,.006],hairMat,40);
  ball(root,hairMat,[.135,1.01,.26],[.155,.076,.105],[0,0,-.33]);
  // Antenas em forma de arco e gotas peroladas.
  const antennae=[];
  // Halo radial pequeno e translúcido; sem pós-processamento ou imagens externas.
  const haloSize=48,haloPixels=new Uint8Array(haloSize*haloSize*4);
  for(let y=0;y<haloSize;y++)for(let x=0;x<haloSize;x++){
    const d=Math.hypot((x+.5)/haloSize*2-1,(y+.5)/haloSize*2-1);
    const i=(y*haloSize+x)*4;
    haloPixels[i]=haloPixels[i+1]=haloPixels[i+2]=255;
    haloPixels[i+3]=Math.round(255*Math.max(0,1-d)**2.8);
  }
  const haloTexture=new T.DataTexture(haloPixels,haloSize,haloSize,T.RGBAFormat);
  haloTexture.magFilter=T.LinearFilter;haloTexture.minFilter=T.LinearFilter;haloTexture.needsUpdate=true;
  const haloMat=new T.SpriteMaterial({map:haloTexture,color:'#ffb9e3',transparent:true,opacity:.30,blending:T.AdditiveBlending,depthWrite:false});
  for(const side of [-1,1]){
    const g=new T.Group();g.position.set(side*.40,.94,-.06);g.scale.setScalar(.77);root.add(g);antennae.push(g);
    const pts=[[0,0,0],[side*.08,.35,.01],[side*.21,.72,.03],[side*.46,.94,.035],[side*.69,.84,.02],[side*.74,.61,.04]];
    taperedTube(g,pts,[.062,.058,.052,.046,.04,.038],lavender,48);
    const end=V(side*.74,.61,.04);
    const ring=mesh(g,new T.TorusGeometry(.052,.012,10,36),gold,[end.x,end.y+.015,end.z]);ring.rotation.x=Math.PI/2;
    const droplet=new T.LatheGeometry([[0,-.25],[.072,-.23],[.127,-.16],[.14,-.08],[.11,.034],[.053,.12],[0,.16]].map(p=>new T.Vector2(...p)),36);
    const tip=mesh(g,droplet,glow,[end.x,end.y-.10,end.z]);tip.scale.setScalar(.66);
    ball(g,gleam,[end.x-.028,end.y-.146,end.z+.070],[.014,.028,.008]);
    const halo=new T.Sprite(haloMat);halo.position.copy(tip.position);halo.scale.set(.56,.56,1);g.add(halo);
  }
  // Cartas lacradas, esculpidas em relevo.
  function roundRect(w,h,r){const s=new T.Shape();s.moveTo(-w/2+r,-h/2);s.lineTo(w/2-r,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);s.lineTo(w/2,h/2-r);s.quadraticCurveTo(w/2,h/2,w/2-r,h/2);s.lineTo(-w/2+r,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);s.lineTo(-w/2,-h/2+r);s.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);return s;}
  function slab(parent,w,h,r,depth,m,p){return mesh(parent,new T.ExtrudeGeometry(roundRect(w,h,r),{depth,bevelEnabled:true,bevelThickness:.025,bevelSize:.024,bevelSegments:3,steps:1}),m,p);}
  function envelope(parent,w,h,decorated=true) {
    slab(parent,w,h,.06,.045,paper,[0,0,0]);
    const flap=new T.Shape();flap.moveTo(-w*.49,h*.49);flap.quadraticCurveTo(0,-h*.48,w*.49,h*.49);flap.closePath();
    mesh(parent,new T.ShapeGeometry(flap,24),paperShade,[0,0,.072]);
    const top=new T.Shape();top.moveTo(-w*.47,h*.46);top.quadraticCurveTo(0,-h*.38,w*.47,h*.46);top.closePath();
    mesh(parent,new T.ShapeGeometry(top,24),paper,[0,0,.083]);
    for(const side of [-1,1])tube(parent,[[side*w*.45,-h*.42,.078],[side*w*.25,-h*.06,.08],[0,h*.02,.087]],.008,darkGold,14);
    tube(parent,[[-w*.45,h*.45,.09],[0,-h*.21,.09],[w*.45,h*.45,.09]],.009,gold,20);
    if(decorated){
      ball(parent,wax,[0,-h*.12,.095],[h*.21,h*.21,.041]);
      mesh(parent,new T.ExtrudeGeometry(heartShape(h*.105),{depth:.009,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2}),gold,[0,-h*.12,.14]);
    }
  }
  // Bolsa alinhada à cintura, sem cartas aparentes.
  const satchel=new T.Group();satchel.position.set(-.73,-.75,.48);satchel.rotation.set(0,-.24,0);satchel.scale.setScalar(.68);root.add(satchel);
  slab(satchel,.65,.62,.11,.155,leather,[0,-.025,-.025]);
  slab(satchel,.59,.54,.10,.06,leatherLight,[0,-.08,.155]);
  slab(satchel,.56,.23,.07,.05,leatherLight,[0,-.04,.225]);
  for(let side of [-1,1])tube(satchel,[[side*.24,.035,.286],[side*.23,-.19,.29],[side*.15,-.29,.29],[0,-.31,.29]],.008,darkGold,20);
  star(satchel,0,-.065,.30,.085);
  // A alça forma um único trajeto: começa e termina nos dois ilhós da bolsa.
  // As pequenas presilhas são fixadas à bolsa antes de calcular as extremidades.
  const anchors=[];
  for(const side of [-1,1]){
    const localX=side*.285;
    slab(satchel,.075,.13,.022,.035,leather,[localX,.155,.115]);
    const loop=mesh(satchel,new T.TorusGeometry(.046,.013,10,28),gold,[localX,.205,.182]);
    loop.rotation.y=side*.16;
    anchors.push(loop);
  }
  root.updateMatrixWorld(true);
  const bagAnchor=loop=>root.worldToLocal(loop.getWorldPosition(new T.Vector3())).toArray();
  const outer=bagAnchor(anchors[0]),inner=bagAnchor(anchors[1]);
  // A volta acompanha a cintura, logo abaixo das patinhas.
  // O cordão deixa a parte central da barriga livre.
  const strapPts=[outer];
  for(let k=0;k<=42;k++){
    const a=2.78+(2*Math.PI+2.15-2.78)*k/42;
    const y=-.61;
    const r=Math.sqrt(1-(y/1.13)**2);
    strapPts.push([(1.04*r+.024)*Math.cos(a),y,(.78*r+.024)*Math.sin(a)]);
  }
  strapPts.push(inner);
  const cordMat=mat('Cordão dourado','#eac17a',{metalness:.53,roughness:.35,clearcoat:.24});
  tube(root,strapPts,.024,cordMat,120);
  for(const p of [outer,inner])ball(root,gold,p,[.03,.03,.024]);
  // Nó e laçadas do mesmo cordão, visíveis de costas.
  const bow=new T.Group();bow.position.set(0,-.61,-(.78*Math.sqrt(1-(.61/1.13)**2)+.035));root.add(bow);
  for(const side of [-1,1]){
    tube(bow,[[0,0,0],[side*.075,.072,-.013],[side*.155,.072,-.018],[side*.177,.016,-.020],[side*.115,-.027,-.014],[0,0,0]],.018,cordMat,36);
    tube(bow,[[side*.015,-.008,-.012],[side*.055,-.066,-.027],[side*.11,-.108,-.035],[side*.13,-.155,-.031]],.018,cordMat,22);
    ball(bow,cordMat,[side*.13,-.155,-.031],[.018,.018,.018]);
  }
  ball(bow,cordMat,[0,0,-.027],[.052,.038,.030]);
  // A mão junto à bolsa retorna à sua posição original.
  const leftPaw=ball(root,lavender,[-.78,-.40,.495],[.12,.155,.105],[0,-.12,.64]);
  // Mão arredondada original: o canto da carta encosta na lateral,
  // sem dedos separados ou sobreposição do papel com a malha.
  const rightHand=new T.Group();rightHand.position.set(.78,-.40,.495);root.add(rightHand);
  ball(rightHand,lavender,[0,0,0],[.12,.155,.105],[0,.12,-.64]);
  const heldLetter=new T.Group();heldLetter.position.set(-.30,.041,.185);
  heldLetter.rotation.set(.025,.45,-.14);heldLetter.scale.setScalar(.69);
  rightHand.add(heldLetter);envelope(heldLetter,.64,.37,true);
  // Cauda curvada, visível de perfil e por trás.
  const tail=new T.Group();tail.position.set(.08,-.25,-.08);tail.scale.setScalar(.73);root.add(tail);
  const tailPivot=new T.Group();tailPivot.position.set(.23,-.89,-.31);tail.add(tailPivot);
  const tailShape=new T.Group();tailShape.position.set(-.23,.89,.31);tailPivot.add(tailShape);
  const tailMat=mat('Cauda lilás acetinada','#bd9be6',{roughness:.42,clearcoat:.22,transparent:false,opacity:1});
  taperedTube(tailShape,[[.23,-.89,-.31],[.28,-1.15,-.44],[.12,-1.41,-.48],[-.18,-1.49,-.46],[-.42,-1.35,-.43],[-.49,-1.17,-.40]],[.11,.115,.10,.077,.04,.006],tailMat,55);

  star(root,.05,-.85,surface(.05,-.85)+.018,.046);star(root,.26,-.77,surface(.26,-.77)+.017,.027);
  // Agrupa peças fixas que compartilham pai e material numa só chamada.
  // As articulações, olhos, boca e patinhas continuam independentes.
  if (sala || mobile) {
    function combinar(parent) {
      const groups=new Map();
      for(const obj of parent.children) {
        if(obj.isGroup) combinar(obj);
        if(!obj.isMesh || obj===leftPaw || obj.material.transparent || obj.material.vertexColors) continue;
        if(!groups.has(obj.material)) groups.set(obj.material,[]);
        groups.get(obj.material).push(obj);
      }
      for(const [material,objects] of groups) {
        if(objects.length<2) continue;
        const count=objects.reduce((n,obj)=>n+obj.geometry.attributes.position.count,0);
        const positions=new Float32Array(3*count), normals=new Float32Array(3*count), indices=[];
        let start=0;
        for(const obj of objects) {
          obj.updateMatrix();
          const geo=obj.geometry.clone().applyMatrix4(obj.matrix);
          positions.set(geo.attributes.position.array,start*3);
          normals.set(geo.attributes.normal.array,start*3);
          if(geo.index) for(const i of geo.index.array) indices.push(start+i);
          else for(let j=0;j<geo.attributes.position.count;j++) indices.push(start+j);
          start+=geo.attributes.position.count;
          parent.remove(obj);
          geo.dispose();
        }
        const batch=new T.BufferGeometry();
        batch.setAttribute('position',new T.BufferAttribute(positions,3));
        batch.setAttribute('normal',new T.BufferAttribute(normals,3));
        batch.setIndex(indices);
        mesh(parent,batch,material);
      }
    }
    combinar(root);
  }
  function tick(t,reduced=false,touch=0){
    const f=reduced?0:t;
    root.position.y=reduced?0:Math.sin(f*1.72)*.055;
    root.rotation.z=reduced?0:Math.sin(f*1.08)*.025;
    wingPivots.forEach((w,i)=>{const side=i===0?-1:1;w.rotation.y=side*(.08+Math.sin(f*2.8)*.13);w.rotation.z=side*Math.sin(f*2.8+.45)*.045;});
    if(sala && !reduced){
      const phase=f*3.55+.39*Math.sin(f*.83)+.14*Math.sin(f*1.97);
      const weight=.91+.11*Math.sin(f*1.31)+.43*touch;
      root.position.y=.047*Math.sin(f*1.6)+.012*Math.sin(phase-.9)+.09*touch;
      root.rotation.z=.013*Math.sin(f*.87)+.019*touch;
      wingPivots.forEach((joint,i)=>{
        const side=i?1:-1;
        joint.rotation.y=side*(.16+weight*.203*Math.sin(phase));
        joint.rotation.z=side*weight*.082*Math.sin(phase+.48);
        for(const lower of secondary[i]){
          lower.rotation.y=weight*(.157*Math.sin(phase-.76)-.203*Math.sin(phase));
          lower.rotation.z=weight*(.057*Math.sin(phase-.18)-.082*Math.sin(phase+.48));
        }
      });
    } else if(sala) {
      secondary.flat().forEach(g=>g.rotation.set(0,0,0));
    }
    antennae.forEach((a,i)=>{a.rotation.z=Math.sin(f*1.7+i)*.035;});
    let phase=f%5.8,blink=reduced?1:1-.92*Math.max(0,1-Math.abs(phase-4.65)/.14);
    eyes.forEach(e=>e.scale.y=.86*blink);
    tailPivot.rotation.y=Math.sin(f*2.1)*.23;
    tailPivot.rotation.z=Math.sin(f*2.1)*.13;
    leftPaw.rotation.z=.64+Math.sin(f*1.6)*.06;
    rightHand.rotation.z=Math.sin(f*1.6+1)*.04;
  }
  function updateWingFaces(camera){
    root.updateMatrixWorld(true);
    for(const {mirror,front,rear} of wingFaces){
      const p=mirror.worldToLocal(camera.position.clone());
      front.visible=p.z>=.06;rear.visible=!front.visible;
    }
  }
  function carinho(weight,closed) {
    for(let i=0;i<eyes.length;i++){
      lids[i].visible=closed>.81;
      eyes[i].visible=!lids[i].visible;
      eyes[i].scale.y*=1-.94*closed;
      cheeks[i].scale.set(1+.17*weight,1+.38*weight,1);
      cheeks[i].position.y=-.105+.019*weight;
    }
  }
  return {root,tick,updateWingFaces,eyes,antennae,carinho,mouth:mouthG};
}
window.criarLumi=criarLumi;

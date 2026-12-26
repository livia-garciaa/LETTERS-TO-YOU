/* Registro em pixels das aquarelas. A camada giratória só leva o disco.
   O anel, a moldura e o cristal em primeiro plano permanecem na pintura fixa. */
(() => {
  'use strict';
  const orbitas = {
    home:     [1471.5,126.5,97.5,96, 1370, [175,162.4,148.7,134,118.1,100]],
    models:   [1420,204,118,111, 1300, [281,269,255.5,241.2,226,209,190]],
    editor:   [1470,242.6,144,137.6, 1320, [323,313,302.2,288.9,274.4,258.8,242,223.5,205]],
    decorate: [1408.7,259,125.6,119.5,1280, [339.2,332.7,322.8,311,296.6,279.4,259.2,236.2]],
    delivery: [256,262.4,152.1,141.4,100, [341,331,318,302,283,264.6,245.5,228.3,211.3]]
  };
  const ease=x=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u)};

  // Projeção esférica em torno de um eixo vertical. A latitude da
  // amostra não varia e a passagem pela face de trás é contínua.
  const spin=`
      vec4 esfera(sampler2D mapa,vec2 centro,vec2 raio,vec2 ponto) {
          float meiaLargura=sqrt(max(.00001,1.-ponto.y*ponto.y));
          float angulo=asin(clamp(ponto.x/meiaLargura,-1.,1.))-.102*time;
          // Fecha o panorama com uma faixa sobreposta da mesma aquarela.
          float fase=mod(angulo+1.57,2.46)-1.57;
          float mixagem=1.-smoothstep(-1.57,-.89,fase);
          float faixa=.952*meiaLargura;
          vec2 amostra=vec2(faixa*sin(fase),ponto.y);
          vec4 a=texture2D(mapa,centro+raio*amostra);
          vec4 b=texture2D(mapa,centro+raio*vec2(faixa*sin(fase+2.46),ponto.y));
          return mix(a,b,mixagem);
      }
  `;

  function install(key,base,{plane,texture},art) {
    if(key==='entry'){
      const ring=texture(art.front),disk=texture(art.disk);
      ring.premultiplyAlpha=disk.premultiplyAlpha=true;
      const obj=plane([72,7,224,166],`
        uniform sampler2D core,orbit;
        ${spin}
        void main(){
          vec2 q=p-vec2(184.,90.);
          vec4 body=esfera(core,vec2(.5),vec2(.462,.447),q/67.)*(1.-smoothstep(65.,67.,length(q)));
          vec4 band=texture2D(orbit,v);
          gl_FragColor=band+(1.-band.a)*body;
        }`,{core:{value:disk},orbit:{value:ring}});
      obj.material.premultipliedAlpha=true;
      return;
    }
    const [cx,cy,rx,ry,x0,heights]=orbitas[key];
    const left=Math.floor(cx-rx-2),top=Math.floor(cy-ry-2);
    const w=Math.ceil(rx*2)+5,h=Math.ceil(ry*2)+5;

    const img=base.getContext('2d').getImageData(left,top,w,h);
    const out=img.data,gaps=[];
    // Pontos da linha média da órbita, em intervalos de 40 px.
    const ringAt=x=>{
      const f=(x-x0)/40,i=Math.max(0,Math.min(heights.length-2,Math.floor(f)));
      return heights[i]+(f-i)*(heights[i+1]-heights[i]);
    };
    // Recompõe apenas o que o anel encobriu. A máscara de visibilidade
    // permanece no espaço da janela, independente da rotação da esfera.
    const band={home:5.6,models:3.5,editor:5.2,decorate:2.75,delivery:5.8}[key];
    for(let y=top;y<top+h;y++)for(let x=left;x<left+w;x++) {
      const off=4*((y-top)*w+x-left),dy=y-ringAt(x);

      let visible=ease((Math.abs(dy)-band+1.4)/2.4);
      const frame=key==='models'&&x>=1329&&x<=1347;

      const lintel=key==='decorate' && y<148-.165*(x-1400);
      if(lintel){
        const offset=off+4*w*18;
        for(let k=0;k<3;k++)out[off+k]=out[offset+k];
      }
      if(frame||lintel)visible=0;
      // O caixilho cobre uma faixa larga. Damos à difusão uma amostra
      // da nuvem vizinha, em vez da cor marrom da madeira.
      if(frame){
        const offset=off+22*4;
        for(let k=0;k<3;k++)out[off+k]=out[offset+k];
      }
      out[off+3]=255*visible;
      if(frame||Math.abs(dy)<band+2.1)gaps.push(off);
    }
    // Preenche o trecho oculto a partir das cores vizinhas em todas as
    // direções. As passadas alternadas evitam arrastar o traço do anel.
    const pixels=new Float32Array(out), stride=4*w;
    const textureData=key==='models'?out.slice():null;
    for(let pass=0;pass<68;pass++){
      for(let j=0;j<gaps.length;j++){
        const i=gaps[pass%2?j:gaps.length-j-1];
        const a=i%stride===0?i:i-4,b=i%stride===stride-4?i:i+4;
        const c=i<stride?i:i-stride,d=i>=out.length-stride?i:i+stride;
        for(let k=0;k<3;k++)pixels[i+k]=.25*(pixels[a+k]+pixels[b+k]+pixels[c+k]+pixels[d+k]);
      }
    }
    for(const i of gaps){
      const paper=2.9*Math.sin(i*53.37)*Math.cos(i*.375)+2.4*Math.sin(.18*(i%stride)+.51*(i/stride|0));
      let pigment=paper;
      if(textureData){
        const x=left+(i%stride)/4,y=top+(i/stride|0);
        if(x>=1329&&x<=1347&&Math.abs(y-ringAt(x))>12&&i>=stride&&i<out.length-stride){
          pigment+=(textureData[i+1]-.5*(textureData[i+1-stride]+textureData[i+1+stride]))*.83;
        }
      }
      for(let k=0;k<3;k++)out[i+k]=pixels[i+k]+pigment;
    }
    // Uma textura de dados conserva o pigmento mesmo onde a máscara vale
    // zero. Um canvas pré-multiplicado perderia as cores sob o anel.
    const T=window.THREE,tex=new T.DataTexture(out,w,h,T.RGBAFormat);
    tex.magFilter=tex.minFilter=T.LinearFilter;
    tex.needsUpdate=true;
    plane([left,top,w,h],`
      uniform sampler2D disk;
      ${spin}
      void main(){
        vec2 size=vec2(${rx},${ry});
        vec2 center=vec2(${cx},${cy});
        vec2 d=(p-center)/size;
        float radius=length(d);
        if(radius>=1.)discard;
        vec2 resolution=vec2(${w}.,${h}.);
        vec2 origin=(center-vec2(${left}.,${top}.))/resolution;
        vec3 camada=esfera(disk,origin,size/resolution,d).rgb;
        float alpha=texture2D(disk,v).a*(1.-smoothstep(.958,.998,radius));
        gl_FragColor=vec4(camada,alpha);
      }`,{disk:{value:tex}});
  }
  window.Orbitas={install};
})();

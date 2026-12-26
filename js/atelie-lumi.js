/* A mesma coleção de aquarelas atende ao céu, aos vasos e às interações. */
(() => {
    'use strict';
    const cortes={
        carta:[544,119,450,277],
        tulipa:[97,526,321,475], tulipas:[542,516,411,477], lirios:[1050,517,428,477]
    };
    function separar(folha){
        const artes={};
        for(const [nome,[x,y,w,h]] of Object.entries(cortes)){
            const tela=document.createElement('canvas');
            tela.width=w;tela.height=h;
            const g=tela.getContext('2d');
            g.drawImage(folha,x,y,w,h,0,0,w,h);
            // Preserva as aguadas sem deixar o grão solto fora da silhueta.
            const rgba=g.getImageData(0,0,w,h);
            for(let j=3;j<rgba.data.length;j+=4)rgba.data[j]=Math.max(0,(rgba.data[j]-16)*255/239);
            g.putImageData(rgba,0,0);
            if(nome==='carta'||nome==='tulipa'){
                // Opacidade total no papel e nas pétalas, conservando a
                // cobertura subpixel somente no contorno da miniatura.
                for(let i=3;i<rgba.data.length;i+=4){
                    const a=Math.min(1,Math.max(0,(rgba.data[i]-26)/88));
                    rgba.data[i]=255*a*a*(3-2*a);
                }
                g.putImageData(rgba,0,0);
            }
            artes[nome]=tela;
            if(['tulipa','carta'].includes(nome)){
                const pequena=document.createElement('canvas');pequena.width=128;pequena.height=Math.round(h*128/w);
                const c=pequena.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(tela,0,0,128,pequena.height);
                document.documentElement.style.setProperty('--arte-'+nome,'url('+pequena.toDataURL()+')');
            }
        }
        return artes;
    }
    const reduzido=matchMedia('(prefers-reduced-motion:reduce)');
    function figura(nome){
        const item=document.createElement('i');item.className='miniatura mini-'+nome;
        item.setAttribute('aria-hidden','true');return item;
    }
    const sorte=(a,b)=>a+Math.random()*(b-a);
    // O primeiro grupo cai por trás das asas. O outro passa pelas laterais.
    function chuva(root,tipo){
        const papel=tipo==='letters';
        const count=reduzido.matches?6:23;
        const h=root.clientHeight;
        for(let i=0;i<count;i++){
            const el=figura(papel?'carta':'tulipa');
            el.classList.add('chuva-lumi');
            const faixa=(i*.618+.04)%1;
            const x=faixa<.5?4+faixa*79:17+faixa*79;
            el.style.left=x+'%';
            const size=sorte(23,44);
            el.style.width=(papel?size:size*.78)+'px';
            root.append(el);
            if(reduzido.matches){el.style.top=(12+i*9)+'%';continue}
            const swing=sorte(-1,1)*45,turn=sorte(-31,32);
            const frames=[-.18,.08,.24,.46,.72,.94,1.18].map(v=>({
                transform:'translate3d('+Math.sin(v*6.28+turn)*swing+'px,'+v*h+'px,0) rotate('+(turn+Math.sin(8*v+turn)*25)+'deg) scaleX('+(.79+.21*Math.cos(v*9+turn))+')',
                opacity:1
            }));
            el.animate(frames,{duration:sorte(2330,3020),delay:sorte(0,810),fill:'both',easing:'cubic-bezier(.38,.22,.7,.64)'});
        }
    }
    function carinho(host){
        const layer=document.createElement('span');layer.className='carinho-lumi';
        layer.setAttribute('aria-hidden','true');host.append(layer);
        for(let i=0;i<(reduzido.matches?2:10);i++){
            const el=figura('coracao'),side=i%2?1:-1;
            const x=side*sorte(31,43),y=41-(i%3)*7;
            el.style.cssText='left:'+(50+x)+'%;top:'+y+'%;width:'+sorte(6.7,11.5)+'%;';
            layer.append(el);
            if(reduzido.matches)continue;
            const move=side*sorte(1.3,2.5),altura=sorte(3,5);
            el.animate([0,.22,.53,.81,1].map((k,j)=>({
                offset:k,opacity:[0,1,1,.73,0][j],
                transform:'translate('+100*(k*move+.48*Math.sin(k*7)*side)+'%,'+(-k*altura*100)+'%) rotate('+(side*17*Math.sin(k*5))+'deg) scale('+[.2,.96,1,.81,.53][j]+')'
            })),{duration:sorte(930,1130),delay:100+i*75,fill:'both'});
        }
        return layer;
    }
    function despedida(){
        const fall=document.querySelector('.farewell-fall');
        // Por lateral, um único ritmo mantém a distância vertical entre
        // figuras. O espaço de leitura no centro fica livre em retrato.
        for(let i=0;i<22;i++){
            const direita=i%2,linha=Math.floor(i/2);
            const flor=(Math.floor(linha/2)+direita)%2;
            const el=figura(flor?'tulipa':'carta');
            const faixa=(linha*4+direita*5)%11;
            const x=direita?73+faixa*2.29:4+faixa*2.29;
            const w=(flor?30:37)+6*Math.sin(i*1.53);
            const tempo=direita?12.6:11.2;
            const atraso=-tempo*(linha+.15+direita*.53)/11;
            const borda=5.5+.23*faixa;
            el.style.cssText='--borda:'+(direita?100-borda:borda)+'%;--x:'+x+'%;--largura:'+w+'px;--lado:'+Math.round(Math.cos(1.7*i)*17)+'px;--atraso:'+atraso+'s;--tempo:'+tempo+'s;';
            fall.append(el);
        }
    }
    window.AtelieLumi={separar,figura,chuva,carinho,despedida};
})();

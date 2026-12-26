/* Entrada e cenas: recursos pesados só são solicitados no Universo, nunca
   para quem está apenas lendo uma carta. Funciona também em file://. */
(() => {
    const root = document.documentElement;
    const video = document.getElementById('inicioAquarela');
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const dataSaving = Boolean(navigator.connection?.saveData);
    const routeIsLetter = () => root.matches('.shared-letter-route-pending,.shared-letter-route');
    // O vídeo inicial, o quadro sem movimento e a cena WebGL partilham
    // o mesmo recorte em coordenadas da aquarela. A tinta só ocupa o céu
    // entre as folhas do ramo e a primeira fiada de telhas.
    function caudaDaQueda(){
        const box=[146,338,54,94];
        const canvas=document.createElement('canvas');
        canvas.width=108;canvas.height=188;
        const ctx=canvas.getContext('2d');
        ctx.setTransform(2,0,0,2,-292,-676);
        const ceu=new Path2D(
            'M146 338H200V421Q179 418 156 413L153 409Q151 403 150 401'+
            'L162 410Q167 411 164 404L173 411Q176 406 165 395L162 394'+
            'Q173 396 175 388Q170 385 163 388L158 392L154 392'+
            'Q165 382 157 381Q152 382 149 388L146 386Z'
        );
        ctx.clip(ceu);
        const fade=ctx.createLinearGradient(0,338,0,431);
        for(const [u,a] of [[0,0],[.18,.24],[.39,.97],[.69,.94],[1,.70]]){
            fade.addColorStop(u,'rgba(255,255,255,'+a+')');
        }
        ctx.lineCap='round';
        let last=-1;
        function pintar(t){
            if(last>=0 && t>=last && t-last<1/31)return false;
            last=t;
            ctx.clearRect(...box);
            ctx.save();
            // Fios de pigmento esbranquiçado, com bordas irregulares e
            // reflexos que aceleram no mesmo sentido da queda superior.
            for(let i=0;i<30;i++){
                const x=156.4+i*.97;
                const strength=.26+.14*Math.sin(i*1.31)+.06*Math.cos(i*2.45);
                const drift=1.6+1.1*Math.cos(t*1.47+i*.21);
                const edge=Math.min(1,(i+1)/4,(30-i)/4);
                const path=new Path2D();
                path.moveTo(x,338);path.quadraticCurveTo(x+.3,378,x+drift,434);
                ctx.lineWidth=2.1;
                ctx.strokeStyle='rgba(240,235,255,'+strength*edge+')';
                ctx.stroke(path);
                const u=(t*(.78+.14*Math.sin(i*41))+i*.618)%1;
                const y=306+151*u*(.8+.2*u);
                ctx.lineWidth=.7+.55*Math.cos(4*i);
                ctx.strokeStyle='rgba(255,252,255,'+(.34*edge)+')';
                ctx.beginPath();ctx.moveTo(x+drift*u*u,y);
                ctx.lineTo(x+drift*u*u+.35,y+8+7*Math.sin(2*i));ctx.stroke();
            }
            ctx.globalCompositeOperation='destination-in';
            ctx.fillStyle=fade;ctx.fillRect(...box);
            ctx.restore();
            return true;
        }
        pintar(0);
        return {box,canvas,pintar};
    }
    window.LTYQueda=caudaDaQueda;
    function acompanharVideo(){
        const {box:[x,y,w,h],canvas,pintar}=caudaDaQueda();
        Object.assign(canvas.style,{position:'absolute',pointerEvents:'none',
            left:x/1672*100+'%',top:y/941*100+'%',width:w/1672*100+'%',height:h/941*100+'%'});
        canvas.className='cauda-queda';
        video.after(canvas);
        let callback;
        const frame=()=>{
            if(!video.isConnected||motion.matches){canvas.remove();return;}
            pintar(video.currentTime);
            if(!video.paused)callback=video.requestVideoFrameCallback(frame);
        };
        video.addEventListener('playing',()=>{
            if(callback!==undefined)video.cancelVideoFrameCallback(callback);
            frame();
        });
        video.addEventListener('pause',()=>{
            if(callback!==undefined)video.cancelVideoFrameCallback(callback);
            if(!video.ended||!video.isConnected)canvas.remove();
        });
        video.addEventListener('play',()=>{if(video.isConnected)video.after(canvas);});
    }
    let cachePromise, universeLoaded = false, videoStarted = false;
    window.LTYOpeningCache = () => cachePromise ??= new Promise(resolve => {
        const script = document.createElement('script');
        script.src = location.protocol === 'file:' ? 'js/abertura-pronta.js' : 'js/abertura-manifesto.js';
        script.fetchPriority = 'high';
        script.onload = () => {
            Promise.resolve(window.AberturaDecodificada).then(decoded => {
                if (!decoded) cachePromise = undefined;
                resolve(decoded || null);
            }, () => { cachePromise = undefined; resolve(null); });
        };
        script.onerror = () => { cachePromise = undefined; resolve(null); };
        document.head.append(script);
    });
    const visualScripts = [
        'qualidade-visual.js','vendor/three.min.js','lumi-modelo.js','lumi-live.js','universo.js',
        'casinha-lumi.js','sala-camadas.js','cenarios.js','movimento-local.js',
        'redomas.js','orbitas.js','ceu.js','jardim.js','floracao.js','sala-lumi.js'
    ];
    function sync() {
        if (routeIsLetter()) {
            video?.pause();
            return;
        }
        if (!videoStarted && video?.isConnected && !motion.matches && !dataSaving &&
            !document.body.classList.contains('universe-entered')) {
            videoStarted = true;
            if (video.dataset.src) {
                if (video.requestVideoFrameCallback) acompanharVideo();
                video.src = video.dataset.src;
                video.play().catch(() => {});
            }
        }
        if (!universeLoaded) {
            universeLoaded = true;
            if (!motion.matches && !dataSaving) window.LTYOpeningCache();
            // async=false preserves execution order while allowing parallel downloads.
            for (const file of visualScripts) {
                const script = document.createElement('script');
                script.src = 'js/' + file;
                script.async = false;
                script.onerror = () => console.warn('Não foi possível carregar uma cena:', file);
                document.head.append(script);
            }
        }
    }
    new MutationObserver(sync).observe(root, {attributes:true, attributeFilter:['class']});
    document.addEventListener('visibilitychange', () => {
        if (!video?.isConnected || !videoStarted) return;
        if (document.hidden || motion.matches) video.pause();
        else if (!dataSaving && !routeIsLetter() && !document.body.classList.contains('universe-entered')) video.play().catch(() => {});
    });
    motion.addEventListener('change', () => {
        if (motion.matches) video?.pause();
        else if (!routeIsLetter() && !document.hidden && !dataSaving && videoStarted &&
            !document.body.classList.contains('universe-entered')) video?.play().catch(() => {});
        sync();
    });
    sync();
})();

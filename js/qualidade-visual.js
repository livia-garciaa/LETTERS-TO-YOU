/* Resolução interna independente do tamanho CSS; limites para GPUs móveis. */
(() => {
    const mobile = () => matchMedia('(max-width:760px), (hover:none) and (pointer:coarse) and (max-width:1024px)').matches;
    const lowPower = () => mobile() || Boolean(navigator.connection?.saveData) ||
        (Number(navigator.hardwareConcurrency)>0 && navigator.hardwareConcurrency<=4);
    const ratio = (w,h,{cap,pixels,dpr=1,factor=1,floor=1}) =>
        Math.min(Math.max(1,dpr),Math.max(floor,cap*factor),Math.sqrt(pixels/Math.max(1,w*h)));

    // Mede a cadência já limitada pelo renderizador. Exige uma janela inteira
    // lenta antes de reduzir a carga; não oscila a resolução a cada quadro.
    function adaptive(target=30) {
        let count=0,total=0,factor=1;
        return {
            get factor(){return factor;},
            reset(){count=total=0;},
            sample(ms){
                if(ms<4 || ms>180)return false; // reinício ou página suspensa
                total+=ms; count++;
                if(count<45)return false;
                const slow=total/count>1000/target*1.24;
                count=total=0;
                if(!slow || factor<=.70)return false;
                factor=Math.max(.70,factor*.86);
                return true;
            }
        };
    }
    function roomRatio(w,h,dpr,kind,factor=1,saving=false) {
        // A Sala e a Lumi 3D partilham a GPU; preserva mais margem nesse cenário.
        const home=kind==='home';
        return ratio(w,h,{dpr,factor,cap:saving?1.20:home?1.38:1.60,
            pixels:saving?550000:home?650000:950000});
    }
    function mascotRatio(w,h,dpr,small,factor=1,saving=false) {
        return ratio(w,h,{dpr,factor,cap:saving?(small?1.7:1.35):(small?2.5:1.75),
            pixels:small?125000:270000});
    }
    window.LTYVisualQuality={mobile,lowPower,adaptive,roomRatio,mascotRatio};
})();

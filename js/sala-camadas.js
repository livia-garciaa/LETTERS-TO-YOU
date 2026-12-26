/* Coordenadas em pixels da aquarela original, sem redimensionar a arte.
   As curvas seguem o lado de fora da tinta, incluindo corrente e pingente. */
(() => {
    const recortes = [
        // tipo, área, suspensão (x,y), amplitude na ponta, fase de resposta, contorno
        ['lamp', [778,0,126,207],841,0,4.3,.84,
         'M836 -2 L846 -2 845 8 Q857 22 852 29 Q851 34 861 38 Q873 45 880 58 Q890 54 890 70 L882 76 877 136 Q886 150 873 152 L849 160 846 174 854 181 846 184 842 198 838 184 829 181 838 174 835 159 809 151 Q799 148 805 137 L799 75 Q787 72 793 59 L800 60 Q808 45 826 37 L830 29 Q821 22 836 8 Z'],
        ['lamp',[246,146,80,184],288,151,5.8,.55,
         'M284 150 L291 150 290 202 Q302 210 294 219 L309 235 Q322 234 312 246 L308 284 Q315 293 302 296 L291 301 289 308 291 312 285 320 280 313 282 304 265 296 Q257 294 262 286 L259 246 Q253 241 260 235 L278 219 Q273 211 284 207 Z'],
        ['lamp',[1110,339,55,102],1137,344,2.1,.44,
         'M1133 345 L1140 345 1141 368 1140 375 1155 389 1151 394 1151 422 1142 427 1137 435 1132 426 1121 423 1122 395 1120 389 1134 376 Z'],
        ['lamp',[1208,408,40,71],1228,414,1.65,.32,
         'M1225 415 L1230 415 1231 425 1241 435 1239 461 1232 464 1228 473 1224 464 1217 461 1215 436 1225 423 Z'],
        ['pendant',[45,294,65,143],77,302,5.7,.35,
         'M74 300 81 300 80 332 82 359 94 351 85 366 103 371 86 378 95 395 82 384 80 414 77 430 74 415 72 384 55 394 67 376 50 370 67 363 55 344 72 358 Z'],
        ['flower',[0,97,86,216],32,103,6,.17,
         'M0 110 L27 111 30 128 Q37 112 49 118 Q56 121 49 130 Q73 126 67 151 Q79 165 64 175 Q79 190 60 191 Q72 208 56 209 Q67 225 51 230 Q59 243 43 245 Q37 257 32 257 Q55 260 46 274 L38 278 Q41 301 26 300 Q15 299 19 279 Q6 276 19 258 Q-2 261 5 239 L0 239 Z'],
        ['flower',[87,39,99,174],133,46,4.8,.22,
         'M103 45 L159 45 Q181 57 165 70 Q182 86 155 92 Q179 111 154 112 Q171 134 147 134 Q165 150 148 157 Q157 167 142 171 Q152 180 138 181 Q146 198 132 202 Q114 201 122 179 Q113 170 117 163 Q102 156 116 144 Q98 138 111 127 Q92 124 105 112 Q87 93 102 88 Q79 80 99 68 Z'],
        ['flower',[1198,16,60,124],1227,19,4.6,.19,
         'M1207 19 L1249 19 Q1258 32 1242 41 Q1249 49 1239 53 Q1251 65 1233 71 Q1241 78 1230 82 Q1240 94 1229 99 L1232 110 1226 114 1226 129 1219 126 1216 111 1219 102 Q1209 96 1215 85 Q1206 79 1213 72 Q1204 64 1213 59 Q1204 48 1211 41 Z'],
        ['flower',[1167,14,40,90],1188,18,3.1,.15,
         'M1173 19 L1201 19 1200 37 1195 40 1202 58 1193 61 1190 72 1194 82 1188 95 1184 86 1184 76 1178 65 1180 58 1174 50 Z'],
    ];

    // Somente o fundo da faixa que cada silhueta pode revelar será visto.
    // Mantém o grão do papel: prolonga a textura dos dois lados para dentro.
    function isolate(image,[x,y,w,h],outline) {
        const canvas=document.createElement('canvas');
        canvas.width=w;canvas.height=h;
        const ctx=canvas.getContext('2d');
        ctx.translate(-x,-y);
        ctx.clip(new Path2D(outline));
        ctx.drawImage(image,0,0);
        return canvas;
    }
    function separate(image,greenhouse,masks,postal) {
        const base = document.createElement('canvas');
        base.width = image.width;
        base.height = image.height;
        const brush = base.getContext('2d',{willReadFrequently:true});
        brush.drawImage(image,0,0);
        const layers = (masks||recortes).map(([kind,box,x,y,amplitude,lag,d]) => {
            const [left,top,w,h] = box;
            const cut = document.createElement('canvas');
            cut.width=w; cut.height=h;
            const c=cut.getContext('2d',{willReadFrequently:true});
            c.translate(-left,-top);
            const path=new Path2D(d);
            c.lineJoin='round';
            c.lineWidth=kind==='lamp'?1.3:kind==='pendant' ? .8 : .45;
            c.fill(path); c.stroke(path);

            const vitral=kind==='pendant'&&left===542;
            // Os dois filamentos saem da cabeça, na mesma malha das asas.
            const fios='M581 130Q586 121 593 120 M581 130Q581 119 577 115';
            if(vitral){
                c.lineWidth=1.6;c.lineCap='round';c.stroke(new Path2D(fios));
            }
            c.globalCompositeOperation='source-in';
            if(kind==='airmail'){
                c.drawImage(postal,0,0);
                return {cut,kind,box,x,y,amplitude,lag};
            }
            c.drawImage(base,0,0);
            // Margem adicional apenas no fundo. Os pixels semitransparentes
            // da borda não devem permanecer colados à posição de repouso.
            // A mesma silhueta subtrai toda a tinta da peça, inclusive
            // as reentrâncias e os vãos de correntes e lanternas.
            const margem=kind==='lamp'?3.3:kind==='pendant'?2.75:kind==='silk'?2.3:kind==='flower'?3.25:2.15;
            // O vazio entre as hastes da gaiola deve mostrar o céu por
            // completo. Os vazados ficam apenas na peça móvel.
            if(vitral){
                c.globalCompositeOperation='source-over';
                c.strokeStyle='#945967';c.lineWidth=.64;c.stroke(new Path2D(fios));
                for(const [a,b] of [[593,120],[577,115]]){
                    c.fillStyle='#965e65';c.beginPath();c.arc(a,b,.81,0,Math.PI*2);c.fill();
                }
                // Prolonga a travessa inclinada com o veio intacto logo acima.
                const ref=brush.getImageData(542,75,104,96).data;
                const sample=(a,b)=>{
                    const i=4*((Math.round(b)-75)*104+Math.floor(a)-542),f=a-Math.floor(a);
                    return [0,1,2].map(k=>ref[i+k]*(1-f)+ref[i+4+k]*f);
                };
                const guide=(a,b)=>{
                    const offset=a+.51*(b-125);
                    if(offset>606&&offset<626&&b>108)return sample(offset+.51*(125-104),104);
                    if(b<82)return sample(a,b);
                    if(b>101&&a<606&&(a+3*b)%11===0){
                        if(a<565&&b<140)return sample(545,Math.max(102,b-.32*(a-545)));
                        return sample(589+Math.round(4*Math.cos(a*.1)),Math.round(95+7*Math.sin(b*.1)));
                    }
                };
                Movimento.heal(brush,box,d+' M576 111L584 111 585 119 585 123 592 118 595 121 582 132Z M605 122L621 121 622 127 610 130Z M597 147L603 147 599 154 594 160Z M566 159L570 151 569 158Z M565 96L571 94 579 122Z',1.65,guide);
                return {cut,kind,box,x,y,amplitude,lag};
            }
            const gaiola=kind==='pendant'&&left===431;
            const fundo=gaiola?d.split(' M')[0]:d;
            Movimento.heal(brush,box,fundo,margem,undefined,58);
            if(kind==='pendant'&&left===311){
                // Caixilhos que cruzam o cristal. Amostra as faixas intactas
                // na inclinação original e recompõe também o montante.
                const ref=brush.getImageData(285,0,100,310).data;
                const amostra=(px,py)=>{
                    const i=4*(100*Math.round(py)+px-285);
                    return [ref[i],ref[i+1],ref[i+2]];
                };
                Movimento.heal(brush,box,'M330 186H342V192H353V213L354 240 335 290 315 240 321 217 320 192H330Z',1,(px,py)=>{
                    const line=264+.30*(px-335);
                    if(Math.abs(py-line)<6)return amostra(309,py+.30*(309-px));
                    if(py>198&&px>=323&&px<=331)return amostra(px,296);
                    if(py<226){
                        const arc=194+.007*(px-333)**2;
                        if(Math.abs(py-arc)<4)return amostra(319,py+195.4-arc);
                        return amostra(317,py<200?184:217);
                    }
                    return amostra(px<326?315:357,py);
                });
            }
            return {cut,kind,box,x,y,amplitude,lag};
        });
        if(masks)return {base,layers};
        // Única carta da estante: remove somente sua impressão na madeira.
        // A linha superior e o piso da prateleira permanecem no lugar.
        const paper='M413 392 L449 386 451 389 Q453 380 460 379 L470 371 469 383 Q476 379 468 390 Q475 394 464 397 Q469 399 457 405 L458 412 432 419 415 419 414 409 Q408 408 404 403 L405 401 400 398 402 396 397 394 399 390 396 380 Z';
        const mail=isolate(image,[393,368,84,54],paper);
        brush.save();
        // Continuação do veio da madeira a partir da faixa livre logo acima
        // da carta. Aproveita as lombadas contíguas e conserva o desnível.
        brush.clip(new Path2D('M389 368 L423 364 480 368 480 422.7 389 418.2 Z'));
        brush.drawImage(image,410,362,35,17,389,364,92,60);
        brush.drawImage(image,345,358,43,60,389,369,40,50);
        brush.drawImage(image,473,377,7,45,464,369,17,54);
        brush.restore();
        const butterfly=isolate(greenhouse,[548,92,77,74],
          'M553 97 Q553 93 557 96 Q575 104 579 129 L583 131 Q601 121 622 124 Q619 130 610 139 Q604 148 593 147 Q598 155 589 160 L576 162 573 151 561 154 551 145 Q550 136 562 134 Q551 130 553 97 Z');
        const petal=isolate(image,[330,81,28,22],
          'M331 91 Q344 81 352 88 Q360 96 347 100 Q341 103 331 91Z');
        return {base,layers,mail,butterfly,petal};
    }
    window.SalaCamadas = {separate};
})();

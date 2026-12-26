/* Lumi 3D viva — corpo único oval, modelado em SVG vetorial com luz, volume e animações.
   Sem imagens rasterizadas, bibliotecas externas ou alterações na lógica do ateliê. */
(() => {
    const speechGestureByClip = {
        welcome: 'greeting',
        farewell: 'sendoff',
        helpOpen: 'greeting',
        affection: 'warm',
        affectionDialogue: 'warm',
        curiosity: 'curious',
        surprise: 'surprised',
        happiness: 'happy',
        laugh: 'playful',
        contextModels: 'guiding',
        tutorialModels: 'guiding',
        contextEditor: 'thoughtful',
        tutorialEditor: 'thoughtful',
        contextDecorate: 'creative',
        tutorialDecorate: 'creative',
        contextDelivery: 'sendoff',
        tutorialDelivery: 'sendoff',
        strawberry: 'delighted',
        cake: 'delighted',
        cookie: 'delighted',
        cupcake: 'delighted',
        spin: 'playful',
        rainLetters: 'wonder',
        rainTulips: 'wonder',
        story: 'wonder',
        jokeSpace: 'playful',
        jokeMail: 'playful',
        favoriteSong: 'melodic',
        guardian: 'proud',
        letters: 'warm'
    };
    const speechMotifsByClip = {
        welcome: ['✦', '♡', '💌'],
        helpOpen: ['✧', '✉'],
        affection: ['♡', '✧'],
        affectionDialogue: ['♡', '💗'],
        contextModels: ['✦', '🪐'],
        tutorialModels: ['🪐', '✧'],
        contextEditor: ['✎', '💌'],
        tutorialEditor: ['✎', '✉'],
        contextDecorate: ['✿', '✧'],
        tutorialDecorate: ['✿', '♡'],
        contextDelivery: ['✉', '♡'],
        tutorialDelivery: ['💌', '✧'],
        story: ['✦', '✿', '💌'],
        jokeSpace: ['🪐', '✦'],
        jokeMail: ['✉', '♡'],
        favoriteSong: ['♫', '♪'],
        guardian: ['✧', '✦'],
        letters: ['💌', '✉'],
        rainLetters: ['💌', '✦'],
        rainTulips: ['🌷', '✿'],
        strawberry: ['🍓', '♡'],
        cake: ['🍰', '✧'],
        cookie: ['🍪', '♡'],
        cupcake: ['🧁', '✧'],
        spin: ['✦', '✧']
    };
    const speechGestureProfiles = {
        greeting: { tilt: .026, bob: .026, antenna: .046, tail: .014, gazeX: .005, gazeY: .003, phase: .2 },
        warm: { tilt: .018, bob: .014, antenna: .025, tail: .012, gazeX: .003, gazeY: .002, phase: 1.1 },
        curious: { tilt: .034, bob: .012, antenna: .050, tail: .010, gazeX: .007, gazeY: .012, phase: .7 },
        surprised: { tilt: .025, bob: .032, antenna: .060, tail: .018, gazeX: .002, gazeY: .004, phase: .1 },
        happy: { tilt: .024, bob: .034, antenna: .047, tail: .018, gazeX: .003, gazeY: .002, phase: 1.8 },
        playful: { tilt: .042, bob: .043, antenna: .056, tail: .026, gazeX: .006, gazeY: .005, phase: .5 },
        guiding: { tilt: .014, bob: .012, antenna: .025, tail: .009, gazeX: .002, gazeY: .004, phase: 1.5 },
        thoughtful: { tilt: .022, bob: .010, antenna: .020, tail: .010, gazeX: .005, gazeY: .008, phase: 2.1 },
        creative: { tilt: .026, bob: .016, antenna: .038, tail: .014, gazeX: .004, gazeY: .003, phase: .8 },
        sendoff: { tilt: .024, bob: .020, antenna: .043, tail: .015, gazeX: .002, gazeY: .002, phase: 1.9 },
        delighted: { tilt: .021, bob: .034, antenna: .040, tail: .018, gazeX: .002, gazeY: .001, phase: .3 },
        wonder: { tilt: .030, bob: .016, antenna: .034, tail: .016, gazeX: .004, gazeY: .011, phase: 1.3 },
        melodic: { tilt: .035, bob: .013, antenna: .038, tail: .022, gazeX: .004, gazeY: .002, phase: 2.6 },
        proud: { tilt: .018, bob: .016, antenna: .030, tail: .014, gazeX: .002, gazeY: .006, phase: 1.7 }
    };
    function showSpeechMotifs(mount, key) {
        const host = mount?.closest('.lumi-wrap, .lumi-helper-character');
        const motifs = speechMotifsByClip[key]?.filter(symbol=>symbol!=='💌' && symbol!=='✉');
        if (!host || !motifs?.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches)
            return;
        host.querySelector(':scope > .lumi-speech-motif-layer')?.remove();
        const layer = document.createElement('span');
        layer.className = 'lumi-speech-motif-layer';
        layer.setAttribute('aria-hidden', 'true');
        const positions = [[15, 37], [79, 42], [48, 18]];
        motifs.forEach((symbol, index) => {
            const item = document.createElement('i');
            item.className = 'lumi-speech-motif';
            if (['♡','❤','♥','💗','🌷'].includes(symbol)) {
                item.append(window.AtelieLumi.figura(symbol==='🌷'?'tulipa':'coracao'));
            } else item.textContent = symbol;
            const [x, y] = positions[index % positions.length];
            item.style.left = `${x}%`;
            item.style.top = `${y}%`;
            item.style.setProperty('--motif-delay', `${index * .14}s`);
            item.style.setProperty('--motif-drift', `${index % 2 ? 13 : -13}px`);
            layer.append(item);
        });
        host.append(layer);
        window.setTimeout(() => layer.remove(), 2150);
    }
    function setMountSpeaking(mount, active, key = '') {
        const host = mount?.closest('.lumi-wrap, .lumi-helper-character');
        mount._lumiSpeaking = Boolean(active);
        if (active) {
            mount._lumiSpeechGestureKey = speechGestureByClip[key] || 'warm';
            mount._lumiSpeechStartedAt = performance.now();
            showSpeechMotifs(mount, key);
        }
        else {
            mount._lumiSpeechLevel = 0;
            mount._lumiSpeechGestureKey = '';
            host?.classList.remove('lumi-mouth-open');
            host?.style?.setProperty('--lumi-mouth-open', '0');
        }
        host?.classList.toggle('lumi-speaking', Boolean(active));
        return true;
    }
    function setMountSpeechLevel(mount, level) {
        const safe = Math.max(0, Math.min(1, Number(level) || 0));
        mount._lumiSpeechLevel = safe;
        const host = mount?.closest('.lumi-wrap, .lumi-helper-character');
        host?.style?.setProperty('--lumi-mouth-open', safe.toFixed(3));
        host?.classList.toggle('lumi-mouth-open', safe > .085);
    }
    function setMountChewLevel(mount, level) {
        const safe = Math.max(0, Math.min(1, Number(level) || 0));
        mount._lumiChewLevel = safe;
        const host = mount?.closest('.lumi-wrap, .lumi-helper-character');
        host?.style?.setProperty('--lumi-chew-open', safe.toFixed(3));
        host?.classList.toggle('lumi-chew-mouth-open', safe > .075);
    }
    const art = `
  <svg class="lumi-creature" viewBox="0 0 320 320" role="img" aria-label="Lumi, mascote lilás de corpo oval tridimensional">
    <defs>
      <radialGradient id="lumiBody3D" cx="31%" cy="19%" r="91%">
        <stop offset="0" stop-color="#e8cef9"/>
        <stop offset=".22" stop-color="#d5b2f1"/>
        <stop offset=".48" stop-color="#bd91e6"/>
        <stop offset=".75" stop-color="#9668d0"/>
        <stop offset="1" stop-color="#7348a8"/>
      </radialGradient>
      <linearGradient id="lumiRim3D" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#fff"/><stop offset=".52" stop-color="#f8efff"/><stop offset="1" stop-color="#d8b8ef"/>
      </linearGradient>
      <linearGradient id="lumiShellRim3D" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#e0def8"/><stop offset=".52" stop-color="#c4c5e8"/><stop offset="1" stop-color="#a3a5d2"/>
      </linearGradient>
      <linearGradient id="lumiEarPink3D" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#fff0fb"/><stop offset=".48" stop-color="#ff91d1"/><stop offset="1" stop-color="#e15db5"/>
      </linearGradient>
      <linearGradient id="lumiEarBlue3D" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#e8fbff"/><stop offset=".46" stop-color="#67d6f2"/><stop offset="1" stop-color="#528bdb"/>
      </linearGradient>
      <linearGradient id="lumiAntenna3D" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="#f2b2ec"/><stop offset=".5" stop-color="#a96ee0"/><stop offset="1" stop-color="#7c4bb8"/>
      </linearGradient>
      <radialGradient id="lumiEye3D" cx="33%" cy="22%" r="82%">
        <stop stop-color="#8064df"/><stop offset=".34" stop-color="#432785"/><stop offset="1" stop-color="#171039"/>
      </radialGradient>
      <radialGradient id="lumiBelly3D" cx="38%" cy="24%" r="88%">
        <stop stop-color="#fffaff" stop-opacity="1"/><stop offset=".62" stop-color="#f7efff" stop-opacity=".92"/><stop offset="1" stop-color="#e7d8f7" stop-opacity=".68"/>
      </radialGradient>
      <filter id="lumiSoftGlow3D" x="-80%" y="-80%" width="260%" height="260%">
        <feGaussianBlur stdDeviation="3.2" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <filter id="lumiBodyShadow3D" x="-40%" y="-30%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
    </defs>

    <ellipse class="lumi-ground-shadow" cx="160" cy="294" rx="76" ry="9" fill="#3b236b" opacity=".22" filter="url(#lumiBodyShadow3D)"/>

    <!-- Rabinho discreto atrás da carcaça: aparece principalmente de lado. -->
    <g class="lumi-tail-back" aria-hidden="true">
      <path d="M218 224 C245 225 264 244 258 263 C255 274 243 278 234 269" fill="none" stroke="#b7a5e4" stroke-width="9" stroke-linecap="round"/>
      <path d="M218 224 C245 225 264 244 258 263" fill="none" stroke="#e8ddfa" stroke-width="2.2" stroke-linecap="round" opacity=".8"/>
      <circle cx="234" cy="269" r="8" fill="#c9b8ee" stroke="#f8f1ff" stroke-width="1.8"/>
      <circle cx="231.5" cy="266" r="2.1" fill="#fff" opacity=".9"/>
    </g>

    <g class="lumi-antennae">
      <path class="lumi-antenna-left" d="M126 91 C113 66 89 43 102 23" fill="none" stroke="url(#lumiAntenna3D)" stroke-width="8" stroke-linecap="round"/>
      <path class="lumi-antenna-right" d="M194 91 C207 66 231 43 218 23" fill="none" stroke="url(#lumiAntenna3D)" stroke-width="8" stroke-linecap="round"/>
      <circle cx="102" cy="23" r="13" fill="#fffaff" filter="url(#lumiSoftGlow3D)"/>
      <circle cx="218" cy="23" r="13" fill="#fffaff" filter="url(#lumiSoftGlow3D)"/>
      <circle cx="102" cy="23" r="9.5" fill="#ff9edc"/><circle cx="218" cy="23" r="9.5" fill="#ff9edc"/>
      <circle cx="99" cy="19.5" r="2.6" fill="#fff"/><circle cx="215" cy="19.5" r="2.6" fill="#fff"/>
    </g>

    <g class="lumi-side-fins">
      <path d="M83 127 C56 111 29 130 29 169 C29 207 48 229 81 218 C73 187 73 156 83 127Z" fill="url(#lumiRim3D)" stroke="#fff" stroke-width="2"/>
      <path d="M237 127 C264 111 291 130 291 169 C291 207 272 229 239 218 C247 187 247 156 237 127Z" fill="url(#lumiRim3D)" stroke="#fff" stroke-width="2"/>
      <path d="M80 131 C56 120 37 139 37 169 C37 199 51 217 76 211 C70 181 71 153 80 131Z" fill="url(#lumiEarPink3D)"/>
      <path d="M240 131 C264 120 283 139 283 169 C283 199 269 217 244 211 C250 181 249 153 240 131Z" fill="url(#lumiEarBlue3D)"/>
      <path d="M46 165 Q58 151 74 153 M274 165 Q262 151 246 153" fill="none" stroke="#fff" stroke-width="2.2" opacity=".8"/>
    </g>

    <g class="lumi-core">
      <path class="lumi-egg-shell" d="M160 74 C96 74 55 115 55 180 C55 244 96 279 160 279 C224 279 265 244 265 180 C265 115 224 74 160 74Z" fill="url(#lumiBody3D)" stroke="url(#lumiShellRim3D)" stroke-width="5"/>
      <path d="M91 127 C101 94 127 80 157 78" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".68"/>
      <ellipse cx="112" cy="111" rx="16" ry="5.5" fill="#fff" opacity=".35" transform="rotate(-55 112 111)"/>

      <ellipse cx="160" cy="246" rx="52" ry="21" fill="url(#lumiBelly3D)"/>
      <ellipse cx="160" cy="245" rx="46" ry="17" fill="#fff" opacity=".09"/>

      <path class="lumi-descanso" d="M110 164Q128 181 145 166M175 166Q192 181 210 164M117 170L111 169M203 170L209 169" opacity="0" fill="none" stroke="#664577" stroke-width="3.5" stroke-linecap="round"/>
      <g class="lumi-eyes">
        <g class="lumi-eye-left">
          <ellipse cx="128" cy="166" rx="20" ry="25" fill="#fff"/>
          <ellipse cx="128" cy="166" rx="15.8" ry="21.2" fill="url(#lumiEye3D)"/>
          <ellipse cx="122.5" cy="157.5" rx="5.2" ry="6.7" fill="#fff"/>
          <circle cx="135" cy="175" r="2.9" fill="#fff" opacity=".98"/>
        </g>
        <g class="lumi-eye-right">
          <ellipse cx="192" cy="166" rx="20" ry="25" fill="#fff"/>
          <ellipse cx="192" cy="166" rx="15.8" ry="21.2" fill="url(#lumiEye3D)"/>
          <ellipse cx="186.5" cy="157.5" rx="5.2" ry="6.7" fill="#fff"/>
          <circle cx="199" cy="175" r="2.9" fill="#fff" opacity=".98"/>
        </g>
      </g>
      <ellipse cx="160" cy="197" rx="5.3" ry="3.8" fill="#e98ebc"/>
      <path class="lumi-mouth" d="M151 216 Q160 224 169 216" fill="none" stroke="#76518d" stroke-width="3.2" stroke-linecap="round"/>
      <g class="lumi-speaking-mouth" aria-hidden="true">
        <path class="lumi-mouth-lip" d="M145 216 C148 209 153.5 206.5 160 206.5 C166.5 206.5 172 209 175 216 C173 226.5 167.8 232.5 160 232.5 C152.2 232.5 147 226.5 145 216Z" fill="#806092"/>
        <path class="lumi-mouth-open" d="M148 216 C150.5 210.5 155 209 160 209 C165 209 169.5 210.5 172 216 C170.5 225 166.2 229.8 160 229.8 C153.8 229.8 149.5 225 148 216Z" fill="#3d254f"/>
        <path class="lumi-mouth-tongue" d="M151.5 223.2 C154.3 221.8 157.5 222.7 160 223.4 C162.5 222.7 165.7 221.8 168.5 223.2 C168 227.2 164.8 229.1 160 229.1 C155.2 229.1 152 227.2 151.5 223.2Z" fill="#f08fc4" stroke="#cf6fae" stroke-width=".7" stroke-linejoin="round"/>
        <path d="M155 224.2 Q160 225.1 165 224.2" fill="none" stroke="#ffd8ee" stroke-width=".9" stroke-linecap="round" opacity=".9"/>
      </g>
    </g>
  </svg>`;
    document.querySelectorAll('[data-lumi-3d]').forEach((mount) => {
        mount.innerHTML = art;
        mount.classList.add('lumi-mounted');
        // Hit area aproximada para a versão SVG, caso o WebGL/Three.js não esteja disponível.
        mount._lumiIsMouthDrop = (clientX, clientY) => {
            const rect = mount.getBoundingClientRect();
            if (!rect.width || !rect.height)
                return false;
            const x = (clientX - rect.left) / rect.width;
            const y = (clientY - rect.top) / rect.height;
            // Área um pouco mais generosa para o fallback vetorial, centrada na boca.
            return x >= .35 && x <= .65 && y >= .59 && y <= .79;
        };
        mount._lumiSetMouthHover = (active) => {
            mount._lumiMouthHovered = Boolean(active);
            const host = mount.closest('.lumi-wrap');
            host?.classList.toggle('feeding-hover', Boolean(active));
        };
        // Fala é um estado próprio: movimenta a boca em pequenas sílabas,
        // sem linguinha, mastigação ou animação corporal de alimentação.
        mount._lumiSetSpeaking = (active, key = '') => setMountSpeaking(mount, active, key);
        mount._lumiSetSpeechLevel = (level) => setMountSpeechLevel(mount, level);
        mount._lumiSetChewLevel = (level) => setMountChewLevel(mount, level);
        mount._lumiSetChewSignal = (active) => {
            mount._lumiChewSignalEnabled = Boolean(active);
        };
        // O mesmo encerramento do gesto quando o navegador só oferece SVG.
        if (mount.closest('#lumiHome')) {
            let pose = null;
            mount._lumiCancelarCarinho = () => {
                if (!pose) return;
                for (const a of pose) a.cancel();
                pose = null;
            };
            mount._lumiCarinho = done => {
                mount._lumiCancelarCarinho();
                const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;
                const duration = quiet ? 580 : 1950;
                const olhos = mount.querySelector('.lumi-eyes');
                const descanso = mount.querySelector('.lumi-descanso');
                const chave = quiet ? [0,.01,.95,1] : [0,.09,.82,1];
                const gesto = (el,op) => el.animate(chave.map((offset,i)=>({offset,opacity:op[i]})),{duration});
                const corpo = mount.animate(quiet ? [{rotate:'0deg'},{rotate:'0deg'}] :
                    [0,-10,-7,-10,0].map(deg=>({rotate:deg+'deg',easing:'ease-in-out'})),{duration});
                const grupo = pose = [corpo,gesto(olhos,[1,0,0,1]),gesto(descanso,[0,1,1,0])];
                corpo.onfinish = () => {
                    if(pose===grupo){
                        pose=null;
                        requestAnimationFrame(done);
                    }
                };
            };
        }
        // O botão Girar também funciona no fallback vetorial, caso o Three.js não carregue.
        mount._lumiSpin = (duration = 1350) => {
            const host = mount.closest('.lumi-wrap');
            if (!host)
                return false;
            host.classList.remove('spin-360');
            void host.offsetWidth;
            host.classList.add('spin-360');
            clearTimeout(mount._lumiSpinTimer);
            mount._lumiSpinTimer = setTimeout(() => host.classList.remove('spin-360'), duration);
            return true;
        };
        mount._lumiLaugh = (duration = 1650) => {
            const host = mount.closest('.lumi-wrap');
            if (!host)
                return false;
            host.classList.remove('laughing');
            void host.offsetWidth;
            host.classList.add('laughing');
            clearTimeout(mount._lumiLaughTimer);
            mount._lumiLaughTimer = setTimeout(() => host.classList.remove('laughing'), duration);
            return true;
        };
    });
    // Renderização 3D real com Three.js. O SVG acima permanece como fallback offline.
    async function startThreeMascot(THREE, mount) {
        if (!mount || mount.dataset.threeReady === '1')
            return;
        // O modelo 3D permanece interativo no celular, com resolução própria
        // e um nível de detalhe apropriado ao tamanho de cada mascote.

        try {
            const inRoom = Boolean(mount.closest('#lumiHome'));
            let touchedAt = -Infinity;
            const width = Math.max(48, mount.clientWidth || 280);
            const height = Math.max(48, mount.clientHeight || 280);
            const scene = new THREE.Scene();
            const quality=window.LTYVisualQuality;
            const mobile=quality.mobile(), isMobile=quality.lowPower();
            const small=Boolean(mount.closest('#lumiHelper'));
            const adaptation=quality.adaptive(30);
            const camera = new THREE.PerspectiveCamera(34, width / height, mobile ? .25 : .1, mobile ? 20 : 50);
            camera.position.set(0, 0, 5.8);
            const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: mobile || !isMobile, powerPreference: 'low-power' });
            // A mini Lumi tem poucos pixels CSS: pode ser renderizada em maior
            // densidade com pouco custo. A Lumi grande respeita um teto de pixels.
            const pixelRatio=(w,h)=>mobile
                ? quality.mascotRatio(w,h,window.devicePixelRatio||1,small,adaptation.factor,Boolean(navigator.connection?.saveData))
                : Math.min(window.devicePixelRatio || 1, isMobile ? Math.max(1,1.2*adaptation.factor) : 1.6);
            renderer.setPixelRatio(pixelRatio(width,height));
            renderer.setSize(width, height, false);
            renderer.outputColorSpace = THREE.SRGBColorSpace;
            renderer.toneMapping = THREE.ACESFilmicToneMapping;
            renderer.toneMappingExposure = inRoom ? 1.23 : 1.14;
            renderer.domElement.className = 'lumi-three-canvas';
            renderer.domElement.setAttribute('aria-label', 'Lumi, mascote 3D animada');
            // A alternativa vetorial permanece até o modelo estar preparado.
            scene.add(new THREE.HemisphereLight(0xfff7f4, 0xe1b8e3, 1.78));
            const key = new THREE.DirectionalLight(0xffffff, 2.15);
            key.position.set(-3, 4, 5);
            scene.add(key);
            const rim = new THREE.PointLight(0xb9dfff, 5.5, 8);
            rim.position.set(2, 0, -2);
            scene.add(rim);
            const pinkFill = new THREE.PointLight(0xffc8ed, 4.2, 7);
            pinkFill.position.set(-2, 1, 2);
            scene.add(pinkFill);
            // Luz refletida pelo tapete e uma borda quente vinda da janela.
            const bounce = new THREE.DirectionalLight(0xffdbbd, .64);
            bounce.position.set(.65,-2,2.3);
            const windowLight = new THREE.DirectionalLight(0xffecd3, 1.12);
            windowLight.position.set(3,2,-1.9);
            scene.add(bounce,windowLight);
            const mascot = new THREE.Group();
            scene.add(mascot);
            // Cores calibradas para reproduzir o acabamento lilás e o contorno da referência.
            const whiteMat = new THREE.MeshPhysicalMaterial({ color: 0xfffbff, roughness: .2, metalness: 0, clearcoat: 1, clearcoatRoughness: .1 });
            // Carcaça em perolado pervinca mais claro; apenas a tonalidade externa foi suavizada.
            const shellMat = new THREE.MeshPhysicalMaterial({
                color: 0xc4c5e8,
                roughness: .2,
                metalness: 0,
                clearcoat: 1,
                clearcoatRoughness: .1,
                emissive: 0x454575,
                emissiveIntensity: .045
            });
            const finPinkMat = new THREE.MeshPhysicalMaterial({ color: 0xff91d1, roughness: .22, clearcoat: 1, emissive: 0x75204e, emissiveIntensity: .07 });
            const blueMat = new THREE.MeshPhysicalMaterial({ color: 0x67d6f2, roughness: .24, clearcoat: 1, emissive: 0x1b5784, emissiveIntensity: .045 });
            const antennaPinkMat = new THREE.MeshPhysicalMaterial({ color: 0xff9edc, roughness: .2, clearcoat: 1, emissive: 0x75204e, emissiveIntensity: .065 });
            const antennaStemMat = new THREE.MeshPhysicalMaterial({ color: 0xa96ee0, roughness: .24, clearcoat: 1, clearcoatRoughness: .1 });
            const noseMat = new THREE.MeshPhysicalMaterial({ color: 0xe98ebc, roughness: .22, clearcoat: .8 });
            const irisMat = new THREE.MeshPhysicalMaterial({
                color: 0x28165f,
                roughness: .16,
                metalness: .02,
                clearcoat: 1,
                clearcoatRoughness: .08,
                emissive: 0x130b38,
                emissiveIntensity: .08
            });
            const glowMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
            const mouthMat = new THREE.MeshStandardMaterial({ color: 0x76518d, roughness: .38 });
            // Textura perolada da barriguinha: aplicada sobre uma malha que acompanha
            // exatamente a curvatura da carcaça, sem criar uma peça em relevo.
            const bellyCanvas = document.createElement('canvas');
            bellyCanvas.width = 256;
            bellyCanvas.height = 256;
            const bellyCtx = bellyCanvas.getContext('2d');
            const bellyGradient = bellyCtx.createRadialGradient(118, 104, 16, 128, 128, 126);
            bellyGradient.addColorStop(0, 'rgba(255,251,255,0.99)');
            bellyGradient.addColorStop(.62, 'rgba(250,246,255,0.98)');
            bellyGradient.addColorStop(.86, 'rgba(246,239,253,0.88)');
            bellyGradient.addColorStop(.97, 'rgba(239,229,250,0.48)');
            bellyGradient.addColorStop(1, 'rgba(239,229,250,0.04)');
            bellyCtx.fillStyle = bellyGradient;
            bellyCtx.fillRect(0, 0, 256, 256);
            const bellyTexture = new THREE.CanvasTexture(bellyCanvas);
            bellyTexture.colorSpace = THREE.SRGBColorSpace;
            bellyTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
            const bellyMat = new THREE.MeshPhysicalMaterial({
                map: bellyTexture,
                color: 0xffffff,
                roughness: .34,
                metalness: 0,
                transparent: true,
                opacity: 1,
                clearcoat: .7,
                depthWrite: false,
                side: THREE.DoubleSide
            });
            const bodyCanvas = document.createElement('canvas');
            bodyCanvas.width = 1024;
            bodyCanvas.height = 1024;
            const bodyCtx = bodyCanvas.getContext('2d');
            const bodyGradient = bodyCtx.createRadialGradient(256, 145, 22, 256, 300, 690);
            bodyGradient.addColorStop(0, '#e8cef9');
            bodyGradient.addColorStop(.22, '#d5b2f1');
            bodyGradient.addColorStop(.48, '#bd91e6');
            bodyGradient.addColorStop(.72, '#9668d0');
            bodyGradient.addColorStop(1, '#7348a8');
            bodyCtx.fillStyle = bodyGradient;
            bodyCtx.fillRect(0, 0, 1024, 1024);
            const bodyTexture = new THREE.CanvasTexture(bodyCanvas);
            bodyTexture.colorSpace = THREE.SRGBColorSpace;
            bodyTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
            const bodyMat = new THREE.MeshPhysicalMaterial({
                color: 0xffffff,
                map: bodyTexture,
                roughness: .24,
                metalness: .015,
                clearcoat: 1,
                clearcoatRoughness: .1,
                emissive: 0x3a175f,
                emissiveIntensity: .06
            });
            const sphere = new THREE.SphereGeometry(1, 64, 48);
            function ball(parent, material, position, scale, geometry = sphere) {
                const mesh = new THREE.Mesh(geometry, material);
                mesh.position.set(...position);
                mesh.scale.set(...scale);
                parent.add(mesh);
                return mesh;
            }
            // Rabinho traseiro curto e curvado, com ponta perolada. Ele fica atrás da carcaça
            // para só aparecer quando a pessoa gira a Lumi para os lados ou para trás.
            const tailMat = new THREE.MeshPhysicalMaterial({
                color: 0xb9a9e7,
                roughness: .22,
                metalness: .015,
                clearcoat: 1,
                clearcoatRoughness: .12,
                emissive: 0x35234f,
                emissiveIntensity: .035
            });
            const tailTipMat = new THREE.MeshPhysicalMaterial({
                color: 0xd9c9f3,
                roughness: .19,
                metalness: 0,
                clearcoat: 1,
                clearcoatRoughness: .08
            });
            const tailGroup = new THREE.Group();
            tailGroup.position.set(.25, -.42, -.49);
            mascot.add(tailGroup);
            const tailCurve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(.16, -.11, -.27),
                new THREE.Vector3(.38, -.04, -.49),
                new THREE.Vector3(.47, .19, -.59),
                new THREE.Vector3(.40, .38, -.61)
            ]);
            tailGroup.add(new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 40, .058, 14, false), tailMat));
            ball(tailGroup, tailTipMat, [.40, .38, -.61], [.105, .125, .105]);
            ball(tailGroup, glowMat, [.37, .425, -.70], [.026, .031, .012]);
            // A Lumi é um único volume oval, quase circular: sem uma segunda cabeça ou tronco.
            // A esfera externa cria a carcaça perolada que contorna o rosto.
            ball(mascot, shellMat, [0, -.005, -.025], [1.035, 1.035, .565]);
            const body = ball(mascot, bodyMat, [0, 0, .005], [1.0, 1.0, .55]);
            // Aletas rosa e azul ficam parcialmente escondidas atrás da bola principal.
            for (const side of [-1, 1]) {
                const x = side * .99;
                ball(mascot, whiteMat, [x, 0, -.045], [.205, .415, .155]);
                const fin = ball(mascot, side < 0 ? finPinkMat : blueMat, [x, 0, .005], [.176, .385, .135]);
                fin.rotation.z = side < 0 ? -.08 : .08;
            }
            // Barriguinha como acabamento pintado/perolado sobre a própria carcaça.
            // Cada vértice acompanha a equação da elipsoide principal; assim ela não
            // fica saltada nem aparece como uma peça separada quando a Lumi gira de lado.
            function addIntegratedBelly(parent) {
                const rings = 18, segments = 72;
                const centerX = 0, centerY = -.59, radiusX = .49, radiusY = .205;
                const bodyCenterZ = .005, bodyDepth = .55, surfaceOffset = .0014;
                const positions = [], uvs = [], indices = [];
                for (let ring = 0; ring <= rings; ring++) {
                    const r = ring / rings;
                    for (let segment = 0; segment <= segments; segment++) {
                        const angle = segment / segments * Math.PI * 2;
                        const nx = Math.cos(angle) * r;
                        const ny = Math.sin(angle) * r;
                        const x = centerX + radiusX * nx;
                        const y = centerY + radiusY * ny;
                        const inside = Math.max(.001, 1 - x * x - y * y);
                        const z = bodyCenterZ + bodyDepth * Math.sqrt(inside) + surfaceOffset;
                        positions.push(x, y, z);
                        uvs.push(.5 + nx * .5, .5 + ny * .5);
                    }
                }
                for (let ring = 0; ring < rings; ring++) {
                    for (let segment = 0; segment < segments; segment++) {
                        const a = ring * (segments + 1) + segment;
                        const b = (ring + 1) * (segments + 1) + segment;
                        const c = b + 1;
                        const d = a + 1;
                        indices.push(a, b, c, a, c, d);
                    }
                }
                const geometry = new THREE.BufferGeometry();
                geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
                geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
                geometry.setIndex(indices);
                geometry.computeVertexNormals();
                const patch = new THREE.Mesh(geometry, bellyMat);
                patch.renderOrder = 2;
                parent.add(patch);
                return patch;
            }
            addIntegratedBelly(mascot);
            // Olhos ovais com aro branco, íris violeta e dois reflexos.
            const eyes = [];
            for (const x of [-.30, .30]) {
                ball(mascot, whiteMat, [x, .15, .515], [.19, .235, .062]);
                const iris = ball(mascot, irisMat, [x, .15, .568], [.151, .194, .055]);
                ball(mascot, glowMat, [x - .047, .224, .619], [.047, .064, .014]);
                ball(mascot, glowMat, [x + .058, .086, .619], [.026, .031, .012]);
                iris.userData.lumiBaseX = x;
                iris.userData.lumiBaseY = .15;
                eyes.push(iris);
            }
            ball(mascot, noseMat, [0, -.17, .548], [.044, .031, .022]);
            const mouthCenterY = -.315;
            const faceSurfaceZ = (x, y) => .005 + .55 * Math.sqrt(Math.max(.001, 1 - x * x - y * y));
            const smilePoints = [
                [-.082, -.292], [-.052, -.322], [0, -.339], [.052, -.322], [.082, -.292]
            ].map(([x, y]) => new THREE.Vector3(x, y, faceSurfaceZ(x, y) + .009));
            const closedSmile = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(smilePoints), 28, .0105, 8, false), new THREE.MeshStandardMaterial({ color: 0x76518d, roughness: .42 }));
            mascot.add(closedSmile);
            // A boca aberta agora é um sorriso recortado, assentado na superfície do
            // rostinho (não uma esfera achatada flutuando à frente da Lumi).
            const mouthRig = new THREE.Group();
            mouthRig.position.set(0, mouthCenterY, 0);
            mascot.add(mouthRig);
            function makeMouthShape(width, top, bottom) {
                const shape = new THREE.Shape();
                shape.moveTo(-width, .004);
                shape.bezierCurveTo(-width * .82, top * .78, -width * .28, top, 0, top);
                shape.bezierCurveTo(width * .28, top, width * .82, top * .78, width, .004);
                shape.bezierCurveTo(width * .92, bottom * .55, width * .48, bottom, 0, bottom);
                shape.bezierCurveTo(-width * .48, bottom, -width * .92, bottom * .55, -width, .004);
                shape.closePath();
                return shape;
            }
            function mouthFaceMesh(shape, material, zLift, order) {
                const geometry = new THREE.ShapeGeometry(shape, 32);
                const vertices = geometry.attributes.position;
                for (let i = 0; i < vertices.count; i++) {
                    const x = vertices.getX(i);
                    const localY = vertices.getY(i);
                    const faceY = mouthCenterY + localY;
                    vertices.setZ(i, faceSurfaceZ(x, faceY) + zLift);
                }
                geometry.computeVertexNormals();
                const mesh = new THREE.Mesh(geometry, material);
                mesh.renderOrder = order;
                mouthRig.add(mesh);
                return mesh;
            }
            const lipMat = new THREE.MeshPhysicalMaterial({ color: 0x89699b, roughness: .34, clearcoat: .38 });
            const cavityMat = new THREE.MeshBasicMaterial({ color: 0x382047 });
            const tongueMat = new THREE.MeshPhysicalMaterial({ color: 0xf08fc4, roughness: .27, clearcoat: .72, clearcoatRoughness: .2 });
            const tongueGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd5eb });
            const openMouth = mouthFaceMesh(makeMouthShape(.119, .047, -.064), lipMat, .010, 8);
            mouthFaceMesh(makeMouthShape(.108, .039, -.056), cavityMat, .013, 9);
            // A linguinha é um pequeno crescente na parte inferior da cavidade —
            // aparece como parte do sorriso, nunca como uma bolinha no centro.
            const tongueShape = new THREE.Shape();
            tongueShape.moveTo(-.060, -.030);
            tongueShape.bezierCurveTo(-.040, -.022, -.020, -.025, 0, -.030);
            tongueShape.bezierCurveTo(.020, -.025, .040, -.022, .060, -.030);
            tongueShape.bezierCurveTo(.057, -.047, .036, -.058, 0, -.059);
            tongueShape.bezierCurveTo(-.036, -.058, -.057, -.047, -.060, -.030);
            tongueShape.closePath();
            const tongue = mouthFaceMesh(tongueShape, tongueMat, .018, 10);
            const tongueLine = new THREE.CatmullRomCurve3([
                new THREE.Vector3(-.037, -.034, faceSurfaceZ(-.037, mouthCenterY - .034) + .021),
                new THREE.Vector3(0, -.035, faceSurfaceZ(0, mouthCenterY - .035) + .021),
                new THREE.Vector3(.037, -.034, faceSurfaceZ(.037, mouthCenterY - .034) + .021)
            ]);
            const tongueHighlight = new THREE.Mesh(new THREE.TubeGeometry(tongueLine, 12, .0022, 6, false), tongueGlowMat);
            tongueHighlight.renderOrder = 11;
            mouthRig.add(tongueHighlight);
            mouthRig.visible = false;
            tongue.visible = false;
            tongueHighlight.visible = false;
            // Área invisível de recepção: a comida só é aceita quando chega perto da boca visível.
            const mouthHitMat = new THREE.MeshBasicMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0,
                colorWrite: false,
                depthWrite: false,
                side: THREE.DoubleSide
            });
            const mouthHitArea = ball(mascot, mouthHitMat, [0, -.347, .595], [.17, .12, .065]);
            // Antenas montadas em pivôs para balançarem suavemente sem perder o formato original.
            const antennaPivots = [];
            for (const side of [-1, 1]) {
                const pivot = new THREE.Group();
                pivot.position.set(side * .27, .91, -.01);
                mascot.add(pivot);
                const curve = new THREE.CatmullRomCurve3([
                    new THREE.Vector3(0, 0, 0),
                    new THREE.Vector3(side * .04, .22, .01),
                    new THREE.Vector3(side * .22, .43, .01),
                    new THREE.Vector3(side * .26, .62, .02)
                ]);
                pivot.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 36, .037, 12, false), antennaStemMat));
                ball(pivot, whiteMat, [side * .26, .63, .025], [.132, .132, .09]);
                ball(pivot, antennaPinkMat, [side * .26, .63, .105], [.094, .094, .045]);
                ball(pivot, glowMat, [side * .233, .665, .145], [.022, .022, .012]);
                antennaPivots.push({ pivot, side });
            }
            const shadow = new THREE.Mesh(new THREE.CircleGeometry(.62, 64), new THREE.MeshBasicMaterial({ color: 0x39205e, transparent: true, opacity: .15 }));
            shadow.rotation.x = -Math.PI / 2;
            shadow.position.set(0, -1.105, -.25);
            shadow.scale.set(1.2, .25, 1);
            scene.add(shadow);
            const resize = () => {
                // A área de desenho inclui as pontas das asas durante o giro.
                const base = mount.clientHeight;
                if (!base) return;
                const sceneBox = mount.closest('.wonder-scene');
                const available = sceneBox ? sceneBox.clientWidth : window.innerWidth;
                const size = Math.min(base * 1.10, available / 1.34);
                const w = Math.ceil(size * 1.55);
                const h = Math.ceil(size * 1.28);
                renderer.domElement.style.setProperty('width', w + 'px', 'important');
                renderer.domElement.style.setProperty('height', h + 'px', 'important');
                camera.zoom = size / h;
                camera.aspect = w / h;
                camera.updateProjectionMatrix();
                const ratio=pixelRatio(w,h);
                if(renderer.getPixelRatio()!==ratio)renderer.setPixelRatio(ratio);
                renderer.setSize(w, h, false);
            };
            const resizeObserver = new ResizeObserver(() => {
                resize();
                scheduleFrame();
            });
            resizeObserver.observe(mount);
            const sceneBox = mount.closest('.wonder-scene');
            if (sceneBox) resizeObserver.observe(sceneBox);
            // Detecta a aproximação pela posição projetada da boca no ecrã.
            // Em vez de depender de um raycast exato (que pode falhar por causa das
            // outras camadas do rosto), calcula uma área tátil generosa e acompanha
            // corretamente a rotação atual da mascote.
            const mouthWorld = new THREE.Vector3();
            const mouthScreen = new THREE.Vector3();
            const mouthEdgeX = new THREE.Vector3();
            const mouthEdgeY = new THREE.Vector3();
            const faceNormal = new THREE.Vector3();
            const towardCamera = new THREE.Vector3();
            const cameraWorld = new THREE.Vector3();
            mount._lumiIsMouthDrop = (clientX, clientY) => {
                const rect = renderer.domElement.getBoundingClientRect();
                if (!rect.width || !rect.height || clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom)
                    return false;
                camera.updateMatrixWorld(true);
                mascot.updateMatrixWorld(true);
                mouthHitArea.updateMatrixWorld(true);
                mouthHitArea.getWorldPosition(mouthWorld);
                camera.getWorldPosition(cameraWorld);
                towardCamera.copy(cameraWorld).sub(mouthWorld).normalize();
                faceNormal.set(0, 0, 1).transformDirection(mascot.matrixWorld);
                // Não aceitar comida quando a boca estiver virada para o lado oposto.
                if (faceNormal.dot(towardCamera) < .12)
                    return false;
                mouthScreen.copy(mouthWorld).project(camera);
                if (mouthScreen.z < -1 || mouthScreen.z > 1)
                    return false;
                const centerX = rect.left + (mouthScreen.x + 1) * .5 * rect.width;
                const centerY = rect.top + (1 - mouthScreen.y) * .5 * rect.height;
                mouthEdgeX.set(1, 0, 0);
                mouthHitArea.localToWorld(mouthEdgeX).project(camera);
                mouthEdgeY.set(0, 1, 0);
                mouthHitArea.localToWorld(mouthEdgeY).project(camera);
                const radiusX = Math.max(24, Math.abs(mouthEdgeX.x - mouthScreen.x) * rect.width * .5 * 1.7 + 10);
                const radiusY = Math.max(22, Math.abs(mouthEdgeY.y - mouthScreen.y) * rect.height * .5 * 1.9 + 10);
                return Math.abs(clientX - centerX) <= radiusX && Math.abs(clientY - centerY) <= radiusY;
            };
            // Rotação livre por arraste: mouse no computador e toque no celular.
            let userRotationX = 0;
            let userRotationY = 0;
            let spinStartedAt = 0;
            let spinDuration = 1350;
            mount._lumiSpin = (duration = 1350) => {
                scheduleFrame();
                spinStartedAt = performance.now();
                spinDuration = Math.max(450, Number(duration) || 1350);
                return true;
            };
            let dragState = null;
            let suppressClickUntil = 0;
            const dragSurface = renderer.domElement;
            const interactionController = new AbortController();
            const interactionOptions = { signal: interactionController.signal };
            dragSurface.style.touchAction = 'none';
            dragSurface.style.cursor = 'grab';
            // A orientação de interação fica visível no menu; não usamos tooltip nativo.
            dragSurface.removeAttribute('title');
            const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
            dragSurface.addEventListener('pointerdown', (event) => {
                if (event.pointerType === 'mouse' && event.button !== 0)
                    return;
                if (inRoom) touchedAt = performance.now();
                dragState = {
                    id: event.pointerId,
                    x: event.clientX,
                    y: event.clientY,
                    rotationX: userRotationX,
                    rotationY: userRotationY,
                    moved: false
                };
                try {
                    dragSurface.setPointerCapture(event.pointerId);
                }
                catch (_) { }
                dragSurface.style.cursor = 'grabbing';
                mount.classList.add('lumi-dragging');
                event.preventDefault();
            }, interactionOptions);
            dragSurface.addEventListener('pointermove', (event) => {
                if (!dragState || event.pointerId !== dragState.id)
                    return;
                const dx = event.clientX - dragState.x;
                const dy = event.clientY - dragState.y;
                if (Math.abs(dx) + Math.abs(dy) > 4)
                    dragState.moved = true;
                scheduleFrame();
                userRotationY = dragState.rotationY + dx * .010;
                userRotationX = clamp(dragState.rotationX + dy * .009, -1.48, 1.48);
                event.preventDefault();
            }, interactionOptions);
            const finishDrag = (event) => {
                if (!dragState || (event && event.pointerId !== dragState.id))
                    return;
                if (dragState.moved)
                    suppressClickUntil = performance.now() + 450;
                try {
                    if (dragSurface.hasPointerCapture(dragState.id))
                        dragSurface.releasePointerCapture(dragState.id);
                }
                catch (_) { }
                dragState = null;
                dragSurface.style.cursor = 'grab';
                mount.classList.remove('lumi-dragging');
            };
            dragSurface.addEventListener('pointerup', finishDrag, interactionOptions);
            dragSurface.addEventListener('pointercancel', finishDrag, interactionOptions);
            dragSurface.addEventListener('lostpointercapture', finishDrag, interactionOptions);
            // Um arraste não deve disparar o clique do botão que contém a mascote.
            mount.addEventListener('click', (event) => {
                if (performance.now() < suppressClickUntil) {
                    event.preventDefault();
                    event.stopPropagation();
                    suppressClickUntil = 0;
                }
            }, { capture: true, signal: interactionController.signal });
            let frame = 0, blinkUntil = 0, nextBlink = performance.now() + 2600;
            let pageVisible = !document.hidden;
            let isOnScreen = true;
            let lastRenderedAt = 0;

            const frameInterval = isMobile ? 1000 / 30 - 1.5 : inRoom ? 1000 / 60 - 1.5 : 1000 / 50 - 1.5;
            const stageVisible = () => inRoom
                ? document.body.matches('.universe-entered:not(.farewell-active,.recipient-reader-active,.recipient-invite-active,.printing-letter)') && document.getElementById('view-home').classList.contains('active')
                : mount.closest('#farewellScreen') ? document.body.classList.contains('farewell-active')
                : document.getElementById('view-atelier').classList.contains('active');
            const scheduleFrame = () => {
                if (!frame && pageVisible && isOnScreen && stageVisible())
                    frame = requestAnimationFrame(animate);
            };
            const pauseFrame = () => {
                if (frame)
                    cancelAnimationFrame(frame);
                frame = 0;
                lastRenderedAt=0;
                adaptation.reset();
            };
            const visibilityObserver = 'IntersectionObserver' in window
                ? new IntersectionObserver((entries) => {
                    isOnScreen = Boolean(entries[0]?.isIntersecting);
                    if (isOnScreen)
                        scheduleFrame();
                    else
                        pauseFrame();
                }, { rootMargin: '0px' })
                : null;
            visibilityObserver?.observe(mount);
            const stageObserver = new MutationObserver(() => stageVisible() ? scheduleFrame() : pauseFrame());
            for (const el of [document.body, document.getElementById('view-atelier'), document.getElementById('view-home')]) {
                stageObserver.observe(el, {attributes:true,attributeFilter:['class']});
            }
            const onDocumentVisibility = () => {
                pageVisible = !document.hidden;
                if (pageVisible)
                    scheduleFrame();
                else
                    pauseFrame();
            };
            document.addEventListener('visibilitychange', onDocumentVisibility);
            // Aproximação da comida e alimentação são estados separados:
            // ao chegar perto, a boca apenas fica levemente aberta; a mastigação
            // só começa depois que a comida é efetivamente entregue.
            let mouthOpenAmount = 0, eatingStartedAt = 0, wasEating = false, feedUntil = Number(mount._lumiFeedUntil) || 0;
            // Preserve a referência temporal caso a pessoa abra um diálogo antes de o Three.js terminar de carregar.
            let speakingStartedAt = mount._lumiSpeaking ? performance.now() : 0;
            let laughingUntil = 0;
            // Risada curta depois da piada: movimento corporal e boca próprios.
            mount._lumiLaugh = (duration = 1650) => {
                const host = mount.closest('.lumi-wrap');
                scheduleFrame();
                laughingUntil = performance.now() + Math.max(700, Number(duration) || 1650);
                host?.classList.remove('laughing');
                if (host) {
                    void host.offsetWidth;
                    host.classList.add('laughing');
                }
                clearTimeout(mount._lumiLaughTimer);
                mount._lumiLaughTimer = setTimeout(() => host?.classList.remove('laughing'), duration);
                return true;
            };
            // Canal independente para diálogo falado pela Lumi da página inicial.
            mount._lumiSetSpeaking = (active, key = '') => {
                scheduleFrame();
                if (active)
                    speakingStartedAt = performance.now();
                return setMountSpeaking(mount, active, key);
            };
            mount._lumiSetSpeechLevel = (level) => setMountSpeechLevel(mount, level);
            mount._lumiSetChewLevel = (level) => setMountChewLevel(mount, level);
            mount._lumiSetChewSignal = (active) => {
                mount._lumiChewSignalEnabled = Boolean(active);
            };
            // API direta para o ateliê iniciar a animação sem depender apenas de classes CSS.
            mount._lumiSetMouthHover = (active) => {
                scheduleFrame();
                mount._lumiMouthHovered = Boolean(active);
                mount.closest('.lumi-wrap')?.classList.toggle('feeding-hover', Boolean(active));
            };
            mount._lumiFeed = (duration = 1650) => {
                const now = performance.now();
                scheduleFrame();
                eatingStartedAt = now;
                wasEating = false;
                feedUntil = Math.max(feedUntil, now + duration);
                mount._lumiFeedUntil = feedUntil;
                return true;
            };
            const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
            motionPreference.addEventListener('change', scheduleFrame, interactionOptions);
            // Troca só a aparência: o grupo "mascot" continua recebendo pulos, giro, risada e arrasto.
            // Mede a Lumi original para a nova ter a mesma altura e o mesmo centro.
            const medir = (obj) => {
                obj.updateWorldMatrix(true, true);
                const c = new THREE.Box3();
                obj.traverse((o) => { if (o.isMesh && o.visible) c.expandByObject(o); });
                return c;
            };
            const antiga = medir(mascot);
            mascot.children.forEach((c) => { c.visible = false; });
            const nova = window.criarLumi(THREE,inRoom,mobile);
            const caixa = medir(nova.root);
            const escala = antiga.getSize(new THREE.Vector3()).y / caixa.getSize(new THREE.Vector3()).y;
            nova.root.scale.multiplyScalar(escala);
            nova.root.position.multiplyScalar(escala);
            nova.root.position.add(antiga.getCenter(new THREE.Vector3())
                .sub(caixa.getCenter(new THREE.Vector3()).multiplyScalar(escala)));
            mascot.add(nova.root);
            nova.mouth.visible = false;
            // Reutiliza a geometria e os estados originais da boca no novo rosto.
            const bocaY = -.20;
            const fatorBoca = 1.45;
            const bocaZ = (x,y) => .78 * Math.sqrt(Math.max(.01,1-(x/1.04)**2-(y/1.13)**2));
            function adaptarBoca(obj, deslocamentoY) {
                obj.traverse(o => {
                    if (!o.isMesh) return;
                    const g = o.geometry.clone(), v = g.attributes.position;
                    for (let i=0;i<v.count;i++) {
                        const x=v.getX(i), y=v.getY(i)+deslocamentoY;
                        const nx=x*fatorBoca, ny=bocaY+(y-mouthCenterY)*fatorBoca;
                        v.setXYZ(i,nx,ny-bocaY,bocaZ(nx,ny)-bocaZ(0,bocaY)+(v.getZ(i)-faceSurfaceZ(x,y))*fatorBoca+.025);
                    }
                    g.computeVertexNormals(); g.computeBoundingSphere(); o.geometry=g;
                });
                nova.root.add(obj); obj.position.set(0,bocaY,bocaZ(0,bocaY));
            }
            adaptarBoca(closedSmile,0);
            adaptarBoca(mouthRig,mouthCenterY);
            if(inRoom || mobile) {
                // A malha anterior já foi medida. O rig ativo conserva olhos,
                // boca e controles, sem percorrer a antiga geometria invisível.
                for (const child of [...mascot.children]) if (child!==nova.root) mascot.remove(child);
                nova.root.add(mouthHitArea);
                mouthHitArea.position.set(0,bocaY,bocaZ(0,bocaY));
            }
            // Um gesto curto, com acomodação e retorno. A confirmação de
            // término sai do quadro que já desenhou os olhos reabertos.
            let pet=null;
            if(inRoom){
                mount._lumiCarinho = (done) => {
                    feedUntil=laughingUntil=spinStartedAt=0;
                    mount._lumiFeedUntil=0;
                    pet={start:performance.now(),done};
                    scheduleFrame();
                };
                mount._lumiCancelarCarinho=()=>{pet=null;scheduleFrame();};
            }
            const olhos = nova.eyes.map((e) => e.position.clone());
            function animate(now) {
                frame = 0;
                if (!pageVisible || !isOnScreen || !stageVisible())
                    return;
                if (now - lastRenderedAt < frameInterval) {
                    scheduleFrame();
                    return;
                }
                // Reduz gradualmente a resolução apenas quando a cadência
                // permanece baixa. O tamanho e o modelo não são alterados.
                if((mobile || (inRoom&&isMobile)) && lastRenderedAt && adaptation.sample(now-lastRenderedAt))resize();
                lastRenderedAt = now;
                const reduced = motionPreference.matches;
                const t = now / 1000;
                const parent = mount.closest('.lumi-wrap,.lumi-helper');
                const homeParent = mount.closest('.lumi-wrap');
                const happy = parent?.classList.contains('lumi-happy') || homeParent?.classList.contains('happy');
                const curious = parent?.classList.contains('lumi-curious');
                const mouthApproach = Boolean(homeParent?.classList.contains('feeding-hover') || mount._lumiMouthHovered);
                const eating = Boolean(homeParent?.classList.contains('feeding') || parent?.classList.contains('feeding') || now < feedUntil);
                const speaking = Boolean(mount._lumiSpeaking) && !mouthApproach && !eating;
                const laughing = now < laughingUntil && !speaking && !eating && !mouthApproach;
                const feeding = mouthApproach || eating;
                if (eating && !wasEating)
                    eatingStartedAt = now;
                wasEating = eating;
                const speechLevel = speaking ? Math.max(0, Math.min(1, Number(mount._lumiSpeechLevel) || 0)) : 0;
                const speechElapsed = speaking ? Math.max(0, (now - (mount._lumiSpeechStartedAt || speakingStartedAt)) / 1000) : 0;
                const gesture = speechGestureProfiles[mount._lumiSpeechGestureKey] || speechGestureProfiles.warm;
                const gesturePhase = speechElapsed + gesture.phase;
                const gestureWeight = speaking && !reduced ? (.28 + speechLevel * .72) : 0;
                const speechBob = speaking && !reduced ? Math.sin(gesturePhase * 2.0) * gesture.bob * gestureWeight : 0;
                const speechTilt = speaking && !reduced ? Math.sin(gesturePhase * .92) * gesture.tilt + Math.max(0, speechLevel - .68) * gesture.tilt * .22 : 0;
                mascot.position.y = reduced ? 0 : Math.sin(t * 1.55) * .035 + (happy ? Math.abs(Math.sin(t * 9)) * .10 : 0) + (laughing ? Math.abs(Math.sin(t * 15)) * .075 : 0) + speechBob;
                mascot.rotation.z = reduced ? 0 : (laughing ? Math.sin(t * 14) * .045 : (curious ? Math.sin(t * 3) * .08 : Math.sin(t * .8) * .012)) + speechTilt;
                mascot.rotation.x = userRotationX + (reduced ? 0 : Math.sin(t * .55) * .008);
                let spinOffset = 0;
                if (spinStartedAt) {
                    const spinProgress = Math.max(0, Math.min(1, (now - spinStartedAt) / spinDuration));
                    spinOffset = Math.PI * 2 * spinProgress;
                    if (spinProgress >= 1) {
                        spinStartedAt = 0;
                        spinOffset = 0;
                    }
                }
                mascot.rotation.y = userRotationY + spinOffset + (reduced ? 0 : Math.sin(t * .7) * .025);
                if (!reduced) {
                    const excitement = feeding ? 1.55 : (happy ? 1.25 : 1);
                    tailGroup.rotation.y = Math.sin(t * 2.1) * .105 * excitement;
                    tailGroup.rotation.z = Math.sin(t * 2.5) * .052 * excitement;
                    tailGroup.rotation.x = Math.sin(t * 1.35) * .035;
                    if (speaking) {
                        tailGroup.rotation.y += Math.sin(gesturePhase * 1.18) * gesture.tail * gestureWeight;
                        tailGroup.rotation.z += Math.sin(gesturePhase * .82 + 1.1) * gesture.tail * .72 * gestureWeight;
                    }
                    antennaPivots.forEach(({ pivot, side }, index) => {
                        const phase = index ? Math.PI * .72 : 0;
                        const sway = Math.sin(t * 1.7 + phase) * .032 * excitement;
                        const speechAntenna = speaking ? Math.sin(gesturePhase * 1.42 + phase) * gesture.antenna * gestureWeight : 0;
                        const emphasisTwitch = speaking ? Math.max(0, speechLevel - .72) * side * .018 : 0;
                        pivot.rotation.z = sway + (curious ? side * .035 : 0) + speechAntenna + emphasisTwitch;
                        pivot.rotation.x = Math.sin(t * 1.25 + phase) * .014 + (speaking ? Math.sin(gesturePhase * .9 + phase) * .009 * gestureWeight : 0);
                    });
                }
                // A boca usa o envelope de energia extraído do MP3 real (a cada 30 ms).
                // Assim, ela abre nas sílabas audíveis e volta ao sorriso nas pausas.
                const chewLevel = eating ? Math.max(0, Math.min(1, Number(mount._lumiChewLevel) || 0)) : 0;
                const chewTarget = eating
                    ? (mount._lumiChewSignalEnabled ? .13 + Math.pow(chewLevel, .82) * .65
                        : .16 + (reduced ? .40 : (0.5 + 0.5 * Math.sin((now - eatingStartedAt) / 1000 * 11.5 + Math.sin(t * 1.3) * .35)) * .48))
                    : 0;
                const speechTarget = speaking ? Math.pow(Math.max(0, Math.min(1, (speechLevel - .025) / .93)), .82) * .78 : 0;
                const laughPulse = laughing && !reduced ? .36 + (0.5 + 0.5 * Math.sin(t * 15.8)) * .48 : 0;
                const mouthTarget = mouthApproach ? .88 : (eating ? chewTarget : (speaking ? speechTarget : (laughing ? laughPulse : 0)));
                const mouthAttack = mouthTarget > mouthOpenAmount ? .055 : .105;
                const mouthDelta = Math.min(.05, Math.max(.008, (now - (mount._lumiLastFrameAt || now - 16)) / 1000));
                mount._lumiLastFrameAt = now;
                const mouthEase = reduced ? 1 : 1 - Math.exp(-mouthDelta / mouthAttack);
                mouthOpenAmount += (mouthTarget - mouthOpenAmount) * mouthEase;
                const opening = Math.max(0, Math.min(1, mouthOpenAmount));
                const showOpenMouth = opening > .095 && (speaking || laughing || eating || mouthApproach);
                closedSmile.visible = !showOpenMouth;
                mouthRig.visible = showOpenMouth;
                // Mantém a geometria, o contorno, a língua e os materiais originais; só
                // a escala vertical já existente responde ao movimento real do áudio.
                const laughWiggle = laughing && !reduced ? Math.sin(t * 15.8) * .025 : 0;
                mouthRig.scale.set(1 + laughWiggle, .62 + opening * .46, 1);
                // Durante a mastigação, a língua permanece visível sempre que a cavidade
                // da boca está visível. O pequeno nível mínimo do envelope evita que ela
                // pisque/suma entre os picos naturais do áudio, sem alterar sua geometria.
                const showTongue = ((speaking || laughing) && opening > .25)
                    || (eating && opening > .095)
                    || (mouthApproach && opening > .52);
                tongue.visible = showTongue;
                tongueHighlight.visible = showTongue;
                if (reduced) {
                    blinkUntil = 0;
                    shadow.scale.x=1.20;
                    antennaPivots.forEach(({pivot})=>pivot.rotation.set(0,0,0));
                }
                if (!reduced && now > nextBlink) {
                    blinkUntil = now + 145;
                    nextBlink = now + 2600 + Math.random() * 2400;
                }
                const blink = now < blinkUntil ? .08 : 1;
                eyes.forEach((eye, index) => {
                    eye.scale.y = .194 * blink;
                    const side = index === 0 ? -1 : 1;
                    const gazeX = speaking ? Math.sin(gesturePhase * .72 + gesture.phase) * gesture.gazeX : 0;
                    const gazeY = speaking ? Math.sin(gesturePhase * .58 + gesture.phase) * gesture.gazeY : 0;
                    eye.position.x = eye.userData.lumiBaseX + gazeX;
                    eye.position.y = eye.userData.lumiBaseY + gazeY;
                });
                // Aparência nova: copia para ela os movimentos calculados pela Lumi original.
                const elapsed = (now-touchedAt)/1000;
                const touch = elapsed<1.05 ? Math.sin(9*elapsed)*Math.exp(-3.6*elapsed)*1.8 : 0;
                nova.tick(t, reduced, touch);
                nova.eyes.forEach((e, i) => {
                    const o = eyes[i];
                    e.scale.y = .86 * (o.scale.y / .194);
                    e.position.x = olhos[i].x + (o.position.x - o.userData.lumiBaseX);
                    e.position.y = olhos[i].y + (o.position.y - o.userData.lumiBaseY);
                });
                nova.antennae.forEach((a, i) => { a.rotation.z = antennaPivots[i].pivot.rotation.z; a.rotation.x = antennaPivots[i].pivot.rotation.x; });
                if (inRoom && !reduced) {
                    shadow.scale.x = 1.20 - .45*(nova.root.position.y + mascot.position.y);
                    nova.antennae.forEach((a,i)=>{ a.rotation.z += (i?1:-1)*touch*.08; });
                }

                const age=pet?Math.max(0,(now-pet.start)*.001):0;
                const progress=(a,b)=>{const k=Math.min(1,Math.max(0,(age-a)/(b-a)));return k*k*(3-2*k);};
                const end=reduced ? .58 : 1.95;
                const settle=!pet?0:reduced?Number(age<end):progress(0,.27)*(1-progress(1.44,end));
                const closed=!pet?0:reduced?settle:progress(.025,.19)*(1-progress(1.51,1.81));
                if(pet){
                    if(age>1.45){blinkUntil=0;nextBlink=now+2200;for(const eye of nova.eyes)eye.scale.y=.86;}
                    if(!reduced){
                        const wave=Math.sin(age*3.6-.82);
                        mascot.rotation.x+=settle*(.11+.043*wave);
                        mascot.rotation.y+=settle*.115;
                        mascot.rotation.z-=settle*(.159+.056*wave);
                        mascot.position.y-=settle*.069;
                        nova.antennae.forEach((a,i)=>{a.rotation.z+=settle*((i?-.056:.081)+.034*wave);});
                    }
                }
                nova.carinho(settle,closed);
                nova.updateWingFaces(camera);
                renderer.render(scene, camera);
                if(pet&&age>=end){
                    const done=pet.done;
                    pet=null;
                    requestAnimationFrame(done);
                }
                // Em movimento reduzido, só redesenha para uma ação solicitada.
                if (pet || !inRoom || !reduced || speaking || eating || spinStartedAt || laughing) scheduleFrame();
            }
            mount.replaceChildren(renderer.domElement);
            resize();
            mount.dataset.threeReady = '1';
            scheduleFrame();
            mount._lumiThreeCleanup = () => {
                pauseFrame();
                resizeObserver.disconnect();
                visibilityObserver?.disconnect();
                stageObserver.disconnect();
                document.removeEventListener('visibilitychange', onDocumentVisibility);
                renderer.dispose();
                interactionController.abort();
            };
        }
        catch (error) {
            console.warn('Lumi 3D indisponível; mantendo a versão vetorial.', error);
        }
    }
    // Mantém a alternativa vetorial se o dispositivo não oferecer WebGL.
    if (window.criarLumi) {
        // Só reserva um contexto WebGL quando a respectiva tela é usada.
        const pendentes=new Set(document.querySelectorAll('[data-lumi-3d]'));
        const atelier=document.getElementById('view-atelier');
        const observer=new MutationObserver(prepararVisiveis);
        function prepararVisiveis(){
            if(!document.body.classList.contains('universe-entered') || document.documentElement.matches('.shared-letter-route-pending,.shared-letter-route'))return;
            const saindo=document.body.classList.contains('farewell-active');
            for(const mount of pendentes){
                const visivel=mount.closest('#farewellScreen')?saindo:
                    !saindo && atelier.classList.contains('active')===!!mount.closest('#lumiHelper');
                if(!visivel)continue;
                pendentes.delete(mount);
                startThreeMascot(window.THREE,mount);
            }
            if(!pendentes.size)observer.disconnect();
        }
        for(const el of [document.body,atelier])observer.observe(el,{attributes:true,attributeFilter:['class']});
        prepararVisiveis();
    }
    // A conversa da Lumi principal é gerida pelo painel próprio em app.js.
    // A mini Lumi do ateliê permanece exclusivamente como assistente de ajuda.
})();

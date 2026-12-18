/* Voz oficial da Lumi — articulação guiada pelo envelope real de cada MP3. */
(() => {
    const base = 'assets/audio/lumi/';
    const clips = {
        welcome: 'lumi-boas-vindas.mp3',
        farewell: 'lumi-despedida.mp3',
        helpOpen: 'lumi-ajuda-abertura.mp3',
        contextModels: 'lumi-ajuda-escolha-clima.mp3',
        contextEditor: 'lumi-ajuda-escrever-carta.mp3',
        contextDecorate: 'lumi-ajuda-decoracao.mp3',
        contextDelivery: 'lumi-ajuda-entrega-carta.mp3',
        tutorialModels: 'lumi-tutorial-escolher-clima.mp3',
        tutorialEditor: 'lumi-tutorial-escrever-carta.mp3',
        tutorialDecorate: 'lumi-tutorial-personalizar-carta.mp3',
        tutorialDelivery: 'lumi-tutorial-enviar-carta.mp3',
        affection: 'lumi-carinho-oficial.mp3',
        affectionDialogue: 'lumi-dialogo-carinho.mp3',
        curiosity: 'lumi-curiosidade-oficial.mp3',
        surprise: 'lumi-surpresa-oficial.mp3',
        happiness: 'lumi-felicidade-oficial.mp3',
        laugh: 'lumi-risadinha-oficial.mp3',
        strawberry: 'lumi-dialogo-morango.mp3',
        cake: 'lumi-dialogo-bolo.mp3',
        cookie: 'lumi-dialogo-biscoito.mp3',
        cupcake: 'lumi-dialogo-cupcake.mp3',
        spin: 'lumi-dialogo-rodopio.mp3',
        rainLetters: 'lumi-dialogo-chuva-cartas.mp3',
        rainTulips: 'lumi-dialogo-chuva-tulipas.mp3',
        story: 'lumi-dialogo-historia-universo.mp3',
        jokeSpace: 'lumi-piada-espaco.mp3',
        jokeMail: 'lumi-piada-correio.mp3',
        favoriteSong: 'lumi-musica-favorita.mp3',
        guardian: 'lumi-trabalho-de-guardia.mp3',
        letters: 'lumi-cartinhas-especiais.mp3'
    };
    const cache = new Map();
    let activeAudio = null;
    let activeMount = null;
    let activeFinish = null;
    let generation = 0;
    function soundsEnabled() {
        const state = window.LTYAudio?.getState?.();
        return state ? state.soundsOn !== false : true;
    }
    function resolveMount(target) {
        const selector = target === 'helper'
            ? '#lumiHelperButton [data-lumi-3d]'
            : target === 'farewell'
                ? '#farewellLumi[data-lumi-3d]'
                : '#lumiHome [data-lumi-3d]';
        return document.querySelector(selector);
    }
    function setSpeaking(mount, active, key = '') {
        window.LTYAudio?.duckMusic?.(Boolean(active));
        if (!mount)
            return;
        if (typeof mount._lumiSetSpeaking === 'function')
            mount._lumiSetSpeaking(Boolean(active), key);
        else {
            mount._lumiSpeaking = Boolean(active);
            if (active)
                mount._lumiSpeechGestureKey = key;
        }
        if (!active)
            mount._lumiSetSpeechLevel?.(0);
        const host = mount.closest('.lumi-wrap, .lumi-helper-character');
        host?.classList.toggle('lumi-speaking', Boolean(active));
    }
    function getAudio(key) {
        const filename = clips[key];
        if (!filename)
            return null;
        if (!cache.has(key)) {
            const audio = new Audio(base + filename);
            audio.preload = 'auto';
            audio.volume = 0.96;
            cache.set(key, audio);
        }
        return cache.get(key);
    }
    function cueAt(filename, seconds) {
        const data = window.LumiMouthCueData;
        const values = data?.files?.[filename];
        if (!values?.length)
            return 0;
        const position = Math.max(0, seconds) / (data.interval || 0.03);
        const index = Math.min(values.length - 1, Math.floor(position));
        const nextIndex = Math.min(values.length - 1, index + 1);
        const fraction = Math.max(0, Math.min(1, position - index));
        return ((values[index] * (1 - fraction)) + (values[nextIndex] * fraction)) / 100;
    }
    function stopActive() {
        const audio = activeAudio;
        const finish = activeFinish;
        activeFinish = null;
        if (audio) {
            audio.pause();
            try {
                audio.currentTime = 0;
            }
            catch (_) { }
            audio.onended = null;
            audio.onerror = null;
            audio.onplaying = null;
        }
        setSpeaking(activeMount, false);
        activeAudio = null;
        activeMount = null;
        if (finish)
            finish(false);
    }
    function stop() {
        generation += 1;
        stopActive();
    }
    function playInternal(key, target, token) {
        return new Promise(resolve => {
            if (token !== generation || !soundsEnabled()) {
                resolve(false);
                return;
            }
            const audio = getAudio(key);
            if (!audio) {
                console.warn(`[LumiVoice] Áudio não encontrado no manifesto: ${key}`);
                resolve(false);
                return;
            }
            stopActive();
            const mount = resolveMount(target);
            const filename = clips[key];
            activeAudio = audio;
            activeMount = mount;
            let settled = false;
            let mouthFrame = 0;
            let smoothedLevel = 0;
            const finish = (ok) => {
                if (settled)
                    return;
                settled = true;
                if (mouthFrame)
                    cancelAnimationFrame(mouthFrame);
                if (activeAudio === audio) {
                    setSpeaking(mount, false);
                    activeAudio = null;
                    activeMount = null;
                }
                if (activeFinish === finish)
                    activeFinish = null;
                audio.onended = null;
                audio.onerror = null;
                audio.onplaying = null;
                resolve(Boolean(ok));
            };
            activeFinish = finish;
            const animateMouthFromAudio = () => {
                if (token !== generation || activeAudio !== audio || settled)
                    return;
                const measured = cueAt(filename, audio.currentTime);
                // Ataque um pouco mais rápido e fechamento mais macio: as pausas da fala
                // voltam ao sorriso original, sem um ciclo artificial repetido.
                const smoothing = measured > smoothedLevel ? 0.58 : 0.30;
                smoothedLevel += (measured - smoothedLevel) * smoothing;
                mount?._lumiSetSpeechLevel?.(smoothedLevel);
                mouthFrame = requestAnimationFrame(animateMouthFromAudio);
            };
            audio.onplaying = () => {
                if (token !== generation || activeAudio !== audio)
                    return;
                setSpeaking(mount, true, key);
                smoothedLevel = 0;
                animateMouthFromAudio();
            };
            audio.onended = () => finish(true);
            audio.onerror = () => {
                console.warn(`[LumiVoice] Não foi possível carregar ${filename}.`);
                finish(false);
            };
            try {
                audio.currentTime = 0;
            }
            catch (_) { }
            const result = audio.play();
            if (result && typeof result.catch === 'function')
                result.catch(() => finish(false));
        });
    }
    function play(key, options = {}) {
        stop();
        const token = generation;
        return playInternal(key, options.target || 'home', token);
    }
    async function playSequence(keys, options = {}) {
        stop();
        const token = generation;
        const target = options.target || 'home';
        for (const key of keys) {
            if (token !== generation)
                return false;
            const ok = await playInternal(key, target, token);
            if (token !== generation)
                return false;
            if (!ok)
                return false;
        }
        return true;
    }
    document.addEventListener('lty:soundschange', event => {
        if (event.detail?.enabled === false)
            stop();
    });
    document.addEventListener('visibilitychange', () => {
        if (document.hidden)
            stop();
    });
    window.addEventListener('pagehide', stop);
    window.LumiVoice = {
        play,
        playSequence,
        stop,
        has(key) {
            return Boolean(clips[key]);
        },
        files() {
            return { ...clips };
        }
    };
})();
